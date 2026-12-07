// Panelwise state and actions: run the (scripted) photo assessment, set repair or replace per panel, price the estimate,
// approve it or send the car for inspection. Estimates above 60% of the vehicle's value go to total-loss review instead.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PANELS, RATES, DEDUCTIBLE, DETECTIONS, ANGLES } from './seed.js';

export { PANELS, RATES, DEDUCTIBLE, DETECTIONS, ANGLES };
export const TOTAL_LOSS = 0.6;
export const claimOf = (s, id) => s.claims.find((c) => c.id === id);
export const detections = (id) => DETECTIONS[id] || [];
export const actionFor = (c, d) => c.decisions[d.panel] || d.suggest;

/** One estimate line. Repairs scale labour with severity; replacements buy the part. */
export function line(d, action) {
  const p = PANELS[d.panel];
  const labourH = action === 'Replace' ? p.replaceH : Math.round(p.repairH * (0.6 + 0.4 * d.severity) * 10) / 10;
  const parts = action === 'Replace' ? p.part : 0;
  const labour = Math.round(labourH * RATES.labour);
  const paint = Math.round(p.paintH * (RATES.paint + RATES.materials));
  return { panel: d.panel, label: p.label, damage: d.damage, action, labourH, parts, labour, paint, total: parts + labour + paint };
}

export function estimate(c) {
  const lines = detections(c.id).map((d) => line(d, actionFor(c, d)));
  const sum = (k) => lines.reduce((a, l) => a + l[k], 0);
  const gross = sum('total');
  return { lines, parts: sum('parts'), labour: sum('labour'), paint: sum('paint'), gross, payable: Math.max(0, gross - DEDUCTIBLE), ratio: gross / c.vehicle.value };
}

export const store = createStore({
  key: 'demo:panelwise',
  seed,
  actions: {
    'claim:open': (_s, { id }) => ({ log: false, event: `claim:open:${id}` }),
    'assess:run': (s, { id }) => {
      const c = claimOf(s, id);
      c.status = 'Assessed';
      c.assessedAt = new Date().toISOString();
      c.assessedAt = new Date().toISOString();
      return { log: `Assessed ${id}: ${detections(id).length} damaged panels found (simulated)`, event: 'assess:run' };
    },
    'estimate:action': (s, { id, panel, action }) => {
      const c = claimOf(s, id);
      const d = detections(id).find((x) => x.panel === panel);
      if (action === d.suggest) delete c.decisions[panel]; else c.decisions[panel] = action;
      if (c.status === 'Assessed') c.status = 'Estimate draft';
      return { log: `${id}: ${PANELS[panel].label} set to ${action}`, event: 'estimate:action' };
    },
    'estimate:approve': (s, { id }) => {
      const c = claimOf(s, id);
      const e = estimate(c);
      c.status = 'Approved';
      c.total = e.gross;
      c.approvedAt = new Date().toISOString();
      // photo to estimate: from the assessment run (photos are in by then) to approval, plus the 4-minute photo upload
      c.minutes = 4 + Math.max(1, Math.round((Date.now() - new Date(c.assessedAt || c.reported).getTime()) / 60000));
      c.changed = Object.keys(c.decisions).length > 0;
      return { log: `Approved ${id}: $${e.gross.toLocaleString('en-US')} gross, $${e.payable.toLocaleString('en-US')} payable (simulated)`, event: 'estimate:approve' };
    },
    'estimate:inspect': (s, { id, reason }) => {
      const c = claimOf(s, id);
      c.status = reason === 'total' ? 'Total loss review' : 'Inspection';
      c.total = estimate(c).gross;
      return { log: `${id} sent for ${reason === 'total' ? 'total-loss review' : 'physical inspection'}`, event: 'estimate:inspect' };
    },
  },
});
