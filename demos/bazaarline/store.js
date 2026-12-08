// Bazaarline state and pricing maths. Margin = (price − cost − fee × price) ÷ price. A repricing rule matches the lowest
// rival offer or beats it by an amount, but never goes under the floor price that keeps the chosen margin. Winning the
// buy box sells `units` a day; a lost listing sells a fifth of that, which is why days of cover change with the price.
import { createStore } from '../../assets/js/core/store.js';
import { seed, SELLER, HEALTH, ATTRS } from './seed.js';

export { SELLER, HEALTH, ATTRS };
export const money = (v) => `$${v.toFixed(2)}`;
export const pct = (v, d = 0) => `${(v * 100).toFixed(d)}%`;
export const listingOf = (s, id) => s.listings.find((l) => l.id === id);
export const lowest = (l) => Math.min(...l.offers.map((o) => o.price));
export const margin = (l, price = l.price) => (price - l.cost - SELLER.fee * price) / price;
export const floorPrice = (l, floor) => Math.ceil((l.cost / (1 - SELLER.fee - floor)) * 100) / 100;
export const wins = (l, price = l.price) => l.stock > 0 && price <= lowest(l) + 1e-9;
export const dailyUnits = (l) => (wins(l) ? l.units : Math.round(l.units * 0.2));
export const cover = (l) => l.stock / Math.max(0.1, dailyUnits(l));
export const SAFETY = 7;
export const needsReorder = (l) => cover(l) < l.lead + SAFETY && !l.inbound;
/** Days the shelf is empty before ordered stock lands (0 when it lands in time). */
export const gapDays = (l) => (l.inbound ? Math.max(0, Math.ceil(l.eta - cover(l))) : 0);
/** Suggested order: enough for the lead time plus 30 days of sales, less stock and stock on the way. */
export const suggestQty = (l) => Math.max(0, Math.ceil((dailyUnits(l) * (l.lead + 30) - l.stock - l.inbound) / 10) * 10);

/** Price a rule would set: beat or match the lowest rival offer, held at the floor. */
export function rulePrice(l, rule) {
  const target = rule.type === 'Match lowest' ? lowest(l) : lowest(l) - rule.amount;
  const floor = floorPrice(l, rule.floor / 100);
  return { price: Math.round(Math.max(target, floor) * 100) / 100, floor, held: target < floor };
}
export function share(s) {
  const all = s.listings.reduce((a, l) => a + l.sessions, 0);
  return s.listings.filter((l) => wins(l)).reduce((a, l) => a + l.sessions, 0) / all;
}
export const weekSales = (s) => s.listings.reduce((a, l) => a + dailyUnits(l) * 7 * l.price, 0);
export function weightedMargin(s) {
  const rev = s.listings.reduce((a, l) => a + dailyUnits(l) * l.price, 0);
  return s.listings.reduce((a, l) => a + dailyUnits(l) * l.price * margin(l), 0) / rev;
}

export const store = createStore({
  key: 'demo:bazaarline',
  seed,
  actions: {
    'price:rule': (s, { id, type, amount, floor }) => {
      const l = listingOf(s, id); const before = wins(l); const was = l.price;
      const r = rulePrice(l, { type, amount, floor });
      Object.assign(l, { price: r.price, rule: { type, amount, floor } });
      const now = wins(l);
      return { log: `${l.name}: ${type === 'Match lowest' ? 'match lowest' : `beat lowest by ${money(amount)}`}, floor ${floor}% → ${money(was)} to ${money(r.price)}${now && !before ? ', buy box won' : !now ? ', buy box not won' : ''}`, event: now && !before ? 'buybox:won' : 'price:rule' };
    },
    'listing:attrs': (s, { id, values }) => {
      const l = listingOf(s, id); const keys = Object.keys(values);
      l.attrs = { ...(l.attrs || {}), ...values };
      l.missing = l.missing.filter((m) => !keys.includes(m));
      l.quality = Math.min(100, l.quality + keys.length * 6);
      return { log: `${l.name}: added ${keys.join(', ').toLowerCase()}; quality ${l.quality}`, event: 'listing:attrs' };
    },
    'restock:plan': (s, { id, qty }) => {
      const l = listingOf(s, id); l.inbound += qty; l.eta = l.lead;
      return { log: `${l.name}: ${qty} units ordered, arriving in ${l.lead} days`, event: 'restock:plan' };
    },
  },
});
