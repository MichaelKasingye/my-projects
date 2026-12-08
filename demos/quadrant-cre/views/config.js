// Quadrant CRE module configs: Comps and Availability (records-workspace). A comp joins the active comp set, or starts a
// new one; analysts verify comps that came from broker reports.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { SUBMARKETS, BANDS, psf, sfm, ner, isAnalyst, setOf, compsOf, averages, marketOf } from '../store.js';

const month = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

export function newSet(c, ctx, done) {
  const fid = 'qc-set';
  const f = [
    { key: 'name', label: 'Set name', required: true, maxLength: 60, placeholder: 'For example, Calder Legal relocation' },
    { key: 'client', label: 'Client', maxLength: 60 },
  ];
  ctx.openDialog({
    title: 'New comp set',
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${c ? `${c.id}, ${c.address}, is the first comp. ` : ''}Comps you add next go to this set until you pick another in Comp sets.</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Create set</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('input')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        if (!showErrors(form, validate(f, v), fid)) return;
        ctx.store.dispatch('set:create', { name: v.name.trim(), client: v.client.trim(), first: c?.id || '' });
        dlg.close();
        ctx.toast(`Set "${v.name.trim()}" created${c ? ` with ${c.id}` : ''}`);
        done?.();
      });
    },
  });
}

export const comps = (ctx) => ({
  collection: 'comps',
  label: 'comp',
  labelPlural: 'comps',
  titleField: 'id',
  search: ['id', 'address', 'tenant'],
  searchPlaceholder: 'Address, tenant or number',
  caption: 'Lease comparables',
  summary: (rows, c) => {
    const s = c.store.state; const set = s.active && setOf(s, s.active);
    return html`<p class="qc-active" data-active-set>${set ? html`Adding to <strong>${set.name}</strong>: ${set.comps.length} ${set.comps.length === 1 ? 'comp' : 'comps'}${set.comps.length ? `, average ${psf(averages(compsOf(s, set)).rent)}` : ''}. <a href="#/sets/${set.id}">Open set</a>` : 'No active comp set. Open a comp and choose Add to comp set to start one.'}</p>`;
  },
  columns: [
    { key: 'address', label: 'Building', render: (c) => html`<div><strong>${c.address}</strong><br><span class="t-xs muted">${c.submarket} · class ${c.cls} · floor ${c.floor}</span></div>` },
    { key: 'tenant', label: 'Tenant' },
    { key: 'sf', label: 'Size', align: 'r', render: (c) => html`<span class="num">${sfm(c.sf)}</span>` },
    { key: 'rent', label: 'Rent, $/sf/yr', align: 'r', render: (c) => html`<span class="num">${psf(c.rent)}</span><br><span class="t-xs muted num">NER ${psf(ner(c))}</span>` },
    { key: 'term', label: 'Term', align: 'r', render: (c) => html`<span class="num">${c.term} mo</span><br><span class="t-xs muted num">${c.free} free</span>` },
    { key: 'signed', label: 'Signed', render: (c) => html`<span class="num">${month(c.signed)}</span>`, sortValue: (c) => new Date(c.signed).getTime() },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: { Verified: 'ok', Unverified: 'warn' } },
  filters: [{ key: 'submarket', label: 'Submarket', options: SUBMARKETS.map((m) => m.name) }, { key: 'band', label: 'Size', options: BANDS }, { key: 'cls', label: 'Class', options: ['A', 'B'] }],
  defaultSort: { key: 'signed', dir: 'desc' },
  detail: {
    title: (c) => `${c.id} · ${c.address}`,
    fields: [
      { label: 'Tenant', render: (c) => c.tenant },
      { label: 'Space', render: (c) => `${sfm(c.sf)}, floor ${c.floor}, class ${c.cls}, ${c.submarket}` },
      { label: 'Rent', render: (c) => `${psf(c.rent)} per sf per year, full service` },
      { label: 'Concessions', render: (c) => `${c.free} months free, $${c.ti} per sf improvements` },
      { label: 'Net effective', render: (c) => `${psf(ner(c))} per sf per year over ${c.term} months` },
      { label: 'Against market', render: (c) => { const m = marketOf(c.submarket); const d = ((c.rent - m.rent) / m.rent) * 100; return `${Math.abs(d).toFixed(1)}% ${d >= 0 ? 'above' : 'below'} the ${c.submarket} asking average, ${psf(m.rent)}`; } },
      { label: 'Signed', render: (c) => fmt.date(c.signed) },
      { label: 'Source', render: (c) => c.source },
    ],
    actions: [
      {
        label: 'Add to comp set', primary: true,
        when: (c, x) => { const s = x.store.state; return !s.active || !setOf(s, s.active).comps.includes(c.id); },
        run: (c, x) => {
          const s = x.store.state;
          if (!s.active) { newSet(c, x); return true; }
          x.store.dispatch('set:add', { id: c.id });
          x.toast(`${c.id} added to "${setOf(s, s.active).name}"`);
          return true;
        },
      },
      { label: 'Verify', when: (c, x) => isAnalyst(x) && c.status === 'Unverified', run: (c, x) => x.store.dispatch('comp:verify', { id: c.id }), toast: (c) => `${c.id} verified` },
    ],
    extra: (c, x) => (c.status === 'Unverified' && !isAnalyst(x) ? html`<p class="t-sm qc-warn">From a broker report, not yet confirmed. An analyst verifies it with the landlord.</p>` : ''),
  },
});

export const availability = (ctx) => ({
  collection: 'available',
  label: 'space',
  labelPlural: 'spaces',
  titleField: 'id',
  search: ['address', 'id'],
  searchPlaceholder: 'Address',
  caption: 'Office space on the market',
  columns: [
    { key: 'address', label: 'Building', render: (a) => html`<div><strong>${a.address}</strong><br><span class="t-xs muted">${a.submarket} · class ${a.cls} · floor ${a.floor}</span></div>` },
    { key: 'sf', label: 'Size', align: 'r', render: (a) => html`<span class="num">${sfm(a.sf)}</span>` },
    { key: 'asking', label: 'Asking, $/sf/yr', align: 'r', render: (a) => html`<span class="num">${psf(a.asking)}</span>` },
    { key: 'type', label: 'Type' },
    { key: 'available', label: 'Available', render: (a) => html`<span class="num">${new Date(a.available) < Date.now() ? 'Now' : month(a.available)}</span>`, sortValue: (a) => new Date(a.available).getTime() },
    { key: 'months', label: 'On market', align: 'r', render: (a) => html`<span class="num">${a.months} mo</span>` },
  ],
  filters: [{ key: 'submarket', label: 'Submarket', options: SUBMARKETS.map((m) => m.name) }, { key: 'band', label: 'Size', options: BANDS }, { key: 'type', label: 'Type', options: ['Direct', 'Sublease'] }],
  defaultSort: { key: 'available', dir: 'asc' },
  detail: {
    title: (a) => `${a.address}, floor ${a.floor}`,
    fields: [
      { label: 'Space', render: (a) => `${sfm(a.sf)}, class ${a.cls}, ${a.type.toLowerCase()}` },
      { label: 'Asking', render: (a) => `${psf(a.asking)} per sf per year` },
      { label: 'Recent deals', render: (a, x) => { const cs = x.store.state.comps.filter((c) => c.submarket === a.submarket && c.band === a.band); return cs.length ? `${cs.length} lease comps in ${a.submarket} at this size, average ${psf(averages(cs).rent)}` : 'No recent comps at this size'; } },
      { label: 'On market', render: (a) => `${a.months} months` },
    ],
  },
});
