// Panelwise module configs: Claims queue (records-workspace) and Performance (analytics).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { detections, estimate } from '../store.js';

const TONES = { New: 'info', 'Photos missing': 'warn', Assessed: 'info', 'Estimate draft': 'info', Approved: 'ok', Inspection: 'warn', 'Total loss review': 'danger' };
const money = (v) => fmt.money(v, 'USD', 0);
const amount = (c) => (c.total ?? (['Assessed', 'Estimate draft'].includes(c.status) ? estimate(c).gross : null));

export const queue = (ctx) => ({
  collection: 'claims',
  label: 'claim',
  labelPlural: 'claims',
  titleField: 'id',
  search: ['id', 'holder', 'incident'],
  searchPlaceholder: 'Claim, policyholder or incident',
  columns: [
    { key: 'id', label: 'Claim', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'vehicle', label: 'Vehicle', render: (r) => html`<strong>${r.vehicle.year} ${r.vehicle.make} ${r.vehicle.model}</strong><br><span class="t-xs muted">${r.holder} · <span class="num">${r.vehicle.plate}</span></span>`, sortValue: (r) => r.vehicle.make },
    { key: 'reported', label: 'Reported', render: (r) => fmt.ago(r.reported), sortValue: (r) => r.reported },
    { key: 'photos', label: 'Photos', align: 'r', render: (r) => html`<span class="num" style="${r.photos < 8 ? 'color:var(--status-danger);font-weight:700' : ''}">${r.photos} / 8</span>` },
    { key: 'status', label: 'Status' },
    { key: 'total', label: 'Estimate', align: 'r', render: (r) => html`<span class="num">${amount(r) == null ? '—' : money(amount(r))}</span>`, sortValue: (r) => amount(r) || 0 },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'status', label: 'Status', options: Object.keys(TONES) }],
  defaultSort: { key: 'reported', dir: 'desc' },
  detail: {
    title: (r) => `${r.id} · ${r.vehicle.make} ${r.vehicle.model}`,
    fields: [
      { key: 'holder', label: 'Policyholder' },
      { key: 'incident', label: 'What happened' },
      { key: 'reported', label: 'Reported', format: 'dateTime' },
      { key: 'vehicle', label: 'Vehicle', render: (r) => `${r.vehicle.year} ${r.vehicle.make} ${r.vehicle.model}, ${r.vehicle.colour}` },
      { key: 'value', label: 'Vehicle value', render: (r) => money(r.vehicle.value) },
      { key: 'photos', label: 'Photos', render: (r) => `${r.photos} of 8 angles` },
      { key: 'total', label: 'Estimate', render: (r) => (amount(r) == null ? 'Not yet' : money(amount(r))) },
    ],
    onOpen: (r, _d, c) => c.store.dispatch('claim:open', { id: r.id }),
    actions: [
      { label: 'Open assessment', primary: true, when: (r) => !['Approved', 'Inspection', 'Total loss review'].includes(r.status), run: (r, c) => c.navigate(['New', 'Photos missing'].includes(r.status) ? 'assess' : 'estimate', r.id) },
      { label: 'View estimate', when: (r) => detections(r.id).length && ['Approved', 'Inspection', 'Total loss review'].includes(r.status), run: (r, c) => c.navigate('estimate', r.id) },
    ],
  },
  ctx,
});

export const performance = (ctx) => ({
  kpis: (s) => {
    const done = s.claims.filter((c) => c.minutes);
    const sorted = done.map((c) => c.minutes).sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : 0;
    const approved = s.claims.filter((c) => c.status === 'Approved');
    const unchanged = approved.filter((c) => !c.changed).length;
    const waiting = s.claims.filter((c) => ['New', 'Photos missing', 'Assessed', 'Estimate draft'].includes(c.status));
    return [
      { label: 'Median photo to decision', value: `${median} min`, note: `${done.length} claims decided` },
      { label: 'Approved unchanged', value: approved.length ? `${Math.round((unchanged / approved.length) * 100)}%` : '—', note: `${unchanged} of ${approved.length} kept every suggestion` },
      { label: 'Sent to inspection', value: String(s.claims.filter((c) => ['Inspection', 'Total loss review'].includes(c.status)).length), note: 'physical or total-loss review' },
      { label: 'Waiting for an adjuster', value: String(waiting.length), tone: waiting.length > 3 ? 'warn' : '' },
    ];
  },
  charts: (s) => {
    const done = s.claims.filter((c) => c.minutes);
    const outcomes = ['Approved', 'Inspection', 'Total loss review'].map((st) => ({ label: st.replace('Total loss review', 'Total loss'), value: s.claims.filter((c) => c.status === st).length }));
    return [
      { title: 'Minutes from report to decision', note: 'per claim',
        svg: barChart({ values: done.map((c) => ({ label: c.id.slice(3), value: c.minutes })), title: `Minutes from report to decision: ${done.map((c) => `${c.id} ${c.minutes}`).join('; ')}`, width: 440, height: 210 }) },
      { title: 'Decisions by outcome', note: 'claims',
        svg: hBarChart({ values: outcomes, title: `Decisions by outcome: ${outcomes.map((o) => `${o.label} ${o.value}`).join('; ')}`, labelWidth: 90, width: 400 }) },
    ];
  },
  ctx,
});
