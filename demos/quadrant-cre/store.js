// Quadrant CRE state and actions: comp sets (create, add, remove, make active), verifying broker-reported comps, and the
// averages a set is judged by: size-weighted rent, concessions and net effective rent.
import { createStore } from '../../assets/js/core/store.js';
import { seed, SUBMARKETS, BANDS } from './seed.js';

export { SUBMARKETS, BANDS };
export const psf = (v) => `$${v.toFixed(2)}`;
export const sfm = (v) => `${Math.round(v).toLocaleString('en-US')} sf`;
export const isAnalyst = (ctx) => ctx.persona === 'Analyst';
export const marketOf = (name) => SUBMARKETS.find((m) => m.name === name);

/** Net effective rent per sf per year: rent over the term, less free months and the improvement allowance, spread over the term. */
export const ner = (c) => (c.rent * (c.term / 12) - c.rent * (c.free / 12) - c.ti) / (c.term / 12);

export function averages(comps) {
  const sf = comps.reduce((a, c) => a + c.sf, 0) || 1;
  const w = (f) => comps.reduce((a, c) => a + f(c) * c.sf, 0) / sf;
  return { n: comps.length, sf, rent: w((c) => c.rent), ner: w(ner), term: w((c) => c.term), free: w((c) => c.free), ti: w((c) => c.ti) };
}
export const setOf = (s, id) => s.sets.find((x) => x.id === id);
export const compsOf = (s, set) => set.comps.map((id) => s.comps.find((c) => c.id === id)).filter(Boolean);

export const store = createStore({
  key: 'demo:quadrant-cre',
  seed,
  actions: {
    'set:create': (s, { name, client, first }, api) => {
      const id = api.nextId('SET');
      s.sets.unshift({ id, name, client, created: new Date().toISOString(), comps: first ? [first] : [] });
      s.active = id;
      return { log: `Comp set "${name}" created${first ? ` with ${first}` : ''}`, event: 'set:add' };
    },
    'set:add': (s, { id }) => {
      const set = setOf(s, s.active);
      if (!set.comps.includes(id)) set.comps.push(id);
      return { log: `${id} added to "${set.name}" (${set.comps.length} comps)`, event: set.comps.length >= 3 ? 'set:three' : 'set:add' };
    },
    'set:remove': (s, { set, id }) => { const x = setOf(s, set); x.comps = x.comps.filter((c) => c !== id); return { log: `${id} removed from "${x.name}"`, event: 'set:remove' }; },
    'set:activate': (s, { id }) => { s.active = id; return { log: false, event: 'set:activate' }; },
    'comp:verify': (s, { id }) => { const c = s.comps.find((x) => x.id === id); Object.assign(c, { status: 'Verified', source: 'Analyst verified with the landlord' }); return { log: `${id} verified`, event: 'comp:verify' }; },
  },
});
