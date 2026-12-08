// Till & Tally module configs: Stock (records-workspace) on hand per SKU at every store with a manager's transfer
// request, Transfers (pipeline) moved one stage at a time by a manager, and Sales (analytics) with takings by store
// and hour and the end-of-day cash position for this till.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { barChart } from '../../../assets/js/core/chart.js';
import { STORES, HERE, PRODUCTS, TRANSFER_STAGES, money, storeName, skuLabel, productOfSku, sizeOf, isManager, saleTotal } from '../store.js';

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const canalHourly = (s) => HOURS.map((h) => s.sales.filter((x) => new Date(x.at).getHours() === h).reduce((a, x) => a + saleTotal(x), 0));

function transferDialog(row, ctx) {
  const fid = 'tt-transfer';
  const fields = [
    { key: 'from', label: 'From', type: 'select', required: true, options: STORES.map((x) => ({ value: x.id, label: `${x.name} (${row[x.id]} on hand)` })) },
    { key: 'to', label: 'To', type: 'select', required: true, options: STORES.map((x) => ({ value: x.id, label: x.name })) },
    { key: 'qty', label: 'Units', type: 'number', required: true, min: 1, max: 50 },
  ];
  ctx.openDialog({
    title: `Transfer ${skuLabel(row.id)}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <div style="display:grid;gap:.9rem">${renderFields(fid, fields, { from: STORES.filter((x) => x.id !== HERE).sort((a, b) => row[b.id] - row[a.id])[0].id, to: HERE, qty: 1 })}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Request transfer</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); form.querySelector('select')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (v.from && v.from === v.to) errs.to = 'Choose a different store from the sender.';
        if (v.from && v.qty > row[v.from]) errs.qty = `${storeName(v.from)} has ${row[v.from]}.`;
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('transfer:create', { sku: row.id, qty: v.qty, from: v.from, to: v.to });
        dlg.close(); ctx.toast(`Transfer requested: ${v.qty} × ${skuLabel(row.id)}`);
      });
    },
  });
}

export const stock = (ctx) => ({
  collection: 'stock',
  label: 'item',
  labelPlural: 'items',
  titleField: 'id',
  search: ['id'],
  searchPlaceholder: 'Product or size',
  summary: (rows) => { const out = rows.filter((r) => r[HERE] === 0).length; return html`<p class="t-sm">${out ? html`<strong>${out} sold out at ${storeName(HERE)}</strong>, available elsewhere: sell them from the register and they transfer.` : 'Everything is in stock here.'}</p>`; },
  columns: [
    { key: 'id', label: 'Item', render: (r) => html`<strong>${productOfSku(r.id).name}</strong>${sizeOf(r.id) ? html` <span class="chip">${sizeOf(r.id)}</span>` : ''}`, sortValue: (r) => skuLabel(r.id) },
    ...STORES.map((x) => ({ key: x.id, label: x.id === HERE ? `${x.name} (here)` : x.name, align: 'r', render: (r) => html`<span class="num tt-n" data-n="${r[x.id] === 0 ? 'out' : r[x.id] <= 1 ? 'low' : ''}" data-store="${x.id}">${r[x.id]}</span>` })),
    { key: 'total', label: 'All stores', align: 'r', render: (r) => html`<span class="num">${STORES.reduce((a, x) => a + r[x.id], 0)}</span>`, sortValue: (r) => STORES.reduce((a, x) => a + r[x.id], 0) },
  ],
  filters: [{ key: 'category', label: 'Category', options: [...new Set(PRODUCTS.filter((p) => !p.service).map((p) => p.category))] }],
  filterFn: (r) => !productOfSku(r.id).service,
  defaultSort: { key: 'id', dir: 'asc' },
  detail: {
    title: (r) => skuLabel(r.id),
    fields: [
      ...STORES.map((x) => ({ label: x.name, render: (r) => `${r[x.id]} on hand` })),
      { label: 'Price', render: (r) => money(productOfSku(r.id).price) },
      { label: 'In transfer', render: (r, c) => { const t = c.store.state.transfers.filter((x) => x.sku === r.id && x.stage !== 'Received'); return t.length ? t.map((x) => `${x.id}: ${x.qty} ${storeName(x.from)} → ${storeName(x.to)}, ${x.stage.toLowerCase()}`).join('; ') : 'None'; } },
    ],
    actions: [{ label: 'Request transfer', primary: true, when: (_r, c) => isManager(c), run: (r, c) => { transferDialog(r, c); return true; } }],
    extra: (_r, c) => (isManager(c) ? '' : html`<p class="t-sm muted">Store managers request restock transfers. To sell an item that is out here, use the register.</p>`),
  },
});

export const transfers = (ctx) => ({
  collection: 'transfers',
  stages: TRANSFER_STAGES,
  ariaLabel: 'Transfers by stage',
  label: 'transfer',
  titleOf: (t) => `${t.id} · ${skuLabel(t.sku)}`,
  meta: (t) => html`${t.qty} × ${storeName(t.from)} → ${storeName(t.to)}<br><span class="t-xs">${t.reason}</span>`,
  header: () => html`<p class="t-sm" style="margin-bottom:.6rem">${isManager(ctx) ? 'Move a transfer on as it is picked, sent and received. Restocks leave the sender when picked and arrive when received.' : 'Store managers move transfers on; you can see where each one is.'}</p>`,
  guard: (t, to, c) => {
    if (!isManager(c)) return 'Only a store manager moves transfers.';
    if (t.stage === 'Received') return `${t.id} is received. Raise a new transfer to send it back.`;
    if (TRANSFER_STAGES.indexOf(to) !== TRANSFER_STAGES.indexOf(t.stage) + 1) return 'Transfers move forward one stage at a time.';
    return null;
  },
  onMove: (t, from, to, c) => { c.store.dispatch('transfer:move', { id: t.id, to }); return undefined; },
  detail: (t) => html`<dl class="kv"><dt>Item</dt><dd>${t.qty} × ${skuLabel(t.sku)}</dd><dt>Route</dt><dd>${storeName(t.from)} → ${storeName(t.to)}</dd><dt>Reason</dt><dd>${t.reason}</dd><dt>Raised</dt><dd>${fmt.dateTime(t.at)}</dd></dl>`,
});

export const sales = (ctx) => ({
  kpis: (s) => {
    const mine = s.sales.filter((x) => x.store === HERE);
    const take = mine.reduce((a, x) => a + saleTotal(x), 0);
    const saved = mine.filter((x) => x.transfers?.length).length;
    return [
      { label: `Takings, ${storeName(HERE)}`, value: money(take), note: `${mine.length} sales today` },
      { label: 'Average basket', value: money(take / Math.max(1, mine.length)) },
      { label: 'Sales saved by transfer', value: String(saved), note: 'sold here, shipped from another store' },
      { label: 'All stores', value: `$${Math.round(take + Object.values(s.hourly).flat().reduce((a, v) => a + v, 0)).toLocaleString('en-US')}`, note: STORES.map((x) => x.name).join(', ') },
    ];
  },
  charts: (s) => {
    const by = STORES.map((x) => ({ label: x.name, value: Math.round(x.id === HERE ? canalHourly(s).reduce((a, v) => a + v, 0) : s.hourly[x.id].reduce((a, v) => a + v, 0)), cls: x.id === HERE ? 'bar-2' : '' }));
    const hrs = canalHourly(s).map((v, i) => ({ label: `${HOURS[i]}`, value: Math.round(v) }));
    return [
      { title: 'Takings by store today, $', svg: barChart({ values: by, width: 460, height: 220, title: `Takings by store: ${by.map((b) => `${b.label} $${b.value}`).join('; ')}` }) },
      { title: `Takings by hour, ${storeName(HERE)}, $`, note: 'hour the sale started', svg: barChart({ values: hrs, width: 460, height: 220, title: `Takings by hour: ${hrs.map((h) => `${h.label}:00 $${h.value}`).join('; ')}` }) },
    ];
  },
  below: (s, c) => {
    const cash = s.sales.filter((x) => x.store === HERE && x.method === 'Cash').reduce((a, x) => a + saleTotal(x), 0);
    return html`<section class="panel" aria-labelledby="tt-eod-h"><div class="panel-head"><h2 class="h4" id="tt-eod-h">End of day, till 1</h2></div>
      <div class="panel-body">${isManager(c) ? html`<dl class="kv"><dt>Opening float</dt><dd class="num">${money(s.float)}</dd><dt>Cash sales</dt><dd class="num">${money(cash)}</dd><dt>Expected in drawer</dt><dd class="num"><strong data-expected>${money(s.float + cash)}</strong></dd></dl>
        <p class="t-xs muted" style="margin-top:.5rem">Count the drawer at close and record any variance against the expected amount.</p>` : html`<p class="t-sm muted">The store manager cashes up the till.</p>`}</div></section>`;
  },
  ctx,
});
