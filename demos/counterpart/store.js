// Counterpart state and actions: price and stock changes on products, and the order lifecycle (pay, fulfil, refund).
// Available = on hand minus units held by paid orders not yet shipped; fulfilling takes the units off the shelf.
import { createStore } from '../../assets/js/core/store.js';
import { seed, SHOP, CATEGORIES, CARRIERS, LOW } from './seed.js';

export { SHOP, CATEGORIES, CARRIERS, LOW };
export const money = (v) => `$${v.toFixed(2)}`;
export const productOf = (s, id) => s.products.find((p) => p.id === id);
export const orderOf = (s, id) => s.orders.find((o) => o.id === id);
export const holding = (o) => o.payment === 'Paid' && o.fulfilment === 'Unfulfilled';
export const committed = (s, pid) => s.orders.filter(holding).reduce((a, o) => a + o.lines.filter((l) => l.pid === pid).reduce((b, l) => b + l.qty, 0), 0);
export const available = (s, p) => Math.max(0, p.onHand - committed(s, p.id));
export function stockStatus(s, p) {
  if (p.status === 'Draft') return 'Draft';
  const a = available(s, p);
  return a <= 0 ? 'Sold out' : a <= LOW ? 'Low stock' : 'Active';
}
export const subtotal = (o) => o.lines.reduce((a, l) => a + l.qty * l.price, 0);
export const shippingOf = (o) => (subtotal(o) >= SHOP.freeOver ? 0 : SHOP.shipping);
export const total = (o) => subtotal(o) + shippingOf(o);
export const itemCount = (o) => o.lines.reduce((a, l) => a + l.qty, 0);
export const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();
/** Lines that cannot ship because the shelf is short (each order checked against what is on hand). */
export const shortLines = (s, o) => o.lines.filter((l) => productOf(s, l.pid).onHand < l.qty);

/** Scripted description drafts by category (simulated AI). */
const DRAFT = {
  Kitchen: (p) => `${p.name}, made for everyday cooking and set out on the table after. Easy to care for and better with use.`,
  Living: (p) => `${p.name} in natural materials and quiet colours, chosen to sit well in a lived-in room.`,
  Bedroom: (p) => `${p.name} for slower mornings: soft, breathable and made to last many seasons.`,
};
export const draftFor = (p) => DRAFT[p.category](p);

export const store = createStore({
  key: 'demo:counterpart',
  seed,
  actions: {
    'product:price': (s, { id, price, compareAt }) => {
      const p = productOf(s, id); const was = p.price;
      Object.assign(p, { price, compareAt: compareAt || 0, priceChanged: new Date().toISOString() });
      return { log: `${p.name} price ${money(was)} → ${money(price)}${compareAt ? ` (compare at ${money(compareAt)})` : ''}`, event: 'product:price' };
    },
    'product:restock': (s, { id, qty }) => {
      const p = productOf(s, id); p.onHand += qty;
      return { log: `${p.name}: received ${qty}, ${p.onHand} on hand`, event: 'product:restock' };
    },
    'product:status': (s, { id, status }) => {
      const p = productOf(s, id); p.status = status;
      return { log: `${p.name} ${status === 'Active' ? 'published to the storefront' : 'hidden from the storefront'}`, event: 'product:status' };
    },
    'product:describe': (s, { id, description }) => {
      const p = productOf(s, id); p.description = description;
      return { log: `${p.name}: description saved`, event: 'product:describe' };
    },
    'product:create': (s, { name, category, price, onHand, sku }, api) => {
      const id = api.nextId('P');
      s.products.push({ id, name, category, price, compareAt: 0, onHand, sku, shape: 'box', status: 'Draft', description: '' });
      return { log: `${name} added as a draft`, event: 'product:create' };
    },
    'order:fulfil': (s, { id, carrier, tracking }) => {
      const o = orderOf(s, id);
      o.lines.forEach((l) => { productOf(s, l.pid).onHand -= l.qty; });
      Object.assign(o, { fulfilment: 'Fulfilled', carrier, tracking, shipped: new Date().toISOString() });
      return { log: `#${id} shipped with ${carrier}${tracking ? ` (${tracking})` : ''}; ${itemCount(o)} items off the shelf`, event: 'order:fulfil' };
    },
    'order:refund': (s, { id }) => {
      const o = orderOf(s, id); o.payment = 'Refunded';
      return { log: `#${id} refunded ${money(total(o))}${o.fulfilment === 'Unfulfilled' ? '; held stock released' : ''}`, event: 'order:refund' };
    },
    'order:remind': (s, { id }) => { const o = orderOf(s, id); o.reminded = new Date().toISOString(); return { log: `Payment reminder sent for #${id}`, event: 'order:remind' }; },
  },
});
