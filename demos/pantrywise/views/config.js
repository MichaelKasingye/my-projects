// Pantrywise module configs: Stock (records-workspace) with counts, waste and pars; Purchase orders (ledger) raised
// from the suggestion, sent (a manager sends large ones) and received into stock; Price watch (analytics) where a new
// supplier price is recorded and its effect on dishes shows.
import { html, $, on } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { lineChart, hBarChart } from '../../../assets/js/core/chart.js';
import { TARGET, SUPPLIERS, SEND_LIMIT, isManager, itemOf, priceNow, priceBefore, plateCost, foodCostPct, money, qtyText, poTotal, onOrder, suggestion, belowPar } from '../store.js';

function formDialog(ctx, { fid, title, fields, values, submit, intro, check, done }) {
  ctx.openDialog({
    title,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${intro ? html`<p class="t-sm" style="margin-bottom:.75rem">${intro}</p>` : ''}<div style="display:grid;gap:.9rem">${renderFields(fid, fields, values || {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">${submit}</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); form.querySelector('input, select, textarea')?.focus();
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v), ...(check ? check(v) : {}) };
        if (!showErrors(form, errs, fid)) return;
        if (await done(v, dlg) !== false) dlg.close();
      });
    },
  });
}

const status = (s, r) => (r.onHand < r.par ? 'Below par' : 'OK');
export const stock = (ctx) => ({
  collection: 'items',
  label: 'item',
  labelPlural: 'items',
  titleField: 'name',
  search: ['name', 'supplier'],
  searchPlaceholder: 'Item or supplier',
  summary: (rows, c) => { const s = c.store.state; const low = belowPar(s); return html`<p class="t-sm"><strong>${low.length} items below par</strong>${low.length ? `: ${low.map((x) => x.name).join(', ')}` : ''}. Suggested orders are in Purchase orders.</p>`; },
  columns: [
    { key: 'name', label: 'Item', render: (r) => html`<strong>${r.name}</strong><br><span class="t-xs muted">${r.supplier}</span>` },
    { key: 'category', label: 'Category' },
    { key: 'onHand', label: 'On hand', align: 'r', render: (r) => html`<span class="num" data-onhand>${qtyText(r.onHand, r.unit)}</span>` },
    { key: 'par', label: 'Par', align: 'r', render: (r) => html`<span class="num">${qtyText(r.par, r.unit)}</span>` },
    { key: 'onOrder', label: 'On order', align: 'r', render: (r, c) => { const q = onOrder(c.store.state, r.id); return html`<span class="num">${q ? qtyText(q, r.unit) : '—'}</span>`; }, sortValue: (r) => onOrder(ctx.store.state, r.id) },
    { key: 'status', label: 'Status', render: (r, c) => html`<span class="chip" data-tone="${status(c.store.state, r) === 'OK' ? 'ok' : 'warn'}">${status(c.store.state, r)}</span>`, sortValue: (r) => (r.onHand < r.par ? 0 : 1) },
  ],
  filters: [{ key: 'category', label: 'Category', options: ['Dairy', 'Produce', 'Meat', 'Bakery', 'Dry'] }, { key: 'supplier', label: 'Supplier', options: SUPPLIERS }],
  defaultSort: { key: 'status', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { label: 'On hand', render: (r) => qtyText(r.onHand, r.unit) },
      { label: 'Par', render: (r) => qtyText(r.par, r.unit) },
      { label: 'On order', render: (r, c) => qtyText(onOrder(c.store.state, r.id), r.unit) },
      { label: 'Suggested order', render: (r, c) => { const q = suggestion(c.store.state, r); return q ? `${qtyText(q, r.unit)} (simulated: par plus 20% for the weekend, in packs of ${qtyText(r.pack, r.unit)})` : 'None'; } },
      { label: 'Price', render: (r) => `${money(priceNow(r))} per ${r.unit}` },
      { label: 'Supplier', render: (r) => r.supplier },
    ],
    actions: [
      { label: 'Record a count', primary: true, run: (r, c) => { formDialog(c, { fid: 'pw-count', title: `Count ${r.name}`, fields: [{ key: 'qty', label: `Counted, ${r.unit}`, type: 'number', required: true, min: 0, max: 5000, step: '0.01' }], values: { qty: r.onHand }, submit: 'Save count', done: (v) => { c.store.dispatch('stock:count', { id: r.id, qty: v.qty }); c.toast(`${r.name}: ${qtyText(v.qty, r.unit)} on hand`); } }); return true; } },
      { label: 'Log waste', run: (r, c) => { formDialog(c, { fid: 'pw-waste', title: `Waste: ${r.name}`, fields: [{ key: 'qty', label: `Amount, ${r.unit}`, type: 'number', required: true, min: 0.01, max: 5000, step: '0.01' }, { key: 'reason', label: 'Reason', type: 'select', required: true, options: ['Spoiled', 'Dropped', 'Over-prepped', 'Returned by guest'] }], submit: 'Log waste', check: (v) => (v.qty > r.onHand ? { qty: `Only ${qtyText(r.onHand, r.unit)} on hand. Record a count first.` } : {}), done: (v) => { c.store.dispatch('stock:waste', { id: r.id, qty: v.qty, reason: v.reason }); c.toast(`Waste logged: ${qtyText(v.qty, r.unit)} ${r.name.toLowerCase()}`); } }); return true; } },
      { label: 'Change par', when: (_r, c) => isManager(c), run: (r, c) => { formDialog(c, { fid: 'pw-par', title: `Par for ${r.name}`, fields: [{ key: 'par', label: `Par, ${r.unit}`, type: 'number', required: true, min: 0, max: 5000, step: '0.5' }], values: { par: r.par }, submit: 'Save par', done: (v) => { c.store.dispatch('stock:par', { id: r.id, par: v.par }); c.toast(`${r.name} par ${qtyText(v.par, r.unit)}`); } }); return true; } },
    ],
  },
});

