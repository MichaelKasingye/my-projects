// Plumbline: one fictional general contractor's eight-storey office fit-out, Calder Street. A planned schedule per floor
// and element, site captures that measured actual completion, and the delays raised from them. Deterministic.
import { hoursAgo, day } from '../../assets/js/core/seed.js';

export const PROJECT = { name: 'Calder Street Offices', week: 31, contractor: 'Ibarra Kent Construction' };
export const FLOORS = [8, 7, 6, 5, 4, 3, 2, 1];
/** s: planned start and d: duration, in weeks from the floor's own start; floors start 1.25 weeks apart, bottom up. */
export const ELEMENTS = [
  { key: 'framing', name: 'Framing', trade: 'Northgate Framing', s: 0, d: 4, next: 'mep' },
  { key: 'mep', name: 'MEP rough-in', trade: 'Coldwater MEP', s: 1.8, d: 8, next: 'drywall' },
  { key: 'drywall', name: 'Drywall', trade: 'Ridley Interiors', s: 4.2, d: 8, next: 'ceiling' },
  { key: 'fire', name: 'Fire stopping', trade: 'Halden Fire Protection', s: 5.8, d: 8, next: 'ceiling' },
  { key: 'ceiling', name: 'Ceiling grid', trade: 'Apex Ceilings', s: 7.5, d: 5, next: 'flooring' },
  { key: 'flooring', name: 'Flooring', trade: 'Merrow Flooring', s: 9, d: 4, next: '' },
];
/** Weeks into its own programme each floor is today. Level 5 is at week 9. */
export const floorWeek = (f) => 9 + (5 - f) * 1.25;
export function planned(f, key, weeksAgo = 0) {
  const e = ELEMENTS.find((x) => x.key === key);
  return Math.round(Math.min(1, Math.max(0, (floorWeek(f) - weeksAgo - e.s) / e.d)) * 100);
}

const LAG = { '3:mep': 12, '4:fire': 7, '2:ceiling': 8, '6:mep': 5, '5:drywall': 5, '7:framing': 4 };
const lag = (f, key, i) => LAG[`${f}:${key}`] ?? ((f * 5 + i * 3) % 4);
function measure(f, weeksAgo) {
  const out = {};
  ELEMENTS.forEach((e, i) => { const p = planned(f, e.key, weeksAgo); out[e.key] = p === 0 ? 0 : p >= 100 && lag(f, e.key, i) < 3 ? 100 : Math.max(0, p - lag(f, e.key, i)); });
  // a trade cannot be further on than the one before it (Batch 3 review: ceiling grid ahead of fire stopping)
  ELEMENTS.forEach((e, i) => { if (i) out[e.key] = Math.min(out[e.key], out[ELEMENTS[i - 1].key]); });
  return out;
}

const WALKERS = ['Tomás Reyes', 'Priya Natarajan', 'Tomás Reyes', 'Ola Lindqvist'];
export function seed() {
  const captures = [];
  let n = 200;
  // An older capture and the latest processed capture for each floor; Level 5's latest processed one is two weeks old.
  for (const f of [...FLOORS].reverse()) {
    const recent = f === 5 ? 14 : 1 + ((f * 3) % 6);
    for (const daysAgo of [recent + 7, recent]) {
      captures.push({ id: `CAP-${++n}`, floor: f, at: day(-daysAgo, 7 + (f % 3)), weeksAgo: daysAgo / 7, photos: 900 + ((f * 131 + daysAgo * 17) % 600), walker: WALKERS[(f + daysAgo) % 4], coverage: 88 + ((f + daysAgo) % 11), status: 'Processed', measured: measure(f, daysAgo / 7) });
    }
  }
  // The new Level 5 walk, uploaded this morning and not yet processed. The drywall crew was moved to Level 3 rework.
  captures.push({ id: 'CAP-231', floor: 5, at: hoursAgo(2), weeksAgo: 0, photos: 1412, walker: 'Tomás Reyes', coverage: 96, status: 'Ready to process', measured: { framing: 100, mep: 84, drywall: 31, fire: 38, ceiling: 27, flooring: 0 } });
  return {
    captures: captures.sort((a, b) => new Date(b.at) - new Date(a.at)),
    delays: [
      { id: 'DL-14', floor: 3, element: 'mep', stage: 'Investigating', raisedAt: day(-5, 10), gap: 12, slip: 7, recovery: '', note: 'Duct riser clash with the structural steel at grid D; waiting on the engineer.' },
      { id: 'DL-13', floor: 4, element: 'fire', stage: 'Flagged', raisedAt: day(-3, 9), gap: 7, slip: 4, recovery: '', note: 'Halden short one fitter this week.' },
      { id: 'DL-12', floor: 2, element: 'ceiling', stage: 'Recovery planned', raisedAt: day(-12, 14), gap: 8, slip: 3, recovery: 'Second Apex crew on Level 2 nights for two weeks.', recoverBy: day(9, 17), note: 'Grid delivery came short.' },
      { id: 'DL-09', floor: 1, element: 'flooring', stage: 'Resolved', raisedAt: day(-26, 11), gap: 10, slip: 0, recovery: 'Moisture readings passed after the dehumidifiers ran over the weekend.', recoverBy: day(-15, 17), note: 'Slab moisture too high for adhesive.' },
    ],
    __seq: 15,
  };
}
