// Tradeloom module configs: Discover (catalogue of brands, filtered by category, value and location) and Orders
// (records-workspace): the retailer's orders, or for the Brand persona, orders received by Saltmarsh Ceramics.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { RETAILER, MY_BRAND, TERMS_DAYS, money, money0, brandOf, productOf, isBrand, orderTotal, dueDate } from '../store.js';
import { brandMark } from './art.js';

export const discover = () => ({
  collection: 'brands',
  search: ['name', 'category', 'value', 'location', 'story'],
  searchPlaceholder: 'Brand, category or value',
  filters: [{ key: 'category', label: 'Category' }, { key: 'value', label: 'Values' }],
  noun: 'brands',
  minWidth: '16rem',
  image: (b, _c, big) => html`<div class="tl-tile" style="--mark:${b.mark}">${brandMark(b, big ? 96 : 64)}<span class="tl-tile-loc">${b.location}</span></div>`,
  title: (b) => b.name,
  subtitle: (b) => `${b.category} · ${b.value}`,
  meta: (b) => `Minimum ${money0(b.minimum)} · ships in ${b.lead} days · ${b.productCount} products`,
  detail: (b) => html`<p>${b.story}</p><p class="t-sm muted" style="margin-top:.5rem">Minimum ${money0(b.minimum)} · ships in ${b.lead} days · net ${TERMS_DAYS} terms</p>`,
  select: { label: (b, c) => (isBrand(c) && b.id === MY_BRAND ? 'View your page' : 'Open brand'), run: (b, c) => c.navigate('brand', b.id) },
});

const TONE = { Placed: 'warn', Confirmed: 'info', Shipped: 'info', Delivered: 'ok', Cancelled: 'neutral' };

export const orders = (ctx) => ({
  collection: 'orders',
  label: 'order',
  labelPlural: 'orders',
  titleField: 'id',
  filterFn: (o, c) => (isBrand(c) ? o.brand === MY_BRAND : o.retailer === RETAILER.name),
  search: ['id', 'retailer'],
  searchPlaceholder: 'Order number',
  summary: (rows, c) => (isBrand(c)
    ? html`<p class="t-sm">Orders to <strong>${brandOf(MY_BRAND).name}</strong>. ${rows.filter((o) => o.status === 'Placed').length} waiting for you to confirm; you ship within ${brandOf(MY_BRAND).lead} days.</p>`
    : html`<p class="t-sm">Wholesale orders for <strong>${RETAILER.name}</strong>. You pay ${TERMS_DAYS} days after an order ships.</p>`),
  columns: [
    { key: 'id', label: 'Order', render: (o) => html`<strong class="num">${o.id}</strong>` },
    { key: 'brand', label: 'Brand', render: (o, c) => (isBrand(c) ? o.retailer : brandOf(o.brand).name), sortValue: (o) => (isBrand(ctx) ? o.retailer : brandOf(o.brand).name) },
    { key: 'placed', label: 'Placed', render: (o) => html`<span class="num">${fmt.dateShort(o.placed)}</span>`, sortValue: (o) => new Date(o.placed).getTime() },
    { key: 'total', label: 'Total', align: 'r', render: (o) => html`<span class="num">${money(orderTotal(o))}</span>`, sortValue: (o) => orderTotal(o) },
    { key: 'terms', label: 'Terms', render: (o) => html`Net ${TERMS_DAYS}${dueDate(o) ? html`<br><span class="t-xs muted">due ${fmt.dateShort(dueDate(o))}</span>` : html`<br><span class="t-xs muted">from shipping</span>`}` },
    { key: 'status', label: 'Status', render: (o) => html`<span class="chip" data-tone="${TONE[o.status]}">${o.status}</span>` },
  ],
  filters: [{ key: 'status', label: 'Status', options: ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'] }],
  defaultSort: { key: 'placed', dir: 'desc' },
  detail: {
    title: (o) => `Order ${o.id}`,
    fields: [
      { label: 'Brand', render: (o) => brandOf(o.brand).name },
      { label: 'Retailer', render: (o) => o.retailer },
      { label: 'Placed', render: (o) => fmt.dateTime(o.placed) },
      { label: 'Items', render: (o) => html`<ul class="tl-lines">${o.lines.map((l) => { const p = productOf(l.pid); return html`<li><span>${l.qty} × ${p.name}</span><span class="num">${money(l.qty * p.price)}</span></li>`; })}</ul>` },
      { label: 'Total', render: (o) => money(orderTotal(o)) },
      { label: 'Terms', render: (o) => `Net ${TERMS_DAYS}: ${dueDate(o) ? `pay by ${fmt.date(dueDate(o))}` : 'the clock starts when the order ships'}` },
      { label: 'Status', render: (o) => o.status },
    ],
    actions: [
      { label: 'Confirm order', primary: true, when: (o, c) => isBrand(c) && o.status === 'Placed', run: (o, c) => c.store.dispatch('order:status', { id: o.id, status: 'Confirmed' }), toast: (o) => `${o.id} confirmed` },
      { label: 'Mark shipped', primary: true, when: (o, c) => isBrand(c) && o.status === 'Confirmed', run: (o, c) => c.store.dispatch('order:status', { id: o.id, status: 'Shipped' }), toast: (o) => `${o.id} shipped; net ${TERMS_DAYS} starts today` },
      { label: 'Cancel order', when: (o, c) => !isBrand(c) && o.status === 'Placed', run: async (o, c) => {
        if (!(await c.confirmDialog(`Cancel ${o.id}`, `${brandOf(o.brand).name} has not confirmed it yet, so nothing is owed.`, 'Cancel order'))) return false;
        c.store.dispatch('order:status', { id: o.id, status: 'Cancelled' }); c.toast(`${o.id} cancelled`); return true;
      } },
      { label: 'Reorder', when: (o, c) => !isBrand(c) && o.status === 'Delivered', run: (o, c) => { c.navigate('reorder'); return true; } },
    ],
    extra: () => simLabel(),
  },
});