const PO_TONES = { Draft: 'muted', Sent: 'info', Received: 'ok', Cancelled: 'danger' };
export const orders = (ctx) => ({
  collection: 'pos',
  label: 'purchase order',
  caption: 'Purchase orders',
  tones: PO_TONES,
  totals: (rows, c) => { const s = c.store.state; const open = rows.filter((p) => p.status === 'Draft' || p.status === 'Sent'); const sugg = s.items.filter((it) => suggestion(s, it) > 0); return [
    { label: 'Open orders', value: String(open.length), note: money(open.reduce((a, p) => a + poTotal(s, p), 0)) },
    { label: 'Items to order', value: String(sugg.length), note: sugg.length ? 'suggested (simulated)' : 'all at par' },
    { label: 'Received this week', value: money(rows.filter((p) => p.status === 'Received').reduce((a, p) => a + poTotal(s, p), 0)) },
  ]; },
  columns: [
    { key: 'id', label: 'Order', render: (p) => html`<strong>${p.id}</strong>` },
    { key: 'supplier', label: 'Supplier' },
    { key: 'lines', label: 'Lines', render: (p, c) => p.lines.map((l) => `${qtyText(l.qty, itemOf(c.store.state, l.item).unit)} ${itemOf(c.store.state, l.item).name.toLowerCase()}`).join(', ') },
    { key: 'total', label: 'Total', align: 'r', render: (p, c) => html`<span class="num">${money(poTotal(c.store.state, p))}</span>` },
    { key: 'status', label: 'Status' },
  ],
  actions: [
    { label: 'Send', primary: true, when: (p) => p.status === 'Draft', run: (p, c) => { if (poTotal(c.store.state, p) > SEND_LIMIT && !isManager(c)) { c.toast(`Orders over ${money(SEND_LIMIT)} need a manager to send.`, { tone: 'danger' }); return; } c.store.dispatch('po:status', { id: p.id, status: 'Sent' }); }, toast: (p) => `${p.id}: ${p.status === 'Sent' ? `sent to ${p.supplier} (simulated)` : 'not sent'}` },
    { label: 'Receive', when: (p) => p.status === 'Sent', confirm: { title: 'Receive this delivery?', message: (p) => `${p.supplier}: the lines on ${p.id} are added to stock.` }, run: (p, c) => { c.store.dispatch('po:status', { id: p.id, status: 'Received' }); }, toast: (p) => `${p.id} received; stock updated` },
    { label: 'Cancel', when: (p) => p.status === 'Draft', confirm: { title: 'Cancel this order?', message: (p) => `${p.id} to ${p.supplier} is cancelled.` }, run: (p, c) => { c.store.dispatch('po:status', { id: p.id, status: 'Cancelled' }); }, toast: (p) => `${p.id} cancelled` },
  ],
  bulk: {
    label: 'Raise suggested orders',
    when: (_rows, c) => c.store.state.items.some((it) => suggestion(c.store.state, it) > 0),
    confirm: (_rows, c) => { const s = c.store.state; const sugg = s.items.filter((it) => suggestion(s, it) > 0); return `Draft orders for ${sugg.map((it) => `${qtyText(suggestion(s, it), it.unit)} ${it.name.toLowerCase()}`).join(', ')} (suggested, simulated: par plus 20% for the weekend, in pack sizes).`; },
    run: (_rows, c) => { c.store.dispatch('po:raise'); c.toast('Draft orders raised. Check and send them.'); },
  },
});

