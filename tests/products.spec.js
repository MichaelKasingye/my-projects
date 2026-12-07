// Per-product checks. Planned products: landing + metadata + interest. Complete products also: login, every view,
// the hero-workflow spec (demos/<slug>/e2e.spec.js), the guided tour and reset.

const REF_ATTRS = ['alt', 'title', 'aria-label', 'content', 'placeholder'];

export function referenceLeak(doc, references) {
  const text = [doc.title, doc.body.innerText];
  doc.querySelectorAll('*').forEach((el) => REF_ATTRS.forEach((a) => { if (el.hasAttribute(a)) text.push(el.getAttribute(a)); }));
  const all = text.join('\n');
  const esc = (r) => r.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
  return references.find((ref) => new RegExp('(^|[^\\w-])' + esc(ref) + '([^\\w-]|$)').test(all));
}

/** Icons used in the page whose symbol is missing from the sprite. */
let spriteIds = null;
export async function missingIcons(doc) {
  if (!spriteIds) {
    const text = await (await fetch('/assets/icons/lucide.svg')).text();
    spriteIds = new Set(Array.from(text.matchAll(/id="(i-[a-z0-9-]+)"/g), (m) => m[1]));
  }
  return Array.from(new Set(Array.from(doc.querySelectorAll('use'), (u) => (u.getAttribute('href') || '').split('#')[1]).filter(Boolean)))
    .filter((id) => !spriteIds.has(id));
}

