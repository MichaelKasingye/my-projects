// Kilimo Line module configs: Market prices (records-workspace), Loans (ledger, KES) and Advice texts (feed).
import { html } from '../../../assets/js/core/utils.js';
import { CROPS, MARKETS, cropOf, inputOf, kes, change, owed, available } from '../store.js';

const dShort = (v) => new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const isOp = (c) => c.persona === 'Operator';

export const prices = (ctx) => ({
  collection: 'prices',
  label: 'price',
  labelPlural: 'prices',
  titleField: 'id',
  search: ['market', 'crop'],
  searchPlaceholder: 'Crop or market',
  columns: [
    { key: 'crop', label: 'Crop', render: (r) => html`<div><strong>${cropOf(r.crop).name}</strong><br><span class="t-xs muted">per ${cropOf(r.crop).unit}</span></div>`, sortValue: (r) => CROPS.findIndex((c) => c.id === r.crop) },
    { key: 'market', label: 'Market' },
    { key: 'price', label: 'Price', align: 'r', render: (r) => html`<span class="num"><strong>${kes(r.price)}</strong></span>`, sortValue: (r) => r.price },
    { key: 'change', label: 'Week', align: 'r', render: (r) => html`<span class="num kl-chg" data-dir="${change(r) > 0 ? 'up' : change(r) < 0 ? 'down' : 'flat'}">${change(r) > 0 ? '+' : change(r) < 0 ? '−' : ''}${Math.abs(change(r))}%</span>`, sortValue: (r) => change(r) },
    { key: 'updated', label: 'Updated', format: 'ago', sortValue: (r) => r.updated },
  ],
  filters: [{ key: 'crop', label: 'Crop', options: CROPS.map((c) => c.id), optionLabel: (v) => cropOf(v).name }, { key: 'market', label: 'Market', options: MARKETS }],
  defaultSort: { key: 'crop', dir: 'asc' },
  detail: {
    title: (r) => `${cropOf(r.crop).name} at ${r.market}`,
    fields: [
      { key: 'price', label: 'Today', render: (r) => `${kes(r.price)} per ${cropOf(r.crop).unit}` },
      { key: 'last', label: 'Last week', render: (r) => kes(r.last) },
      { key: 'source', label: 'Source' },
      { key: 'updated', label: 'Updated', format: 'dateTime' },
    ],
    extra: () => html`<p class="t-xs muted">Farmers see this price on ${'*384#'} under 1, Market prices.</p>`,
    actions: [{
      label: 'Update price',
      primary: true,
      when: (r, c) => isOp(c),
      run: (r, c) => new Promise((resolve) => {
        c.openDialog({
          title: `${cropOf(r.crop).name} at ${r.market}`,
          label: 'price',
          body: html`<form id="kl-price" novalidate style="display:grid;gap:.75rem"><div class="field"><label class="label" for="kl-p">Price today, KES per ${cropOf(r.crop).unit}</label>
            <input class="input num" id="kl-p" inputmode="numeric" maxlength="6" value="${r.price}" aria-describedby="kl-p-err"><span class="field-error" id="kl-p-err"></span></div></form>`,
          actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="kl-price">Publish price</button>`,
          onMount: (dlg) => {
            dlg.querySelector('form').addEventListener('submit', (e) => {
              e.preventDefault();
              const v = Number(dlg.querySelector('#kl-p').value);
              if (!(v > 0 && v < r.last * 2 && v > r.last / 2)) { dlg.querySelector('#kl-p-err').textContent = `Enter a price within half and double last week's ${kes(r.last)}.`; return; }
              c.store.dispatch('record:update', { collection: 'prices', id: r.id, patch: { price: v, updated: new Date().toISOString(), source: 'Market officer' }, label: 'price', log: `${cropOf(r.crop).name} at ${r.market} set to ${kes(v)}` });
              dlg.close(); c.toast('Price published to *384#'); resolve(true);
            });
          },
          onClose: () => resolve(true),
        });
      }),
    }],
  },
  ctx,
});

