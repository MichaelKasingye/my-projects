// Gablework module configs: Jobs (records-workspace), Selections (catalogue) for the client's finish choices against
// allowances, and Change orders (records-workspace) that the builder sends and the client signs.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { PHASES, CATEGORIES, CLIENT_JOB, usd, signed, isClient, jobOf, catOf, contract, phasesOf, finishOf, selectionState, pendingCO } from '../store.js';

const TONES = { 'Awaiting client': 'warn', Approved: 'ok', Declined: 'danger', Withdrawn: 'neutral' };

export const jobs = (ctx) => ({
  collection: 'jobs',
  label: 'job',
  labelPlural: 'jobs',
  titleField: 'name',
  filterFn: (j, c) => !isClient(c) || j.id === CLIENT_JOB,
  search: ['name', 'client', 'address'],
  searchPlaceholder: 'Home, client or address',
  caption: 'Homes under construction',
  columns: [
    { key: 'name', label: 'Job', render: (j) => html`<div><strong>${j.name}</strong><br><span class="t-xs muted">${j.address}</span></div>` },
    { key: 'client', label: 'Client' },
    { key: 'phase', label: 'Current phase', render: (j, c) => { const p = phasesOf(c.store.state, j.id).find((x) => x.status !== 'Done'); return p ? html`${p.name}<br><span class="t-xs ${p.status.startsWith('Waiting') ? 'gw-hold' : 'muted'}">${p.status}</span>` : 'Handed over'; }, sortValue: (j) => new Date(j.start).getTime() },
    { key: 'contract', label: 'Contract', align: 'r', render: (j, c) => html`<span class="num">${usd(contract(c.store.state, j.id))}</span>`, sortValue: (j) => j.base },
    { key: 'sel', label: 'Selections', align: 'r', render: (j, c) => { const d = j.id === CLIENT_JOB ? CATEGORIES.filter((x) => selectionState(c.store.state, x.key) === 'Decided').length : j.done; return html`<span class="num">${d} of ${j.selections}</span>`; }, sortable: false },
    { key: 'finish', label: 'Handover', render: (j, c) => html`<span class="num">${fmt.dateShort(finishOf(c.store.state, j.id))}</span>`, sortValue: (j, c) => j.start },
  ],
  defaultSort: { key: 'phase', dir: 'asc' },
  detail: {
    title: (j) => j.name,
    fields: [
      { label: 'Client', render: (j) => j.client },
      { label: 'Address', render: (j) => j.address },
      { label: 'Contract', render: (j, c) => `${usd(contract(c.store.state, j.id))} (base ${usd(j.base)})` },
      { label: 'Started', render: (j) => fmt.date(j.start) },
      { label: 'Handover', render: (j, c) => fmt.date(finishOf(c.store.state, j.id)) },
    ],
    actions: [{ label: 'Open job', primary: true, run: (j, c) => { c.store.dispatch('job:open', { id: j.id }); c.navigate('schedule'); return true; } }],
  },
});

/** A swatch for the finish: tile shows a grid, everything else a plain sample. */
const swatch = (o, big) => html`<svg viewBox="0 0 120 ${big ? 60 : 36}" class="gw-swatch" role="img" aria-label="${o.name} sample">
  <rect width="120" height="${big ? 60 : 36}" fill="${o.color}"/>
  ${o.cat === 'tile' ? html`<g class="gw-grout">${[1, 2, 3, 4, 5].map((i) => html`<line x1="0" x2="120" y1="${i * 12}" y2="${i * 12}"/>`)}${[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4].map((k) => html`<line y1="${r * 12}" y2="${r * 12 + 12}" x1="${k * 24 + (r % 2) * 12}" x2="${k * 24 + (r % 2) * 12}"/>`))}</g>` : ''}
  ${o.cat === 'floor' ? html`<g class="gw-grout">${[1, 2, 3, 4].map((i) => html`<line x1="0" x2="120" y1="${i * 14}" y2="${i * 14}"/>`)}</g>` : ''}</svg>`;