const bound = new WeakSet();
function priceDialog(ctx, it) {
  const was = priceNow(it);
  formDialog(ctx, {
    fid: 'pw-price', title: `New price: ${it.name}`, submit: 'Record price',
    intro: `Now ${money(was)} per ${it.unit} from ${it.supplier}. Dishes are re-costed as soon as you save.`,
    fields: [{ key: 'price', label: `Price per ${it.unit}, $`, type: 'number', required: true, min: 0.01, max: 1000, step: '0.01' }],
    check: (v) => (v.price === was ? { price: 'That is the current price.' } : {}),
    done: async (v) => {
      const pct = ((v.price - was) / was) * 100;
      if (Math.abs(pct) > 25 && !(await ctx.confirmDialog(`${pct > 0 ? 'Rise' : 'Fall'} of ${Math.abs(pct).toFixed(0)}%`, `${it.name} from ${money(was)} to ${money(v.price)}. Check it against the invoice before saving.`, 'Record price'))) return false;
      ctx.store.dispatch('price:set', { id: it.id, price: v.price });
      const s = ctx.store.state; const hit = s.recipes.filter((r) => r.lines.some((l) => l.item === it.id));
      ctx.toast(`${it.name} ${money(v.price)}. ${hit.length} dish${hit.length === 1 ? '' : 'es'} re-costed${hit.some((r) => foodCostPct(s, r) > TARGET) ? '; check Recipes for dishes over target' : ''}.`);
      return true;
    },
  });
}

export const prices = (ctx) => ({
  kpis: (s) => {
    const weekly = s.recipes.reduce((a, r) => a + plateCost(s, r) * r.weekly, 0); const sales = s.recipes.reduce((a, r) => a + r.price * r.weekly, 0);
    const ups = s.items.filter((it) => priceNow(it) > it.history[0].price);
    const top = [...s.items].sort((a, b) => (priceNow(b) / b.history[0].price) - (priceNow(a) / a.history[0].price))[0];
    return [
      { label: 'Food cost, menu mix', value: `${((weekly / sales) * 100).toFixed(1)}%`, note: `target ${TARGET}%`, tone: (weekly / sales) * 100 > TARGET ? 'danger' : '' },
      { label: 'Prices up, 8 weeks', value: `${ups.length} of ${s.items.length}`, note: 'ingredients' },
      { label: 'Biggest rise', value: top.name, note: `+${(((priceNow(top) / top.history[0].price) - 1) * 100).toFixed(0)}% in 8 weeks` },
      { label: 'Dishes over target', value: String(s.recipes.filter((r) => foodCostPct(s, r) > TARGET).length), note: `of ${s.recipes.length}` },
    ];
  },
  charts: (s) => {
    const b = itemOf(s, 'butter'); const labels = b.history.map((h, i) => (i === b.history.length - 1 ? 'Now' : new Date(h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })));
    const moves = s.items.map((it) => ({ label: it.name, value: Math.round(((priceNow(it) / it.history[0].price) - 1) * 1000) / 10 })).filter((x) => x.value > 0).sort((a, c) => c.value - a.value).slice(0, 6).map((x) => ({ ...x, display: `+${x.value}%` }));
    return [
      { title: 'Butter, $ per kg', note: 'Northfield Dairy', svg: lineChart({ series: [{ values: b.history.map((h) => h.price) }], labels, width: 460, height: 220, title: `Butter price: ${b.history.map((h, i) => `${labels[i]} ${money(h.price)}`).join('; ')}` }) },
      { title: 'Largest rises, 8 weeks', svg: hBarChart({ values: moves, width: 460, labelWidth: 140, title: `Largest rises: ${moves.map((m) => `${m.label} ${m.display}`).join('; ')}` }) },
    ];
  },
  below: (s) => html`<section class="panel" aria-labelledby="pw-prices-h"><div class="panel-head"><h2 class="h4" id="pw-prices-h">Supplier prices</h2></div>
    <div class="panel-body table-wrap"><table class="table cards"><thead><tr><th scope="col">Ingredient</th><th scope="col">Supplier</th><th scope="col" class="r">Price</th><th scope="col" class="r">Last change</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead>
    <tbody>${s.items.map((it) => { const d = ((priceNow(it) - priceBefore(it)) / priceBefore(it)) * 100; return html`<tr data-price-row="${it.id}"><td data-label="Ingredient"><strong>${it.name}</strong></td><td data-label="Supplier">${it.supplier}</td><td data-label="Price" class="r num">${money(priceNow(it))}/${it.unit}</td><td data-label="Last change" class="r num ${d > 0 ? 'pw-up' : ''}">${Math.abs(d) < 0.05 ? '—' : `${d > 0 ? '+' : ''}${d.toFixed(1)}%`}</td><td data-label="Action"><button type="button" class="btn btn-sm" data-price="${it.id}">New price</button></td></tr>`; })}</tbody></table></div></section>`,
  afterDraw: (el, c) => {
    if (bound.has(el)) return; bound.add(el);
    on(el, 'click', '[data-price]', (_e, b) => { const it = itemOf(c.store.state, b.dataset.price); if (it) priceDialog(c, it); });
  },
  ctx,
});
export { $ };
