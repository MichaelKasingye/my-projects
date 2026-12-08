// Pantrywise state, costing and actions. Plate cost is the sum of recipe quantities at each ingredient's latest price;
// food cost is plate cost over menu price against a 28% target. The suggested order (simulated) brings each item to
// par plus 20% for the weekend, less stock already on order, rounded up to the supplier's pack size.
import { createStore } from '../../assets/js/core/store.js';
import { seed, VENUE, TARGET, SUPPLIERS } from './seed.js';

export { VENUE, TARGET, SUPPLIERS };
export const SEND_LIMIT = 400;
export const isManager = (ctx) => ctx.persona === 'Manager';
export const itemOf = (s, id) => s.items.find((x) => x.id === id);
export const priceNow = (it) => it.history[it.history.length - 1].price;
export const priceBefore = (it) => (it.history.length > 1 ? it.history[it.history.length - 2].price : priceNow(it));
export const plateCost = (s, r, at = priceNow) => r.lines.reduce((a, l) => a + l.qty * at(itemOf(s, l.item)), 0);
export const foodCostPct = (s, r, at) => (plateCost(s, r, at) / r.price) * 100;
export const margin = (s, r, at) => 100 - foodCostPct(s, r, at);
export const money = (v) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const qtyText = (q, unit) => `${Number(q.toFixed(2))}${unit === 'each' ? '' : ` ${unit}`}`;
export const poTotal = (s, po) => po.lines.reduce((a, l) => a + l.qty * (l.price ?? priceNow(itemOf(s, l.item))), 0);
export const onOrder = (s, id) => s.pos.filter((p) => p.status === 'Draft' || p.status === 'Sent').reduce((a, p) => a + p.lines.filter((l) => l.item === id).reduce((b, l) => b + l.qty, 0), 0);
export function suggestion(s, it) {
  const need = it.par * 1.2 - it.onHand - onOrder(s, it.id);
  return need > 0 ? Math.ceil(need / it.pack - 1e-9) * it.pack : 0;
}
export const belowPar = (s) => s.items.filter((it) => it.onHand < it.par);

export const store = createStore({
  key: 'demo:pantrywise',
  seed,
  actions: {
    'price:set': (s, { id, price }) => {
      const it = itemOf(s, id); const was = priceNow(it);
      it.history.push({ at: new Date().toISOString(), price });
      return { log: `${it.name}: ${money(was)} → ${money(price)} per ${it.unit}`, event: 'price:set' };
    },
    'recipe:price': (s, { id, price }) => { const r = s.recipes.find((x) => x.id === id); const was = r.price; r.price = price; return { log: `${r.name}: menu price ${money(was)} → ${money(price)}`, event: 'recipe:price' }; },
    'recipe:open': () => ({ log: false, event: 'recipe:open' }),
    'stock:count': (s, { id, qty }) => { const it = itemOf(s, id); const was = it.onHand; it.onHand = qty; return { log: `Counted ${it.name}: ${qtyText(qty, it.unit)} (was ${qtyText(was, it.unit)})`, event: 'stock:count' }; },
    'stock:waste': (s, { id, qty, reason }) => { const it = itemOf(s, id); it.onHand = Math.max(0, Math.round((it.onHand - qty) * 100) / 100); s.waste.push({ item: id, qty, reason, at: new Date().toISOString() }); return { log: `Waste: ${qtyText(qty, it.unit)} ${it.name.toLowerCase()} (${reason.toLowerCase()})`, event: 'stock:waste' }; },
    'stock:par': (s, { id, par }) => { const it = itemOf(s, id); it.par = par; return { log: `${it.name} par set to ${qtyText(par, it.unit)}`, event: 'stock:par' }; },
    'po:raise': (s, _p, api) => {
      const bySupplier = {};
      s.items.forEach((it) => { const q = suggestion(s, it); if (q > 0) (bySupplier[it.supplier] ||= []).push({ item: it.id, qty: q, price: priceNow(it) }); });
      const ids = Object.entries(bySupplier).map(([supplier, lines]) => { const id = api.nextId('PO'); s.pos.unshift({ id, supplier, lines, status: 'Draft', at: new Date().toISOString() }); return id; });
      return { log: `Raised ${ids.length} draft order${ids.length === 1 ? '' : 's'} from suggestions: ${ids.join(', ')}`, event: 'po:raise' };
    },
    'po:status': (s, { id, status }) => {
      const po = s.pos.find((x) => x.id === id); po.status = status;
      if (status === 'Received') po.lines.forEach((l) => { const it = itemOf(s, l.item); it.onHand = Math.round((it.onHand + l.qty) * 100) / 100; });
      return { log: `${id} (${po.supplier}) ${status.toLowerCase()}${status === 'Received' ? '; stock updated' : ''}`, event: `po:${status.toLowerCase()}` };
    },
  },
});
