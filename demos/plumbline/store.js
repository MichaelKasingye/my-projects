// Plumbline state and actions: processing a site capture into measured completion, raising a delay from a floor and
// element that is behind, and moving delays through investigation, recovery and resolution.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PROJECT, FLOORS, ELEMENTS, planned } from './seed.js';

export { PROJECT, FLOORS, ELEMENTS, planned };
export const STAGES = ['Flagged', 'Investigating', 'Recovery planned', 'Resolved'];
export const elementOf = (key) => ELEMENTS.find((e) => e.key === key);
export const TRADES = [...new Set(ELEMENTS.map((e) => e.trade))];

/** Status of one floor and element from planned and measured completion, in percentage points. */
export function statusOf(p, a) {
  if (a >= 100) return 'Done';
  if (p === 0 && a === 0) return 'Not started';
  const v = a - p;
  return v >= -3 ? 'On track' : v >= -10 ? 'Slight lag' : 'Behind';
}
export const latest = (s, f) => s.captures.filter((c) => c.floor === f && c.status === 'Processed').sort((a, b) => new Date(b.at) - new Date(a.at))[0];
export const pending = (s, f) => s.captures.find((c) => c.floor === f && c.status === 'Ready to process');
/** Planned is read at the date of the capture the actual comes from, so an old capture is not judged against today. */
export function cell(s, f, key) {
  const cap = latest(s, f);
  const p = planned(f, key, cap.weeksAgo);
  const a = cap.measured[key];
  return { floor: f, key, planned: p, actual: a, gap: p - a, status: statusOf(p, a), cap };
}
/** Days of slip if the trade keeps to its planned rate from here: the gap divided by the planned weekly progress. */
export const slipDays = (f, key, gap) => Math.round((gap * elementOf(key).d * 7) / 100);
export const openDelay = (s, f, key) => s.delays.find((d) => d.floor === f && d.element === key && d.stage !== 'Resolved');
export const delayTitle = (d) => `Level ${d.floor} ${elementOf(d.element).name}`;

export const store = createStore({
  key: 'demo:plumbline',
  seed,
  actions: {
    'capture:process': (s, { id }) => {
      const c = s.captures.find((x) => x.id === id);
      c.status = 'Processed';
      c.processedAt = new Date().toISOString();
      const worst = ELEMENTS.map((e) => cell(s, c.floor, e.key)).sort((a, b) => b.gap - a.gap)[0];
      return { log: `${id} processed: Level ${c.floor}, ${elementOf(worst.key).name.toLowerCase()} ${worst.actual}% against ${worst.planned}% planned`, event: 'capture:process' };
    },
    'delay:raise': (s, { floor, element, note }, api) => {
      const c = cell(s, floor, element);
      const id = api.nextId('DL');
      s.delays.unshift({ id, floor, element, stage: 'Flagged', raisedAt: new Date().toISOString(), gap: c.gap, slip: slipDays(floor, element, c.gap), recovery: '', note: note || '' });
      return { log: `${id} raised: Level ${floor} ${elementOf(element).name}, ${c.gap} points behind plan`, event: 'delay:raise' };
    },
    'delay:move': (s, { id, to, recovery, recoverBy }) => {
      const d = s.delays.find((x) => x.id === id);
      const from = d.stage;
      d.stage = to;
      if (recovery) Object.assign(d, { recovery, recoverBy });
      if (to === 'Resolved') d.resolvedAt = new Date().toISOString();
      return { log: `${id} ${delayTitle(d)} moved from ${from} to ${to}${recovery ? `: ${recovery}` : ''}`, event: to === 'Recovery planned' ? 'delay:recovery' : `delay:${to.toLowerCase()}` };
    },
  },
});