/** The first element that sticks out past the right edge of the view body (and is not inside a scroller). */
export function poking(win, body) {
  const right = body.getBoundingClientRect().right;
  for (const e of body.querySelectorAll('*')) {
    const r = e.getBoundingClientRect();
    if (!r.width || r.right <= right + 1) continue;
    let p = e.parentElement; let scrolled = false;
    while (p && p !== body) { if (/auto|scroll|hidden|clip/.test(win.getComputedStyle(p).overflowX)) { scrolled = true; break; } p = p.parentElement; }
    if (!scrolled) return `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.trim().split(/\s+/).join('.')}` : ''} by ${Math.round(r.right - right)}px`;
  }
  return '';
}

export function fontIsArial(win, el) {
  return /^\s*"?Arial"?\s*,/.test(win.getComputedStyle(el).fontFamily);
}

export default function register(test, { products, axe }) {
  const references = products.map((p) => p.reference);
  for (const p of products) {
    const base = `demos/${p.slug}/`;
    test(`${p.slug}: landing, metadata, no reference text, Arial`, async (t) => {
      await t.visit(base);
      t.expect(t.doc.title.includes(p.name), 'title names the product');
      t.expect(t.doc.querySelector('meta[name="description"]').content === p.description, 'meta description');
      t.expect(t.doc.querySelector('h1').textContent.includes(p.name), 'h1 carries the brand');
      for (const id of ['problem', 'solution', 'outcomes', 'features']) t.expect(t.doc.getElementById(id), `#${id} section`);
      const leak = referenceLeak(t.doc, references);
      t.expect(!leak, `reference text rendered: ${leak}`);
      t.expect(fontIsArial(t.win, t.doc.body) && fontIsArial(t.win, t.doc.querySelector('h1')), 'computed font is Arial');
      if (p.buildStatus === 'complete') {
        t.expect(t.$('.lp-hero [data-launch]').getAttribute('href') === 'login.html', 'launch goes to login');
        await t.click('.lp-hero [data-interest]');
        await t.waitFor(() => t.$('dialog[open] select[name="product"]')?.value === p.slug, { message: 'interest prefilled' });
        await t.click('dialog[open] [data-close]');
      } else {
        await t.click('.lp-hero [data-interest]');
        await t.waitFor(() => t.$('dialog[open] select[name="product"]')?.value === p.slug, { message: 'interest prefilled' });
        await t.click('dialog[open] [data-close]');
      }
      t.assertNoErrors();
    }, { group: 'products', slug: p.slug });

    if (axe) {
      test(`${p.slug}: axe landing at 375 and 1440`, async (t) => {
        for (const width of [375, 1440]) {
          await t.visit(base, { width });
          await axe(t, `${p.slug} landing @${width}`);
        }
      }, { group: 'axe', slug: p.slug });
    }

    if (p.buildStatus !== 'complete') continue;

    test(`${p.slug}: login validates and the one-click demo opens the app`, async (t) => {
      sessionStorage.clear();
      await t.visit(`${base}app.html`);
      t.expect(t.win.location.pathname.endsWith('/login.html'), 'app redirects to login without a session');
      const form = t.$('[data-login]');
      if (form) {
        await t.fill('[data-login] input[name="email"]', 'wrong@example.com');
        await t.submit('[data-login]');
        await t.expectVisible('[data-login] .field-error:not(:empty)');
      }
      await t.click('[data-one-click]');
      t.expect(t.win.location.pathname.endsWith('/app.html'), 'reached app.html');
      await t.expectText('.demo-banner', 'Demo environment');
      t.assertNoErrors();
    }, { group: 'products', slug: p.slug });

    test(`${p.slug}: every view renders`, async (t) => {
      await t.visit(`${base}login.html`);
      await t.click('[data-one-click]');
      for (const v of p.app.views) {
        await t.go(`#/${v.key}`);
        await t.expectText('[data-view-title]', v.label);
        t.expect(t.$$('h1').length === 1, `${v.key} has exactly one h1`);
        await t.expectNoText('[data-view-body]', 'could not load');
        const leak = referenceLeak(t.doc, references);
        t.expect(!leak, `reference text rendered in ${v.key}: ${leak}`);
        const gone = await missingIcons(t.doc);
        t.expect(!gone.length, `${v.key} uses icons missing from the sprite: ${gone.join(', ')}`);
      }
      t.assertNoErrors();
    }, { group: 'products', slug: p.slug });

    test(`${p.slug}: every view fits 375 px without sideways scroll`, async (t) => {
      await t.visit(`${base}login.html`);
      await t.click('[data-one-click]');
      for (const v of p.app.views) {
        await t.visit(`${base}app.html#/${v.key}`, { width: 375 });
        const over = t.doc.documentElement.scrollWidth - t.doc.documentElement.clientWidth;
        t.expect(over <= 1, `${v.key} is ${over}px wider than a 375px screen`);
        await t.waitFor(() => t.$('[data-view-body]')?.children.length, { message: `${v.key} rendered` });
        const poke = poking(t.win, t.$('[data-view-body]'));
        t.expect(!poke, `${v.key} at 375px: ${poke} past the edge of the view`);
      }
    }, { group: 'products', slug: p.slug });

    test(`${p.slug}: hero workflow, tour and reset`, async (t) => {
      sessionStorage.clear();
      await t.visit(`${base}login.html`);
      await t.click('[data-one-click]');
      const spec = await import(`../${base}e2e.spec.js`);
      await spec.default(t, p);
      for (const s of p.demoTour) await t.go(`#/${s.viewKey}`);
      await t.expectCount('.tour li[data-done="true"]', p.demoTour.length, { timeout: 3000 });
      await t.expectText('[data-tour-outcome]', p.story.outcomes[0].value);
      const before = JSON.stringify(t.win.sessionStorage.getItem(`demo:${p.slug}`));
      await t.click('[data-action="reset"]');
      await t.click('dialog[open] [data-ok]');
      const after = JSON.stringify(t.win.sessionStorage.getItem(`demo:${p.slug}`));
      t.expect(before !== after, 'reset replaced the changed state');
      await t.expectCount('.tour li[data-done="true"]', (n) => n <= 1);
      if (spec.afterReset) await spec.afterReset(t, p);
      t.assertNoErrors();
    }, { group: 'products', slug: p.slug });

    if (axe) {
      test(`${p.slug}: axe login and every app view (1440, first view also 375)`, async (t) => {
        await t.visit(`${base}login.html`, { width: 1440 });
        await axe(t, `${p.slug} login`);
        await t.click('[data-one-click]');
        for (const v of p.app.views) {
          await t.visit(`${base}app.html#/${v.key}`, { width: 1440 });
          await axe(t, `${p.slug} app #/${v.key} @1440`);
        }
        await t.visit(`${base}app.html#/${p.app.views[0].key}`, { width: 375 });
        await axe(t, `${p.slug} app @375`);
      }, { group: 'axe', slug: p.slug });
    }
  }
}
