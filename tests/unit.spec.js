// Unit tests of the JS core. Each test gets an `assert` helper; no page visit needed.
import { escapeHTML, html, raw, SafeHTML } from '../assets/js/core/utils.js';
import { createIndex, tokenize, editDistance } from '../assets/js/core/search.js';
import { parseHash, buildHash } from '../assets/js/core/router.js';
import { createStore } from '../assets/js/core/store.js';
import { validateInterest, buildMessage, mailtoLink, whatsappLink, loadRules } from '../assets/js/core/validate-interest.js';
import { scale, ticks, sparkline } from '../assets/js/core/chart.js';
import { overlaps, findConflict } from '../assets/js/modules/scheduler.js';
import { applyFilters, readState, writeState, SEARCH_FIELDS } from '../assets/js/portfolio/directory-core.js';
import { loadRegistry } from '../assets/js/core/registry.js';

export default function register(test) {
  test('escape: special characters are escaped', ({ eq }) => {
    eq(escapeHTML('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  });
  test('escape: booleans are written out inside attribute values, dropped in content', ({ eq }) => {
    eq(html`<button aria-pressed="${false}">${false}</button>`.value, '<button aria-pressed="false"></button>');
    eq(html`<i data-on="${true}"></i>`.value, '<i data-on="true"></i>');
  });

  test('escape: html`` escapes values, keeps SafeHTML and joins arrays', ({ eq, ok }) => {
    const out = html`<p>${'<b>'}</p>${raw('<i>x</i>')}${['a', html`<u>b</u>`]}`;
    ok(out instanceof SafeHTML, 'returns SafeHTML');
    eq(String(out), '<p>&lt;b&gt;</p><i>x</i>a<u>b</u>');
  });
  test('search: tokenize drops stop words and normalises accents', ({ eq }) => {
    eq(tokenize('The Café and the Tromsø'), ['cafe', 'troms']);
  });
  test('search: exact, prefix and fuzzy matches rank in that order', ({ eq }) => {
    const docs = [{ n: 'refill request' }, { n: 'refrigerated freight' }, { n: 'refil typo' }, { n: 'unrelated' }];
    const idx = createIndex(docs, [{ field: 'n', weight: 1 }]);
    eq(idx.search('refill').map((d) => d.n), ['refill request', 'refil typo']);
    eq(idx.search('refr').map((d) => d.n), ['refrigerated freight']);
    eq(idx.search('').length, 4);
    eq(editDistance('kitten', 'sitting'), 3);
  });
  test('search: suggest offers close vocabulary terms', ({ ok }) => {
    const idx = createIndex([{ n: 'inventory forecast' }], [{ field: 'n', weight: 1 }]);
    ok(idx.suggest('inventroy').includes('inventory'), 'suggests inventory');
  });
  test('router: parse and build hashes with params and query', ({ eq }) => {
    const r = parseHash('#/claims/CLM-1042?tab=notes');
    eq(r.view, 'claims'); eq(r.params, ['CLM-1042']); eq(r.query.get('tab'), 'notes');
    eq(buildHash('claims', 'A B/1'), '#/claims/A%20B%2F1');
    eq(parseHash('').view, '');
  });
  test('store: actions, generic records, events, persistence and reset', ({ eq, ok }) => {
    const key = 'test:store';
    sessionStorage.removeItem(key);
    const seed = () => ({ items: [{ id: 'A-1', status: 'open' }] });
    const s = createStore({ key, seed, actions: { close: (st, { id }) => { st.items.find((i) => i.id === id).status = 'closed'; return { log: `Closed ${id}` }; } } });
    const events = [];
    s.onEvent((n) => events.push(n));
    s.dispatch('close', { id: 'A-1' });
    eq(s.state.items[0].status, 'closed');
    eq(s.state.activity[0].text, 'Closed A-1');
    s.dispatch('record:create', { collection: 'items', record: { status: 'new' }, prefix: 'A' });
    eq(s.state.items.length, 2);
    ok(/^A-\d+$/.test(s.state.items[0].id), 'generated id');
    s.dispatch('tour:anything');
    eq(events, ['close', 'create:items', 'tour:anything']);
    const again = createStore({ key, seed });
    eq(again.state.items.length, 2, 'persisted in sessionStorage');
    again.reset();
    eq(again.state.items.length, 1);
    sessionStorage.removeItem(key);
  });
  test('validate-interest: required, email, phone, type, length', async ({ eq, ok }) => {
    const rules = await loadRules();
    const good = { fullName: 'Ada L', email: 'ada@example.com', country: rules.countries[0], interestType: 'PROTOTYPE', message: 'Interested in a pilot.' };
    eq(validateInterest(good, rules), {});
    const bad = validateInterest({ ...good, fullName: '', email: 'nope', phone: 'abc', interestType: 'X', message: 'short' }, rules);
    ok(bad.fullName && bad.email && bad.phone && bad.interestType && bad.message, 'all errors present');
    eq(Object.keys(validateInterest({ ...good, message: 'x'.repeat(1001) }, rules)), ['message']);
  });
  test('validate-interest: message, mailto trimming and WhatsApp link', async ({ eq, ok }) => {
    const rules = await loadRules();
    const values = { fullName: 'Ada L', email: 'ada@example.com', country: 'Kenya', interestType: 'CUSTOMISED', message: 'We run 14 clinics.' };
    const msg = buildMessage(values, { rules, productName: 'Halden Care', industryName: 'Healthcare', source: '/demos/halden-care/', studioName: 'Proofroom' });
    ok(msg.subject.includes('Halden Care'), 'subject names product');
    ok(msg.body.includes('Sent from: /demos/halden-care/') && msg.body.includes('Industry: Healthcare'), 'body has source and industry');
    const short = mailtoLink('hello@example.com', msg.subject, msg.body);
    eq(short.trimmed, false);
    ok(short.url.startsWith('mailto:hello@example.com?subject='), 'mailto url');
    const long = mailtoLink('hello@example.com', 's', 'word '.repeat(800), 1800);
    ok(long.trimmed && long.url.length <= 1800, 'trimmed under limit');
    eq(whatsappLink('', 'x'), null);
    eq(whatsappLink('+256 700-000000', 'hi there'), 'https://wa.me/256700000000?text=hi%20there');
  });
  test('chart: scale and ticks', ({ eq, ok }) => {
    const s = scale(0, 10, 0, 100);
    eq(s(5), 50);
    eq(ticks(0, 97, 4), [0, 25, 50, 75]);
    eq(ticks(5, 5), [5]);
    ok(String(sparkline([1, 3, 2])).includes('<svg'), 'sparkline renders svg');
  });
  test('scheduler: overlap and conflict detection', ({ ok, eq }) => {
    ok(overlaps(60, 90, 80, 110), 'overlap');
    ok(!overlaps(60, 90, 90, 120), 'adjacent is fine');
    const o = { resourceKey: 'resource', startKey: 'start', durationKey: 'duration' };
    const events = [{ resource: 'r1', start: '2026-12-07T10:00:00', duration: 60, status: 'Booked' }];
    ok(findConflict(events, { resource: 'r1', start: '2026-12-07T10:30:00', minutes: 30 }, o), 'finds conflict');
    eq(findConflict(events, { resource: 'r2', start: '2026-12-07T10:30:00', minutes: 30 }, o) || null, null);
    eq(findConflict(events, { resource: 'r1', start: '2026-12-07T11:00:00', minutes: 30 }, o) || null, null);
  });
  test('directory: filters, sort and URL state round-trip', async ({ eq, ok }) => {
    const { products } = await loadRegistry();
    const idx = createIndex(products, SEARCH_FIELDS);
    const base = readState(new URLSearchParams(''));
    eq(applyFilters(products, idx, base).length, products.length);
    const ai = applyFilters(products, idx, { ...base, ai: ['ai-first'] });
    ok(ai.length > 0 && ai.every((p) => p.aiClassification === 'ai-first'), 'AI filter');
    const az = applyFilters(products, idx, { ...base, sort: 'az' });
    ok(az[0].name.localeCompare(az[1].name) <= 0, 'A-Z sort');
    const st = readState(new URLSearchParams('q=fleet&ind=maritime,aviation&ai=traditional&featured=1&sort=az&page=2&view=list'));
    eq(st.ind, ['maritime', 'aviation']); eq(st.page, 2); eq(st.view, 'list'); ok(st.featured, 'featured');
    eq(writeState(new URLSearchParams(), st).toString(), 'q=fleet&ind=maritime%2Caviation&ai=traditional&featured=1&sort=az&page=2&view=list');
  });
}
