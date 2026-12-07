// Porchlight state and actions: search filters, saving homes, booking and cancelling viewings, and estimates for any
// address. The estimate is built from the five most similar recent sales, each adjusted to the subject home.
import { createStore } from '../../assets/js/core/store.js';
import { seed, AREA, MILE, STREETS, PARK, SCHOOL, LISTINGS, SALES, AGENT } from './seed.js';

export { AREA, MILE, STREETS, PARK, SCHOOL, LISTINGS, SALES, AGENT };
export const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
export const usdK = (v) => `$${Math.round(v / 1000)}k`;
export const listingOf = (id) => LISTINGS.find((l) => l.id === id);
export const savedOf = (s, id) => s.saved.find((x) => x.id === id);
export const miles = (d) => `${(d / MILE).toFixed(2)} mi`;

/** Adjustments per difference, in dollars: per square foot, bedroom, bathroom; plus market growth per month since sale. */
export const ADJ = { sqft: 160, bed: 7500, bath: 5000, monthly: 0.004 };

/** Value estimate from comparables: similarity score, the five closest, adjusted sale prices, weighted average and range. */
export function estimate(h) {
  const scored = SALES.map((c) => {
    const dist = Math.hypot(c.x - h.x, c.y - h.y);
    const score = (dist / MILE) * 4 + Math.abs(c.sqft - h.sqft) / 400 + Math.abs(c.beds - h.beds) * 0.5 + c.monthsAgo * 0.08 + (c.type === h.type ? 0 : 1.2);
    const time = Math.round((c.price * ADJ.monthly * c.monthsAgo) / 100) * 100;
    const size = (h.sqft - c.sqft) * ADJ.sqft;
    const rooms = (h.beds - c.beds) * ADJ.bed + (h.baths - c.baths) * ADJ.bath;
    return { ...c, dist, score, time, size, rooms, adjusted: c.price + time + size + rooms };
  }).sort((a, b) => a.score - b.score).slice(0, 5);
  const w = scored.map((c) => 1 / (0.25 + c.score));
  const sw = w.reduce((a, b) => a + b, 0);
  const value = Math.round(scored.reduce((a, c, i) => a + c.adjusted * w[i], 0) / sw / 1000) * 1000;
  const sd = Math.sqrt(scored.reduce((a, c, i) => a + w[i] * (c.adjusted - value) ** 2, 0) / sw);
  const spread = Math.max(0.03, sd / value);
  return { value, low: Math.round((value * (1 - spread)) / 1000) * 1000, high: Math.round((value * (1 + spread)) / 1000) * 1000, comps: scored.map((c, i) => ({ ...c, weight: w[i] / sw })), confidence: spread <= 0.045 ? 'High' : spread <= 0.08 ? 'Medium' : 'Low' };
}
const cache = new Map();
export const estimateFor = (l) => { if (!cache.has(l.id)) cache.set(l.id, estimate(l)); return cache.get(l.id); };

export const filtered = (s) => LISTINGS.filter((l) => (!s.filters.max || l.price <= Number(s.filters.max)) && (!s.filters.beds || l.beds >= Number(s.filters.beds)) && (!s.filters.type || l.type === s.filters.type));

export const store = createStore({
  key: 'demo:porchlight',
  seed,
  actions: {
    'listing:select': () => ({ log: false, event: 'listing:select' }),
    'filters:set': (s, f) => { s.filters = { ...s.filters, ...f }; return { log: false, event: 'filters:set' }; },
    'home:save': (s, { id }) => {
      const l = listingOf(id);
      if (!savedOf(s, id)) s.saved.unshift({ id, savedAt: new Date().toISOString(), savedPrice: l.price, viewing: null, note: '' });
      return { log: `Saved ${l.address}`, event: 'home:save' };
    },
    'home:unsave': (s, { id }) => { s.saved = s.saved.filter((x) => x.id !== id); return { log: `Removed ${listingOf(id).address} from saved homes`, event: 'home:unsave' }; },
    'viewing:book': (s, { id, date, time, note }) => {
      const l = listingOf(id);
      if (!savedOf(s, id)) s.saved.unshift({ id, savedAt: new Date().toISOString(), savedPrice: l.price, viewing: null, note: '' });
      savedOf(s, id).viewing = { date, time, note, requestedAt: new Date().toISOString() };
      return { log: `Viewing requested at ${l.address}, ${date} ${time}, with ${AGENT.name}`, event: 'viewing:book' };
    },
    'viewing:cancel': (s, { id }) => { savedOf(s, id).viewing = null; return { log: `Viewing at ${listingOf(id).address} cancelled`, event: 'viewing:cancel' }; },
  },
});