export const selections = (ctx) => ({
  collection: 'options',
  noun: 'finishes',
  search: ['name', 'maker', 'catName'],
  searchPlaceholder: 'Finish or maker',
  filters: [{ key: 'catName', label: 'Category' }],
  minWidth: '15rem',
  image: (o, _c, big) => swatch(o, big),
  title: (o) => o.name,
  subtitle: (o) => `${o.catName} · ${o.maker}`,
  meta: (o, c) => {
    const s = c.store.state; const cat = catOf(o.cat); const diff = o.price - cat.allowance;
    const mine = s.chosen[o.cat] === o.id;
    const due = phasesOf(s, CLIENT_JOB).find((p) => p.key === cat.phase).sels.find((x) => x.key === o.cat).due;
    return html`<span class="gw-diff" data-dir="${diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'}">${diff ? `${signed(diff)} vs allowance` : 'Within allowance'}</span>${o.extraDays ? html` · adds ${o.extraDays} days` : ''}
      <br>${mine ? html`<strong class="gw-chosen">${selectionState(s, o.cat) === 'Decided' ? 'Chosen' : 'Chosen, change order to sign'}</strong>` : selectionState(s, o.cat) === 'Decided' ? `${cat.name} decided` : html`Choose by ${fmt.dateShort(due)}`}`;
  },
  price: (o) => o.price,
  formatPrice: (v) => usd(v),
  detail: (o) => { const cat = catOf(o.cat); return html`<p>${o.note || `${o.maker} ${o.name.toLowerCase()}.`}</p><dl class="kv" style="margin-top:1rem"><dt>Allowance</dt><dd>${usd(cat.allowance)}</dd><dt>Price</dt><dd>${usd(o.price)}</dd><dt>Difference</dt><dd>${signed(o.price - cat.allowance)}</dd>${o.extraDays ? html`<dt>Schedule</dt><dd>adds ${o.extraDays} days to ${PHASES.find((ph) => ph.key === cat.phase).name.toLowerCase()}</dd>` : ''}</dl>`; },
  select: {
    label: (o, c) => (c.store.state.chosen[o.cat] === o.id ? 'Chosen' : isClient(c) ? 'Choose' : 'Client chooses'),
    disabled: (o, c) => !isClient(c) || c.store.state.chosen[o.cat] === o.id || (c.store.state.chosen[o.cat] && selectionState(c.store.state, o.cat) === 'Decided'),
    run: async (o, c) => {
      const s = c.store.state; const cat = catOf(o.cat); const diff = o.price - cat.allowance;
      if (!isClient(c) || s.chosen[o.cat] === o.id || (s.chosen[o.cat] && selectionState(s, o.cat) === 'Decided')) return;
      const replacing = pendingCO(s, o.cat);
      const msg = diff ? `${o.name} is ${signed(diff)} against the ${usd(cat.allowance)} allowance. A change order comes to you to sign${o.extraDays ? `, and ${PHASES.find((ph) => ph.key === cat.phase).name.toLowerCase()} takes ${o.extraDays} more days` : ''}.${replacing ? ` It replaces ${replacing.id}.` : ''}` : `${o.name} is within the ${usd(cat.allowance)} allowance. Nothing to sign.`;
      if (!(await c.confirmDialog(`Choose ${o.name}?`, msg, 'Choose'))) return;
      c.store.dispatch('selection:choose', { id: o.id });
      c.toast(diff ? `${cat.name} chosen. Sign the change order to confirm it.` : `${cat.name} chosen`);
    },
  },
  ctx,
});

