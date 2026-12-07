// Mavuno module configs: Farmers (records-workspace) and Repayments (ledger, KES).
import { html } from '../../../assets/js/core/utils.js';
import { PACKAGES, pkgOf, balance, nextDue, kes } from '../store.js';

const dShort = (v) => new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export const farmers = (ctx) => ({
  collection: 'farmers',
  label: 'farmer',
  labelPlural: 'farmers',
  titleField: 'name',
  search: ['name', 'id', 'phone', 'village'],
  searchPlaceholder: 'Name, ID, number or village',
  columns: [
    { key: 'name', label: 'Farmer', render: (r) => html`<div><strong>${r.name}</strong><br><span class="t-xs muted num">${r.id} · ${r.village}</span></div>` },
    { key: 'pkg', label: 'Package', render: (r) => pkgOf(r.pkg).name, sortValue: (r) => pkgOf(r.pkg).price },
    { key: 'balance', label: 'Balance', align: 'r', render: (r, c) => html`<span class="num">${kes(balance(c.store.state, r.id))}</span>`, sortValue: (r) => balance(ctx.store.state, r.id) },
    { key: 'status', label: 'Status', render: (r) => html`<span class="chip" data-tone="${r.status === 'Active' ? 'ok' : r.status === 'Repaid' ? 'info' : 'warn'}">${r.status}</span>` },
  ],
  filters: [{ key: 'village', label: 'Village' }, { key: 'pkg', label: 'Package', options: PACKAGES.map((p) => p.id), optionLabel: (v) => pkgOf(v).name }, { key: 'status', label: 'Status' }],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { key: 'id', label: 'Farmer ID' },
      { key: 'phone', label: 'Mobile money' },
      { key: 'village', label: 'Village', render: (r) => `${r.village}, ${r.group}` },
      { key: 'acres', label: 'Farm', render: (r) => `${r.acres} ${r.acres === 1 ? 'acre' : 'acres'}, ${r.bags} bags last harvest` },
      { key: 'pkg', label: 'Package', render: (r) => `${pkgOf(r.pkg).name}, ${kes(pkgOf(r.pkg).price)}` },
      { key: 'enrolled', label: 'Enrolled', format: 'date' },
      { key: 'balance', label: 'Balance', render: (r, c) => kes(balance(c.store.state, r.id)) },
      { key: 'next', label: 'Next payment', render: (r, c) => { const n = nextDue(c.store.state, r.id); return n ? `${kes(n.amount)} on ${dShort(n.due)} (${n.status.toLowerCase()})` : 'Fully repaid'; } },
    ],
    extra: (r, c) => html`<p class="label">Instalments</p><ol class="ma-inst">${c.store.state.instalments.filter((i) => i.farmer === r.id).sort((a, b) => a.n - b.n).map((i) => html`<li><span>${i.label}</span><span class="num">${dShort(i.due)}</span><span class="num">${kes(i.amount)}</span><span class="chip" data-tone="${i.status === 'Paid' ? 'ok' : i.status === 'Overdue' ? 'danger' : i.status === 'Due' ? 'warn' : 'neutral'}">${i.status}</span></li>`)}</ol>`,
  },
  ctx,
});

export const repayments = (ctx) => ({
  collection: 'instalments',
  label: 'instalment',
  caption: 'Instalments by farmer',
  currency: 'KES',
  locale: 'en-KE',
  filterFn: (r) => r.n > 0 || r.status === 'Paid',
  tones: { Paid: 'ok', Due: 'warn', Overdue: 'danger', Scheduled: 'neutral' },
  columns: [
    { key: 'name', label: 'Farmer', render: (r) => html`<div><strong>${r.name}</strong><br><span class="t-xs muted">${r.label}</span></div>` },
    { key: 'due', label: 'Due', render: (r) => html`<span class="num">${dShort(r.due)}</span>` },
    { key: 'amount', label: 'Amount', align: 'r', render: (r) => html`<span class="num">${kes(r.amount)}</span>` },
    { key: 'status', label: 'Status' },
    { key: 'ref', label: 'Reference', render: (r) => (r.ref ? html`<span class="num t-sm">${r.ref}</span>` : r.prompted ? html`<span class="t-xs">Prompt sent</span>` : '—') },
  ],
  totals: (all) => {
    const paid = all.filter((i) => i.status === 'Paid').reduce((a, i) => a + i.amount, 0);
    const owed = all.filter((i) => i.status !== 'Paid' && i.status !== 'Scheduled').reduce((a, i) => a + i.amount, 0);
    const late = all.filter((i) => i.status === 'Overdue');
    const fell = all.filter((i) => i.status !== 'Scheduled' && i.n > 0);
    return [
      { label: 'Collected', value: kes(paid) },
      { label: 'Due in 14 days or late', value: kes(owed) },
      { label: 'Overdue', value: String(late.length), note: kes(late.reduce((a, i) => a + i.amount, 0)) },
      { label: 'On-time rate', value: `${fell.length ? Math.round((fell.filter((i) => i.status !== 'Overdue').length / fell.length) * 100) : 100}%`, note: 'instalments due so far' },
    ];
  },
  actions: [
    { label: 'Send payment prompt', primary: true, when: (r) => (r.status === 'Due' || r.status === 'Overdue') && !r.prompted, run: (r, c) => c.store.dispatch('pay:prompt', { id: r.id }), toast: (r) => `Prompt for ${kes(r.amount)} sent to ${r.name} (simulated)` },
    { label: 'Record received', when: (r) => r.status === 'Due' || r.status === 'Overdue', run: (r, c) => c.store.dispatch('pay:received', { id: r.id }), toast: (r) => `${kes(r.amount)} from ${r.name} recorded (simulated)` },
  ],
  ctx,
});
