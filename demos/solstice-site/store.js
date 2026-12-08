// Solstice Site state and actions: moving and editing blocks, running the sun analysis, saving the working massing as an
// option, loading an option back, and shortlisting or rejecting options.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PROJECT } from './seed.js';
import { sunHours, sig, DATES, metrics } from './analysis.js';

export { PROJECT };
export const working = (s) => s.massings[0];
export const m2 = (v) => `${Math.round(v).toLocaleString('en-GB')} m²`;
export const hrs = (v) => `${v.toFixed(1)} h`;
export const pct = (v) => `${Math.round(v)}%`;
export const nextLetter = (s) => 'ABCDEFGHJK'.split('').find((l) => !s.options.some((o) => o.name === `Option ${l}`)) || 'X';
const clone = (blocks) => blocks.map((b) => ({ ...b }));

export const store = createStore({
  key: 'demo:solstice-site',
  seed,
  actions: {
    'massing:move': (s, { id, x, y }) => {
      const b = working(s).steps.find((k) => k.id === id);
      Object.assign(b, { x, y });
      return { log: `Moved ${b.name} to ${x}, ${y} m`, event: 'massing:move' };
    },
    'sun:run': (s, { date }) => {
      const d = DATES.find((x) => x.key === date);
      const blocks = working(s).steps;
      const r = sunHours(blocks, d.decl);
      s.lastRun = { date, sig: sig(blocks), avg: r.avg, share: r.share, at: new Date().toISOString() };
      return { log: `Sun analysis for ${d.label}: ${hrs(r.avg)} average on the open space, ${pct(r.share)} with 2 hours or more`, event: 'sun:run' };
    },
    'option:save': (s, { name, title, note }) => {
      const blocks = clone(working(s).steps);
      const stem = `OPT-${name.replace(/^Option\s*/i, '').toUpperCase().replace(/[^A-Z0-9]/g, '') || s.options.length + 1}`;
      // names that differ only in punctuation ("C2", "C-2") would share an id: suffix until unique (Batch 3 review)
      let id = stem; for (let k = 2; s.options.some((o) => o.id === id); k += 1) id = `${stem}-${k}`;
      s.options.unshift({ id, name, title, blocks, status: 'Draft', savedAt: new Date().toISOString(), by: 'Hanne Sørensen', note });
      const m = metrics(blocks);
      return { log: `Saved ${name}: ${m2(m.gfa)}, ${hrs(m.sunAvg)} sun on 21 March`, event: 'option:save' };
    },
    'option:load': (s, { id }) => {
      const o = s.options.find((x) => x.id === id);
      working(s).steps = clone(o.blocks);
      return { log: `Loaded ${o.name} into the working massing`, event: 'option:load' };
    },
    'option:status': (s, { id, status }) => {
      const o = s.options.find((x) => x.id === id);
      o.status = status;
      return { log: `${o.name} marked ${status.toLowerCase()}`, event: `option:${status.toLowerCase()}` };
    },
  },
});