export const changes = (ctx) => ({
  collection: 'changes',
  label: 'change order',
  labelPlural: 'change orders',
  titleField: 'id',
  filterFn: (c, x) => !isClient(x) || c.job === CLIENT_JOB,
  search: ['id', 'title'],
  searchPlaceholder: 'Number or description',
  caption: 'Change orders with price and schedule effect',
  summary: (rows, c) => {
    const s = c.store.state;
    const job = isClient(c) ? CLIENT_JOB : s.job;
    const waiting = rows.filter((r) => r.status === 'Awaiting client' && r.job === job);
    return html`<div class="gw-sum" data-co-summary><div><span class="label">${jobOf(s, job).name} contract</span><strong class="num" data-contract>${usd(contract(s, job))}</strong><span class="t-xs muted">base ${usd(jobOf(s, job).base)}</span></div>
      <div><span class="label">Waiting for signature</span><strong class="num">${waiting.length}</strong><span class="t-xs muted">${signed(waiting.reduce((a, r) => a + r.amount, 0))}</span></div></div>`;
  },
  columns: [
    { key: 'id', label: 'CO', render: (c) => html`<span class="num"><strong>${c.id}</strong></span>` },
    { key: 'title', label: 'Change', render: (c, x) => html`<div>${c.title}<br><span class="t-xs muted">${jobOf(x.store.state, c.job).name} · ${c.source}</span></div>`, sortable: false },
    { key: 'amount', label: 'Price', align: 'r', render: (c) => html`<span class="num">${signed(c.amount)}</span>` },
    { key: 'days', label: 'Schedule', align: 'r', render: (c) => html`<span class="num">${c.days ? `+${c.days} d` : '—'}</span>` },
    { key: 'at', label: 'Sent', render: (c) => html`<span class="num">${fmt.dateShort(c.at)}</span>`, sortValue: (c) => new Date(c.at).getTime() },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'status', label: 'Status', options: ['Awaiting client', 'Approved', 'Declined', 'Withdrawn'] }],
  defaultSort: { key: 'at', dir: 'desc' },
  detail: {
    title: (c) => `${c.id} · ${c.title}`,
    fields: [
      { label: 'Job', render: (c, x) => jobOf(x.store.state, c.job).name },
      { label: 'Price change', render: (c) => signed(c.amount) },
      { label: 'Schedule', render: (c) => (c.days ? `${c.days} more days on ${PHASES.find((p) => p.key === c.phase).name}` : 'No change') },
      { label: 'Raised from', render: (c) => (c.cat ? `${catOf(c.cat).name} selection` : c.source) },
      { label: 'Signed', render: (c) => (c.signedAt ? fmt.dateTime(c.signedAt) : '—') },
    ],
    extra: (c, x) => (c.status === 'Awaiting client' ? html`<p class="t-sm">${isClient(x) ? `Approving signs this change order. Your contract becomes ${usd(contract(x.store.state, c.job) + c.amount)}.` : 'Waiting for the client to sign in their portal.'}</p>${simLabel()}` : ''),
    actions: [
      { label: 'Approve and sign', primary: true, when: (c, x) => isClient(x) && c.status === 'Awaiting client', run: (c, x) => x.store.dispatch('co:approve', { id: c.id }), toast: (c) => `${c.id} approved` },
      { label: 'Decline', when: (c, x) => isClient(x) && c.status === 'Awaiting client', run: async (c, x) => { if (!(await x.confirmDialog(`Decline ${c.id}?`, c.cat ? `${catOf(c.cat).name} goes back to not chosen, and its deadline still applies.` : 'The builder is told you declined.', 'Decline'))) return false; x.store.dispatch('co:decline', { id: c.id }); return true; }, toast: (c) => `${c.id} declined` },
      { label: 'Withdraw', when: (c, x) => !isClient(x) && c.status === 'Awaiting client' && !c.cat, run: (c, x) => x.store.dispatch('co:withdraw', { id: c.id }), toast: (c) => `${c.id} withdrawn` },
    ],
  },
  create: isClient(ctx) ? null : {
    label: 'New change order',
    intro: 'The client is asked to sign it in their portal. Price and days apply once signed.',
    fields: [
      { key: 'job', label: 'Job', type: 'select', required: true, options: ctx.store.state.jobs.map((j) => ({ value: j.id, label: j.name })) },
      { key: 'title', label: 'Change', required: true, maxLength: 80 },
      { key: 'amount', label: 'Price change, USD', type: 'number', required: true, min: -50000, max: 200000, hint: 'Negative for a credit.' },
      { key: 'days', label: 'Schedule days', type: 'number', required: true, min: 0, max: 60 },
      { key: 'phase', label: 'Phase it affects', type: 'select', required: true, options: PHASES.map((p) => ({ value: p.key, label: p.name })) },
    ],
    defaults: (c) => ({ job: c.store.state.job, days: 0, phase: 'rough' }),
    check: (v) => (v.amount === 0 ? { amount: 'A change order needs a price change. Use a note for no-cost changes.' } : {}),
    action: 'co:create',
    build: (v) => ({ ...v, title: v.title.trim() }),
    toast: () => 'Change order sent to the client',
  },
});