export const loans = (ctx) => ({
  collection: 'loans',
  label: 'loan',
  caption: 'Input loans',
  currency: 'KES',
  filterFn: (r, c) => isOp(c) || r.farmer === c.store.state.me.name,
  tones: { Pending: 'warn', Disbursed: 'info', Repaid: 'ok', Overdue: 'danger', Declined: 'neutral' },
  columns: [
    { key: 'id', label: 'Loan', render: (r) => html`<div><strong class="num">${r.id}</strong><br><span class="t-xs muted">${r.farmer}</span></div>` },
    { key: 'item', label: 'Inputs', render: (r) => html`<div>${r.qty} × ${inputOf(r.item).short}<br><span class="t-xs muted">${r.channel === 'USSD' ? 'Applied on *384#' : `Applied ${dShort(r.applied)}`}</span></div>` },
    { key: 'amount', label: 'To repay', align: 'r', render: (r) => html`<div class="num">${kes(r.amount + r.fee)}<br><span class="t-xs muted">${kes(r.repaid)} paid</span></div>` },
    { key: 'due', label: 'Due', render: (r) => html`<span class="num">${dShort(r.due)}</span>` },
    { key: 'status', label: 'Status' },
  ],
  totals: (all, c) => (!isOp(c) ? [
    { label: 'I owe', value: kes(owed(c.store.state, c.store.state.me.name)) },
    { label: 'I can borrow', value: kes(available(c.store.state)), note: `limit ${kes(c.store.state.me.limit)}` },
  ] : [
    { label: 'Pending', value: String(all.filter((l) => l.status === 'Pending').length), note: kes(all.filter((l) => l.status === 'Pending').reduce((a, l) => a + l.amount, 0)) },
    { label: 'Out on loan', value: kes(all.filter((l) => ['Disbursed', 'Overdue'].includes(l.status)).reduce((a, l) => a + l.amount + l.fee - l.repaid, 0)) },
    { label: 'Overdue', value: String(all.filter((l) => l.status === 'Overdue').length) },
  ]),
  actions: [
    { label: 'Approve', primary: true, when: (r, c) => isOp(c) && r.status === 'Pending', run: (r, c) => c.store.dispatch('loan:approve', { id: r.id }), toast: (r) => `${r.id} approved; voucher texted to ${r.farmer} (simulated)` },
    { label: 'Decline', when: (r, c) => isOp(c) && r.status === 'Pending', confirm: { title: 'Decline loan', message: (r) => `${r.farmer} will get a text that ${r.id} was not approved, with the free helpline number.` }, run: (r, c) => c.store.dispatch('loan:decline', { id: r.id }), toast: (r) => `${r.id} declined` },
    { label: 'Record repayment', when: (r, c) => isOp(c) && ['Disbursed', 'Overdue'].includes(r.status), run: (r, c) => c.store.dispatch('loan:repay', { id: r.id, amount: Math.min(1000, r.amount + r.fee - r.repaid) }), toast: () => 'KES 1,000 repayment recorded (simulated)' },
  ],
  ctx,
});

export const advice = (ctx) => ({
  collection: 'texts',
  reactionLabel: 'Useful',
  reactionIcon: 'thumbs-up',
  filterFn: (p, c) => isOp(c) || p.to === c.store.state.me.name || p.to.startsWith('All') || p.to === 'Uasin Gishu',
  extra: (p) => html`<p class="t-xs muted" style="margin-top:.35rem">SMS to ${p.to} · ${p.text.length} characters</p>`,
  emptyText: 'Texts sent to farmers appear here.',
  compose: ctx.persona === 'Operator' ? {
    label: 'Text all maize growers', placeholder: 'Keep it under 160 characters so it arrives as one SMS', submit: 'Send text', toast: 'Text queued to 18,240 farmers (simulated)',
    extra: () => ({ title: '', tag: 'Advice', author: 'Kilimo Line', to: 'All maize growers' }), log: (t) => `Advice text sent to all maize growers: ${t.slice(0, 40)}`,
  } : null,
  ctx,
});
