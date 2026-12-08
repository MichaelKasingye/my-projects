// Counterpart module configs: Home (analytics) with today's sales and the to-do list, Products (records-workspace) with
// price, restock, publish and a scripted description draft, and Orders (records-workspace) with fulfil, refund and
// payment reminders. Fulfilling is refused when the shelf is short, so the shop never ships what it does not have.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { SHOP, CATEGORIES, CARRIERS, LOW, money, productOf, available, committed, stockStatus, subtotal, shippingOf, total, itemCount, isToday, holding, shortLines, draftFor } from '../store.js';
import { productArt } from './art.js';

const TONES = { Active: 'ok', 'Low stock': 'warn', 'Sold out': 'danger', Draft: 'neutral' };

/** A small form dialog: fields, a submit label and what to do with the values. */
function formDialog(ctx, { id, title, intro, fields, values, submit, onSubmit, after }) {
  ctx.openDialog({
    title,
    body: html`<form id="${id}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      ${intro ? html`<div class="t-sm" style="margin-bottom:1rem">${intro}</div>` : ''}
      <div style="display:grid;gap:.9rem">${renderFields(id, fields, values || {})}</div>${after || ''}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${id}">${submit}</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('input, select, textarea')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const extra = onSubmit.check ? onSubmit.check(v) : {};
        if (!showErrors(form, { ...validate(fields, v), ...extra }, id)) return;
        onSubmit(v);
        dlg.close();
      });
    },
  });
}

function priceDialog(p, ctx) {
  const fields = [
    { key: 'price', label: 'Price, $', type: 'number', required: true, min: 1, max: 5000, step: '0.01' },
    { key: 'compareAt', label: 'Compare-at price, $', type: 'number', min: 0, max: 5000, step: '0.01', hint: 'Optional. Shown struck through on the storefront when higher than the price.' },
  ];
  const submit = (v) => {
    ctx.store.dispatch('product:price', { id: p.id, price: v.price, compareAt: v.compareAt > v.price ? v.compareAt : 0 });
    ctx.toast(`${p.name} is now ${money(v.price)} on the storefront`);
  };
  submit.check = (v) => (v.compareAt && v.compareAt <= v.price ? { compareAt: 'Compare-at price must be higher than the price, or left empty.' } : {});
  formDialog(ctx, { id: 'cp-price', title: `Price: ${p.name}`, intro: `Now ${money(p.price)}. Orders already placed keep the price they were paid.`, fields, values: { price: p.price, compareAt: p.compareAt || '' }, submit: 'Save price', onSubmit: submit });
}

function restockDialog(p, ctx) {
  const fields = [{ key: 'qty', label: 'Units received', type: 'number', required: true, min: 1, max: 500 }];
  formDialog(ctx, { id: 'cp-stock', title: `Receive stock: ${p.name}`, intro: `${p.onHand} on hand, ${committed(ctx.store.state, p.id)} held for paid orders.`, fields, submit: 'Add to stock',
    onSubmit: (v) => { ctx.store.dispatch('product:restock', { id: p.id, qty: v.qty }); ctx.toast(`${v.qty} ${p.name} added`); } });
}

function describeDialog(p, ctx) {
  const fields = [{ key: 'description', label: 'Description', type: 'textarea', required: true, maxLength: 400 }];
  formDialog(ctx, { id: 'cp-desc', title: `Description: ${p.name}`, intro: html`<p>Drafted from the product name and category. Edit before saving.</p><p class="sim-label" style="margin-top:.5rem">Scripted draft (simulated AI)</p>`,
    fields, values: { description: p.description || draftFor(p) }, submit: 'Save description',
    onSubmit: (v) => { ctx.store.dispatch('product:describe', { id: p.id, description: v.description.trim() }); ctx.toast('Description saved'); } });
}

function fulfilDialog(o, ctx) {
  const short = shortLines(ctx.store.state, o);
  if (short.length) {
    ctx.toast(`#${o.id} cannot ship: ${short.map((l) => `${productOf(ctx.store.state, l.pid).name} has ${productOf(ctx.store.state, l.pid).onHand} on hand`).join('; ')}. Receive stock or refund the order.`);
    return;
  }
  const fields = [
    { key: 'carrier', label: 'Carrier', type: 'select', required: true, options: CARRIERS },
    { key: 'tracking', label: 'Tracking number', maxLength: 24, pattern: '[A-Za-z0-9-]*', patternMessage: 'Use letters, digits and dashes only.', hint: 'Optional. Letters, digits and dashes.' },
  ];
  formDialog(ctx, { id: 'cp-ship', title: `Fulfil #${o.id}`, intro: html`<ul class="cp-lines">${o.lines.map((l) => html`<li><span>${l.qty} × ${productOf(ctx.store.state, l.pid).name}</span></li>`)}</ul><p class="muted">${o.customer}, ${o.city}. The items come off the shelf when you mark it shipped.</p>`,
    fields, values: { carrier: CARRIERS[0] }, submit: 'Mark as shipped',
    onSubmit: (v) => { ctx.store.dispatch('order:fulfil', { id: o.id, carrier: v.carrier, tracking: v.tracking.trim() }); ctx.toast(`#${o.id} shipped`); } });
}

export const home = (ctx) => ({
  kpis: (s) => {
    const today = s.orders.filter((o) => isToday(o.placed) && o.payment === 'Paid');
    const sales = today.reduce((a, o) => a + total(o), 0);
    const toShip = s.orders.filter(holding);
    const low = s.products.filter((p) => stockStatus(s, p) === 'Low stock'); const out = s.products.filter((p) => stockStatus(s, p) === 'Sold out');
    const paid = s.orders.filter((o) => o.payment === 'Paid');
    return [
      { label: 'Sales today', value: money(sales), note: `${today.length} paid ${today.length === 1 ? 'order' : 'orders'}` },
      { label: 'Orders to fulfil', value: String(toShip.length), note: toShip.length ? `oldest ${fmt.ago(toShip[toShip.length - 1].placed)}` : 'all shipped', tone: toShip.length > 4 ? 'warn' : '' },
      { label: 'Low or sold out', value: String(low.length + out.length), note: `${low.length} low, ${out.length} sold out` },
      { label: 'Average order', value: money(paid.reduce((a, o) => a + total(o), 0) / Math.max(1, paid.length)), note: `over ${paid.length} paid orders` },
    ];
  },
  charts: (s) => {
    const todaySales = s.orders.filter((o) => isToday(o.placed) && o.payment === 'Paid').reduce((a, o) => a + total(o), 0);
    const days = [...s.history, Math.round(todaySales)].map((v, i, all) => { const d = new Date(); d.setDate(d.getDate() - (all.length - 1 - i)); return { label: i === all.length - 1 ? 'Today' : d.toLocaleDateString('en-GB', { day: 'numeric' }), value: v, cls: i === all.length - 1 ? 'bar-2' : '' }; });
    const units = {}; s.orders.filter((o) => o.payment === 'Paid').forEach((o) => o.lines.forEach((l) => { units[l.pid] = (units[l.pid] || 0) + l.qty; }));
    const top = Object.entries(units).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([pid, v]) => ({ label: productOf(s, pid).name, value: v }));
    return [
      { title: 'Sales by day, $', note: 'last 14 days', wide: true, svg: barChart({ values: days, width: 900, height: 220, title: `Sales by day: ${days.map((d) => `${d.label} $${d.value}`).join('; ')}` }) },
      { title: 'Top products, units', note: 'paid orders on file', svg: hBarChart({ values: top, labelWidth: 170, width: 460, title: `Top products by units: ${top.map((t) => `${t.label} ${t.value}`).join('; ')}` }) },
    ];
  },
  below: (s) => {
    const toShip = s.orders.filter(holding);
    const stock = s.products.filter((p) => ['Low stock', 'Sold out'].includes(stockStatus(s, p)));
    return html`<div class="cp-below">
      <section class="panel" aria-labelledby="cp-ship-h"><div class="panel-head"><h2 class="h4" id="cp-ship-h">To fulfil</h2><a class="t-sm" href="#/orders">Orders</a></div>
        <ul class="cp-todo" data-to-ship>${toShip.length ? toShip.map((o) => html`<li><a href="#/orders/${o.id}">#${o.id}</a><span>${o.customer} · ${itemCount(o)} ${itemCount(o) === 1 ? 'item' : 'items'}</span><span class="num">${money(total(o))}</span></li>`) : html`<li class="muted">Everything is shipped.</li>`}</ul></section>
      <section class="panel" aria-labelledby="cp-stock-h"><div class="panel-head"><h2 class="h4" id="cp-stock-h">Stock to watch</h2><a class="t-sm" href="#/products">Products</a></div>
        <ul class="cp-todo">${stock.map((p) => html`<li><a href="#/products/${p.id}">${p.name}</a><span class="num">${available(s, p)} available</span><span class="chip" data-tone="${TONES[stockStatus(s, p)]}">${stockStatus(s, p)}</span></li>`)}</ul></section></div>`;
  },
  ctx,
});

export const products = (ctx) => ({
  collection: 'products',
  label: 'product',
  labelPlural: 'products',
  titleField: 'name',
  search: ['name', 'sku', 'category'],
  searchPlaceholder: 'Name or SKU',
  summary: (rows, c) => { const s = c.store.state; const out = rows.filter((p) => stockStatus(s, p) === 'Sold out').length; return html`<p class="t-sm muted">Available is on hand minus units held for paid orders that have not shipped. The storefront sells what is available.${out ? html` <strong>${out} sold out.</strong>` : ''}</p>`; },
  columns: [
    { key: 'name', label: 'Product', render: (p) => html`<div class="cp-prod">${productArt(p, 40)}<div><strong>${p.name}</strong><br><span class="t-xs muted">${p.sku} · ${p.category}</span></div></div>` },
    { key: 'price', label: 'Price', align: 'r', render: (p) => html`<span class="num">${money(p.price)}</span>${p.compareAt ? html`<br><s class="t-xs muted num">${money(p.compareAt)}</s>` : ''}` },
    { key: 'onHand', label: 'On hand', align: 'r', render: (p) => html`<span class="num" data-on-hand>${p.onHand}</span>` },
    { key: 'available', label: 'Available', align: 'r', render: (p, c) => html`<span class="num" data-available>${available(c.store.state, p)}</span>`, sortValue: (p) => available(ctx.store.state, p) },
    { key: 'status', label: 'Status', render: (p, c) => { const st = stockStatus(c.store.state, p); return html`<span class="chip" data-tone="${TONES[st]}">${st}</span>`; }, sortValue: (p) => stockStatus(ctx.store.state, p) },
  ],
  filters: [{ key: 'category', label: 'Category', options: CATEGORIES }],
  defaultSort: { key: 'name', dir: 'asc' },
  create: {
    label: 'Add product',
    fields: [
      { key: 'name', label: 'Name', required: true, maxLength: 60 },
      { key: 'category', label: 'Category', type: 'select', required: true, options: CATEGORIES },
      { key: 'price', label: 'Price, $', type: 'number', required: true, min: 1, max: 5000, step: '0.01' },
      { key: 'onHand', label: 'Units on hand', type: 'number', required: true, min: 0, max: 5000 },
      { key: 'sku', label: 'SKU', required: true, maxLength: 20, pattern: '[A-Za-z0-9-]+', patternMessage: 'Use letters, digits and dashes only.', hint: 'Letters, digits and dashes.' },
    ],
    check: (v, c) => (c.store.state.products.some((p) => p.sku.toLowerCase() === String(v.sku).toLowerCase()) ? { sku: 'Another product already uses this SKU.' } : {}),
    action: 'product:create',
    toast: (r) => `${r.name} added as a draft. Publish it when it is ready.`,
  },
  detail: {
    title: (p) => p.name,
    fields: [
      { label: 'Price', render: (p) => `${money(p.price)}${p.compareAt ? `, compare at ${money(p.compareAt)}` : ''}` },
      { label: 'Stock', render: (p, c) => `${p.onHand} on hand, ${committed(c.store.state, p.id)} held, ${available(c.store.state, p)} available` },
      { label: 'Status', render: (p, c) => stockStatus(c.store.state, p) },
      { label: 'SKU', render: (p) => p.sku },
      { label: 'Description', render: (p) => p.description || 'None yet' },
    ],
    actions: [
      { label: 'Change price', primary: true, run: (p, c) => { priceDialog(p, c); return true; } },
      { label: 'Receive stock', run: (p, c) => { restockDialog(p, c); return true; } },
      { label: 'Draft description', when: (p) => !p.description, run: (p, c) => { describeDialog(p, c); return true; } },
      { label: 'Edit description', when: (p) => !!p.description, run: (p, c) => { describeDialog(p, c); return true; } },
      { label: 'Publish', when: (p) => p.status === 'Draft', run: (p, c) => c.store.dispatch('product:status', { id: p.id, status: 'Active' }), toast: (p) => `${p.name} is on the storefront` },
      { label: 'Hide from storefront', when: (p) => p.status !== 'Draft', run: (p, c) => c.store.dispatch('product:status', { id: p.id, status: 'Draft' }), toast: (p) => `${p.name} hidden` },
    ],
    extra: (p) => html`<a href="#/storefront/${p.id}">See it on the storefront</a>`,
  },
});

export const orders = (ctx) => ({
  collection: 'orders',
  label: 'order',
  labelPlural: 'orders',
  titleField: 'id',
  search: ['id', 'customer', 'city'],
  searchPlaceholder: 'Order number or customer',
  summary: (rows) => { const n = rows.filter(holding).length; return html`<p class="t-sm" data-orders-summary>${n ? html`<strong>${n} paid ${n === 1 ? 'order' : 'orders'} to fulfil.</strong>` : 'Every paid order is shipped.'} Free shipping over ${money(SHOP.freeOver)}.</p>`; },
  columns: [
    { key: 'id', label: 'Order', render: (o) => html`<strong class="num">#${o.id}</strong>` },
    { key: 'placed', label: 'Placed', render: (o) => html`<span class="num">${isToday(o.placed) ? fmt.ago(o.placed) : fmt.dateShort(o.placed)}</span>`, sortValue: (o) => new Date(o.placed).getTime() },
    { key: 'customer', label: 'Customer', render: (o) => html`${o.customer}<br><span class="t-xs muted">${o.city}</span>` },
    { key: 'items', label: 'Items', align: 'r', render: (o) => html`<span class="num">${itemCount(o)}</span>`, sortValue: (o) => itemCount(o) },
    { key: 'total', label: 'Total', align: 'r', render: (o) => html`<span class="num">${money(total(o))}</span>`, sortValue: (o) => total(o) },
    { key: 'payment', label: 'Payment', render: (o) => html`<span class="chip" data-tone="${{ Paid: 'ok', Pending: 'warn', Refunded: 'neutral' }[o.payment]}">${o.payment}</span>` },
    { key: 'fulfilment', label: 'Fulfilment', render: (o) => html`<span class="chip" data-tone="${o.fulfilment === 'Fulfilled' ? 'ok' : o.payment === 'Paid' ? 'warn' : 'neutral'}">${o.fulfilment}</span>` },
  ],
  filters: [{ key: 'fulfilment', label: 'Fulfilment', options: ['Unfulfilled', 'Fulfilled'] }, { key: 'payment', label: 'Payment', options: ['Paid', 'Pending', 'Refunded'] }],
  defaultSort: { key: 'placed', dir: 'desc' },
  detail: {
    title: (o) => `Order #${o.id}`,
    fields: [
      { label: 'Customer', render: (o) => `${o.customer}, ${o.city}` },
      { label: 'Placed', render: (o) => fmt.dateTime(o.placed) },
      { label: 'Items', render: (o, c) => html`<ul class="cp-lines">${o.lines.map((l) => html`<li><span>${l.qty} × ${productOf(c.store.state, l.pid).name}</span><span class="num">${money(l.qty * l.price)}</span></li>`)}</ul>` },
      { label: 'Total', render: (o) => `${money(subtotal(o))} + ${shippingOf(o) ? money(shippingOf(o)) : 'free'} shipping = ${money(total(o))}` },
      { label: 'Payment', render: (o) => `${o.payment}${o.reminded ? ', reminder sent' : ''}` },
      { label: 'Fulfilment', render: (o) => (o.fulfilment === 'Fulfilled' ? `Shipped ${fmt.dateShort(o.shipped)} with ${o.carrier}${o.tracking ? `, ${o.tracking}` : ''}` : 'Not shipped') },
      { label: 'Note', render: (o) => o.note || '—' },
    ],
    actions: [
      { label: 'Fulfil', primary: true, when: (o) => holding(o), run: (o, c) => { fulfilDialog(o, c); return true; } },
      { label: 'Send payment reminder', when: (o) => o.payment === 'Pending' && !o.reminded, run: (o, c) => c.store.dispatch('order:remind', { id: o.id }), toast: (o) => `Reminder sent to ${o.customer}` },
      { label: 'Refund', when: (o) => o.payment === 'Paid', run: async (o, c) => {
        const ok = await c.confirmDialog(`Refund #${o.id}`, `${money(total(o))} goes back to ${o.customer}.${o.fulfilment === 'Unfulfilled' ? ' The held stock is released.' : ' Shipped items are not restocked.'} Simulated — no real transaction.`, 'Refund');
        if (!ok) return false;
        c.store.dispatch('order:refund', { id: o.id }); c.toast(`#${o.id} refunded`); return true;
      } },
    ],
    extra: (o) => (o.payment === 'Paid' ? simLabel() : ''),
  },
});
