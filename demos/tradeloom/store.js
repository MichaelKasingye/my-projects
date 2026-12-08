// Tradeloom state and actions. A retailer builds a cart per brand in case-pack multiples; an order can only be placed at
// or above the brand's minimum. Payment terms are net 60 from shipping (simulated). Brands confirm and ship orders.
import { createStore } from '../../assets/js/core/store.js';
import { seed, BRANDS, RETAILER, MY_BRAND, TERMS_DAYS } from './seed.js';

export { BRANDS, RETAILER, MY_BRAND, TERMS_DAYS };
export const money = (v) => `$${v.toFixed(2)}`;
export const money0 = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
export const brandOf = (id) => BRANDS.find((b) => b.id === id);
export const productOf = (pid) => { for (const b of BRANDS) { const p = b.products.find((x) => x.id === pid); if (p) return { ...p, brand: b.id }; } return null; };
export const isBrand = (ctx) => ctx.persona === 'Brand';
export const cartOf = (s, brandId) => s.cart[brandId] || {};
export const cartTotal = (s, brandId) => Object.entries(cartOf(s, brandId)).reduce((a, [pid, q]) => a + productOf(pid).price * q, 0);
export const orderTotal = (o) => o.lines.reduce((a, l) => a + productOf(l.pid).price * l.qty, 0);
export const dueDate = (o) => { if (!o.shipped) return null; const d = new Date(o.shipped); d.setDate(d.getDate() + TERMS_DAYS); return d.toISOString(); };
export const sellThrough = (l) => (l.sold === undefined ? null : l.sold / l.qty);
/** Lines worth reordering from delivered orders: 60% or more sold, topped back up to what was bought. */
export function reorderLines(o) {
  return o.lines.filter((l) => sellThrough(l) >= 0.6).map((l) => { const p = productOf(l.pid); return { pid: l.pid, qty: Math.ceil(l.sold / p.pack) * p.pack }; });
}

export const store = createStore({
  key: 'demo:tradeloom',
  seed,
  actions: {
    'cart:set': (s, { brand, pid, qty }) => {
      const c = { ...cartOf(s, brand) };
      if (qty > 0) c[pid] = qty; else delete c[pid];
      s.cart = { ...s.cart, [brand]: c };
      return { log: false, event: 'cart:set' };
    },
    'cart:fill': (s, { brand, lines }) => {
      s.cart = { ...s.cart, [brand]: Object.fromEntries(lines.map((l) => [l.pid, l.qty])) };
      return { log: `Reorder from ${brandOf(brand).name} started: ${lines.length} ${lines.length === 1 ? 'product' : 'products'}`, event: 'cart:fill' };
    },
    'order:place': (s, { brand }, api) => {
      const id = api.nextId('TL');
      const lines = Object.entries(cartOf(s, brand)).map(([pid, qty]) => ({ pid, qty }));
      const o = { id, brand, retailer: RETAILER.name, placed: new Date().toISOString(), lines, status: 'Placed' };
      s.orders.unshift(o);
      s.cart = { ...s.cart, [brand]: {} };
      return { log: `${id} placed with ${brandOf(brand).name}: ${money(orderTotal(o))}, net ${TERMS_DAYS}`, event: 'order:place' };
    },
    'order:status': (s, { id, status }) => {
      const o = s.orders.find((x) => x.id === id); o.status = status;
      if (status === 'Shipped') o.shipped = new Date().toISOString();
      return { log: `${id} ${status.toLowerCase()}`, event: `order:${status.toLowerCase()}` };
    },
  },
});
