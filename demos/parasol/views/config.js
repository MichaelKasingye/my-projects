// Module configuration for Claims (records-workspace).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { coverage } from '../store.js';

const TONES = { Paid: 'ok', Declined: 'danger', 'In review': 'warn', 'Waiting on you': 'warn' };

export const claims = (ctx) => ({
  collection: 'claims',
  label: 'claim',
  labelPlural: 'claims',
  titleField: 'type',
  search: ['id', 'type', 'item'],
  searchPlaceholder: 'Claim number or item',
  columns: [
    { key: 'id', label: 'Claim', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'type', label: 'Type', render: (r) => html`<strong>${r.type}</strong><br><span class="t-xs muted">${r.item}</span>` },
    { key: 'reported', label: 'Reported', format: 'dateShort', sortValue: (r) => r.reported },
    { key: 'status', label: 'Status' },
    { key: 'claimed', label: 'Claimed', align: 'r', format: 'money' },
    { key: 'payout', label: 'Paid', align: 'r', render: (r) => html`<span class="num">${r.payout ? fmt.money(r.payout) : '—'}</span>`, sortValue: (r) => r.payout },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'status', label: 'Status', options: ['Paid', 'In review', 'Waiting on you', 'Declined'] }],
  defaultSort: { key: 'reported', dir: 'desc' },
  detail: {
    title: (r) => `${r.type} · ${r.id}`,
    fields: [
      { key: 'item', label: 'What' },
      { key: 'coverage', label: 'Cover', render: (r) => coverage(r.coverage).item },
      { key: 'reported', label: 'Reported', format: 'dateTime' },
      { key: 'stolenOn', label: 'Date of loss', format: 'date' },
      { key: 'where', label: 'Where' },
      { key: 'police', label: 'Police report', render: (r) => (r.police === undefined ? '—' : r.police || 'Not yet added') },
      { key: 'claimed', label: 'Claimed', format: 'money' },
      { key: 'payout', label: 'Paid', render: (r) => html`<strong class="num">${r.payout ? fmt.money(r.payout) : '—'}</strong>` },
      { key: 'handledBy', label: 'Decided by' },
    ],
    extra: (r) => html`<div class="panel" style="margin-top:1rem;padding:.9rem 1rem" data-claim-decision>
      <p class="label" style="margin-bottom:.4rem">Why</p><p class="t-sm">${r.decision}</p>
      ${r.handledBy === 'Instant review' ? html`<p class="sim-label" style="margin-top:.5rem">Simulated AI review against the policy wording</p>` : ''}</div>`,
    onOpen: (r, _dlg, c) => c.store.dispatch('claim:open', { id: r.id }),
  },
  emptyTitle: 'No claims match',
  ctx,
});
