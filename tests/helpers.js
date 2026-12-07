// Tiny browser-test helpers. A harness drives one same-origin <iframe>: visit, click, fill, press, expectText, expectCount.
// Product specs (demos/<slug>/e2e.spec.js) receive a harness `t` and use only these helpers.

export const SITE_ROOT = new URL('../', import.meta.url);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

export class TestError extends Error {}

export function createHarness(frame) {
  let doc = null;
  let win = null;
  const errors = [];

  function hook() {
    win = frame.contentWindow;
    doc = frame.contentDocument;
    if (win.__hooked) return;
    win.__hooked = true;
    win.addEventListener('error', (e) => errors.push(`error: ${e.message}`));
    win.addEventListener('unhandledrejection', (e) => errors.push(`unhandled rejection: ${e.reason?.message || e.reason}`));
    for (const level of ['error', 'warn']) {
      const orig = win.console[level].bind(win.console);
      win.console[level] = (...args) => { errors.push(`console.${level}: ${args.map(String).join(' ')}`); orig(...args); };
    }
  }

  async function waitFor(fn, { timeout = 6000, message = 'condition' } = {}) {
    const end = performance.now() + timeout;
    let last;
    while (performance.now() < end) {
      try { last = fn(); if (last) return last; } catch { /* retry */ }
      await sleep(25);
    }
    throw new TestError(`Timed out waiting for ${message}`);
  }

  async function waitLoaded(oldDoc) {
    await waitFor(() => {
      const d = frame.contentDocument;
      return d && d !== oldDoc && d.readyState === 'complete' && d.location.href !== 'about:blank';
    }, { timeout: 10000, message: 'page load' });
    hook();
    await waitReady();
  }

  async function waitReady() {
    await waitFor(() => {
      // follow client-side redirects (for example app.html -> login.html without a session)
      const d = frame.contentDocument;
      if (d && d !== doc && d.readyState === 'complete' && d.location.href !== 'about:blank') hook();
      return doc.body && doc.body.dataset.ready === 'true';
    }, { timeout: 8000, message: `page ready (${doc.location?.pathname || "navigating"})` });
    await sleep(20);
  }

  /** After an interaction: follow a full navigation if one started, else wait for the app to settle. */
  async function settle() {
    const before = doc;
    await sleep(40);
    const navigating = frame.contentDocument !== before || before.readyState !== 'complete' || frame.contentWindow !== win;
    if (navigating) { await waitLoaded(before); return; }
    if (doc.body.dataset.ready === 'false') await waitReady();
    await sleep(20);
  }

  function find(sel, { all = false } = {}) {
    if (sel.startsWith('text=')) {
      const want = norm(sel.slice(5)).toLowerCase();
      const els = Array.from(doc.querySelectorAll('button, a, [role="button"], [role="tab"], summary, label, [data-nav]'))
        .filter((el) => norm(el.textContent).toLowerCase() === want || norm(el.getAttribute('aria-label')).toLowerCase() === want);
      const visible = els.filter((el) => el.getClientRects().length);
      return all ? visible : visible[0] || els[0] || null;
    }
    return all ? Array.from(doc.querySelectorAll(sel)) : doc.querySelector(sel);
  }

  const t = {
    get doc() { return doc; },
    get win() { return win; },
    errors,
    sleep,
    waitFor,
    waitReady,
    $: (sel) => find(sel),
    $$: (sel) => find(sel, { all: true }),

    async visit(path, { width } = {}) {
      if (width) frame.style.width = `${width}px`;
      const old = frame.contentDocument;
      const target = new URL(path, SITE_ROOT);
      const cur = old && old.location.href !== 'about:blank' ? new URL(old.location.href) : null;
      if (cur && cur.origin + cur.pathname + cur.search === target.origin + target.pathname + target.search) {
        // same document with a different hash would not reload: force a fresh load
        frame.contentWindow.location.hash = target.hash;
        frame.contentWindow.location.reload();
      } else {
        frame.src = target.href;
      }
      await waitLoaded(old);
      return t;
    },
    /** Navigate within a hash-routed app, e.g. t.go('#/results'). */
    async go(hash) {
      win.location.hash = hash;
      await sleep(30);
      await waitReady();
    },
    async click(sel) {
      const el = await waitFor(() => find(sel), { message: `element ${sel}` });
      el.scrollIntoView?.({ block: 'nearest' });
      el.click();
      await settle();
    },
    async fill(sel, value) {
      const el = await waitFor(() => find(sel), { message: `field ${sel}` });
      el.focus();
      el.value = value;
      el.dispatchEvent(new win.Event('input', { bubbles: true }));
      el.dispatchEvent(new win.Event('change', { bubbles: true }));
      await sleep(20);
    },
    async select(sel, value) { return t.fill(sel, value); },
    async check(sel, on = true) {
      const el = await waitFor(() => find(sel), { message: `checkbox ${sel}` });
      if (el.checked !== on) el.click();
      await settle();
    },
    async press(sel, key) {
      const el = sel ? await waitFor(() => find(sel), { message: `element ${sel}` }) : doc.activeElement;
      el.focus();
      for (const type of ['keydown', 'keyup']) {
        el.dispatchEvent(new win.KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
      }
      if (key === 'Enter' && el.form && el.tagName === 'INPUT') el.form.requestSubmit();
      await settle();
    },
    async submit(sel) {
      const form = await waitFor(() => find(sel), { message: `form ${sel}` });
      form.requestSubmit();
      await settle();
    },
    async expectText(sel, text, { timeout } = {}) {
      const want = norm(text).toLowerCase();
      await waitFor(() => {
        const els = find(sel, { all: true });
        return els.some((el) => norm(el.textContent).toLowerCase().includes(want));
      }, { timeout, message: `"${text}" in ${sel}` });
    },
    async expectNoText(sel, text) {
      const want = norm(text).toLowerCase();
      await sleep(50);
      const els = find(sel, { all: true });
      if (els.some((el) => norm(el.textContent).toLowerCase().includes(want))) throw new TestError(`Did not expect "${text}" in ${sel}`);
    },
    async expectCount(sel, n, { timeout } = {}) {
      let got = 0;
      try {
        await waitFor(() => { got = find(sel, { all: true }).length; return typeof n === 'function' ? n(got) : got === n; }, { timeout });
      } catch {
        throw new TestError(`Expected ${typeof n === 'function' ? 'a matching count' : n} of ${sel}, found ${got}`);
      }
      return got;
    },
    async expectVisible(sel) {
      await waitFor(() => { const el = find(sel); return el && el.getClientRects().length && !el.closest('[hidden]'); }, { message: `${sel} visible` });
    },
    expect(cond, message) { if (!cond) throw new TestError(message); },
    /** Count of elements, without waiting. */
    count(sel) { return find(sel, { all: true }).length; },
    text(sel) { return norm(find(sel)?.textContent); },
    clearErrors() { errors.length = 0; },
    assertNoErrors() {
      const real = errors.filter((e) => !/favicon|ResizeObserver loop/.test(e));
      if (real.length) throw new TestError(`Console/page errors:\n${real.slice(0, 5).join('\n')}`);
    },
  };
  return t;
}
