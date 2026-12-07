// Browser test runner (plain JS). Open /tests/runner.html in any browser, or run python3 scripts/test_browser.py.
// Query options: ?only=<substring>  ?group=unit|portfolio|products|axe  ?shard=1/4  ?axe=0
// Results are published on window.__TEST_RESULTS__ = { done, passed, failed, skipped, results: [{name, ok, ms, error}] }.
import { createHarness, SITE_ROOT, TestError } from './helpers.js';
import registerUnit from './unit.spec.js';
import registerPortfolio from './portfolio.spec.js';
import registerProducts from './products.spec.js';

const params = new URLSearchParams(location.search);
const only = params.get('only') || '';
const groups = (params.get('group') || '').split(',').filter(Boolean);
const [shardNo, shardOf] = (params.get('shard') || '1/1').split('/').map(Number);
const useAxe = params.get('axe') !== '0';
const tests = [];
const out = document.querySelector('[data-out]');
const summary = document.querySelector('[data-summary]');
const frame = document.querySelector('iframe');
window.__RUNNER_STARTED__ = true;
window.__TEST_RESULTS__ = { done: false, passed: 0, failed: 0, skipped: 0, results: [] };

function test(name, fn, meta = {}) { tests.push({ name, fn, group: meta.group || currentGroup }); }
let currentGroup = 'unit';

function unitAsserts() {
  const fmt = (v) => JSON.stringify(v);
  return {
    eq(a, b, msg) { if (fmt(a) !== fmt(b)) throw new TestError(`${msg ? `${msg}: ` : ''}expected ${fmt(b)}, got ${fmt(a)}`); },
    ok(v, msg) { if (!v) throw new TestError(msg || 'expected truthy'); },
  };
}

let axeSource = null;
async function runAxe(t, label) {
  axeSource ||= await fetch(new URL('vendor/axe.min.js', import.meta.url)).then((r) => r.text());
  if (!t.win.axe) {
    const s = t.doc.createElement('script');
    s.textContent = axeSource;
    t.doc.head.append(s);
  }
  const res = await t.win.axe.run(t.doc, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }, resultTypes: ['violations'] });
  const bad = res.violations.filter((v) => ['serious', 'critical'].includes(v.impact) || ['color-contrast', 'heading-order'].includes(v.id));
  if (bad.length) {
    throw new TestError(`axe (${label}): ${bad.map((v) => `${v.id} [${v.impact}] ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`).join('; ')}`);
  }
}

function row(r) {
  const tr = document.createElement('tr');
  tr.dataset.ok = String(r.ok);
  for (const v of [r.ok ? 'pass' : 'FAIL', r.name, `${r.ms} ms`, r.error || '']) {
    const td = document.createElement('td');
    td.textContent = v;
    tr.append(td);
  }
  out.append(tr);
}

async function main() {
  const registry = await Promise.all([
    fetch(new URL('data/products.json', SITE_ROOT)).then((r) => r.json()),
    fetch(new URL('data/industries.json', SITE_ROOT)).then((r) => r.json()),
  ]);
  const [products, industries] = registry;
  currentGroup = 'unit'; registerUnit(test);
  currentGroup = 'portfolio'; registerPortfolio(test, { products, industries });
  currentGroup = 'products'; registerProducts(test, { products, industries, axe: useAxe ? runAxe : null });
  currentGroup = 'axe';
  if (useAxe) {
    test('axe: homepage and directory at 375 and 1440', async (t) => {
      for (const width of [375, 1440]) {
        for (const page of ['index.html', 'prototypes.html', 'industries.html?i=maritime', 'interest.html']) {
          await t.visit(page, { width });
          await runAxe(t, `${page} @${width}`);
        }
      }
    });
  }

  let selected = tests.filter((x) => (!only || only.split(',').some((o) => x.name.includes(o))) && (!groups.length || groups.includes(x.group)));
  selected = selected.filter((_, i) => i % shardOf === shardNo - 1);
  const R = window.__TEST_RESULTS__;
  R.total = selected.length;
  for (const tc of selected) {
    const started = performance.now();
    const r = { name: tc.name, group: tc.group, ok: true, ms: 0, error: '' };
    try {
      if (tc.group === 'unit') {
        await tc.fn(unitAsserts());
      } else {
        const t = createHarness(frame);
        frame.style.width = '1440px';
        await Promise.race([
          tc.fn(t),
          new Promise((_, rej) => setTimeout(() => rej(new TestError('test timed out after 60 s')), 60000)),
        ]);
      }
    } catch (err) {
      r.ok = false;
      r.error = err instanceof TestError ? err.message : `${err?.name}: ${err?.message}\n${err?.stack || ''}`.slice(0, 800);
    }
    r.ms = Math.round(performance.now() - started);
    R.results.push(r);
    R[r.ok ? 'passed' : 'failed'] += 1;
    row(r);
    summary.textContent = `${R.passed} passed, ${R.failed} failed, ${R.results.length}/${selected.length}`;
  }
  R.done = true;
  summary.textContent = `Done: ${R.passed} passed, ${R.failed} failed of ${selected.length}`;
  document.body.dataset.done = 'true';
}

main().catch((err) => {
  window.__TEST_RESULTS__.done = true;
  window.__TEST_RESULTS__.failed += 1;
  window.__TEST_RESULTS__.results.push({ name: 'runner', ok: false, error: String(err?.stack || err) });
  summary.textContent = `Runner crashed: ${err}`;
});
