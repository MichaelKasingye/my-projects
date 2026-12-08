// Till & Tally state and actions: the basket (each line sold from this store or ordered from another), discounts within
// the persona's limit, simulated card or cash payment, stock that falls where the item comes from, and transfers.
import { createStore } from '../../assets/js/core/store.js';
import { seed, STORES, HERE, PRODUCTS, skuOf } from './seed.js';

export { STORES, HERE, PRODUCTS, skuOf };
export const TRANSFER_STAGES = ['Requested', 'Picked', 'In transit', 'Received'];
export const money = (v) => `$${v.toFixed(2)}`;
export const storeName = (id) => STORES.find((s) => s.id === id).name;
export const productOfSku = (sku) => PRODUCTS.find((p) => sku === p.id || sku.startsWith(`${p.id}-`));
export const sizeOf = (sku) => (sku.includes('-') ? sku.split('-')[1] : '');
export const skuLabel = (sku) => `${productOfSku(sku).name}${sizeOf(sku) ? ` ${sizeOf(sku)}` : ''}`;
export const isManager = (ctx) => ctx.persona === 'Store manager';
export const discountLimit = (ctx) => (isManager(ctx) ? 30 : 10);
export const stockRow = (s, sku) => s.stock.find((r) => r.id === sku);
export const onHand = (s, sku, store = HERE) => (stockRow(s, sku) ? stockRow(s, sku)[store] : Infinity);
export const subtotal = (lines) => lines.reduce((a, l) => a + l.qty * l.price, 0);
export const totalOf = (lines, discount) => Math.round(subtotal(lines) * (1 - discount / 100) * 100) / 100;
export const saleTotal = (x) => totalOf(x.lines, x.discount);
/** Units of a SKU already in the basket from a given store. */
export const inBasket = (s, sku, from) => s.basket.filter((l) => l.sku === sku && l.from === from).reduce((a, l) => a + l.qty, 0);

export const store = createStore({
  key: 'demo:till-and-tally',
  seed,
  actions: {
    'basket:add': (s, { sku, from }) => {
      const line = s.basket.find((l) => l.sku === sku && l.from === from);
      if (line) line.qty += 1; else s.basket.push({ sku, from, qty: 1, price: productOfSku(sku).price });
      return { log: false, event: from === HERE ? 'basket:add' : 'basket:remote' };
    },
    'basket:qty': (s, { i, qty }) => { if (qty <= 0) s.basket.splice(i, 1); else s.basket[i].qty = qty; return { log: false, event: 'basket:qty' }; },
    'basket:discount': (s, { pct }) => { s.discount = pct; return { log: false, event: 'basket:discount' }; },
    'basket:clear': (s) => { s.basket = []; s.discount = 0; return { log: false, event: 'basket:clear' }; },
    'sale:complete': (s, { method, tendered }, api) => {
      const id = api.nextId('R');
      const lines = s.basket.map((l) => ({ ...l }));
      const total = totalOf(lines, s.discount);
      const transfers = [];
      lines.forEach((l) => {
        if (!stockRow(s, l.sku)) return;
        stockRow(s, l.sku)[l.from] -= l.qty;
        if (l.from !== HERE) {
          const tid = api.nextId('T');
          s.transfers.unshift({ id: tid, sku: l.sku, qty: l.qty, from: l.from, to: HERE, reason: `Customer order ${id}`, stage: 'Requested', at: new Date().toISOString(), sale: id });
          transfers.push(tid);
        }
      });
      s.sales.push({ id, at: new Date().toISOString(), lines, discount: s.discount, method, tendered: tendered || null, store: HERE, transfers });
      s.basket = []; s.discount = 0;
      return { log: `${id}: ${method.toLowerCase()} ${money(total)}${transfers.length ? `; ${transfers.join(', ')} requested from ${[...new Set(lines.filter((l) => l.from !== HERE).map((l) => storeName(l.from)))].join(', ')}` : ''}`, event: transfers.length ? 'sale:transfer' : 'sale:complete' };
    },
    'transfer:create': (s, { sku, qty, from, to }, api) => {
      const id = api.nextId('T');
      s.transfers.unshift({ id, sku, qty, from, to, reason: 'Restock', stage: 'Requested', at: new Date().toISOString() });
      return { log: `${id}: ${qty} × ${skuLabel(sku)} from ${storeName(from)} to ${storeName(to)}`, event: 'transfer:create' };
    },
    'transfer:move': (s, { id, to }) => {
      const t = s.transfers.find((x) => x.id === id); const was = t.stage; t.stage = to;
      // a restock moves stock when it is picked (out of the sender) and received (into the receiver);
      // a customer order left the sender's stock at the sale and goes to the customer on arrival
      if (!t.sale && to === 'Picked' && was === 'Requested') stockRow(s, t.sku)[t.from] -= t.qty;
      if (!t.sale && to === 'Received') stockRow(s, t.sku)[t.to] += t.qty;
      return { log: `${id} ${skuLabel(t.sku)}: ${was} → ${to}`, event: 'transfer:move' };
    },
  },
});
