// Mvua Cover state and actions: the season clock, cumulative rainfall against each area's trigger, the payout percentage
// between trigger and exit, payout runs and their approval. Every payment is simulated.
import { createStore } from '../../assets/js/core/store.js';
import { seed, AREAS, SEASON_DAYS, WINDOW, SUM_INSURED, PREMIUM } from './seed.js';

export { AREAS, SEASON_DAYS, WINDOW, SUM_INSURED, PREMIUM };
export const area = (id) => AREAS.find((a) => a.id === id);
export const kes = (v) => `KES ${Math.round(v).toLocaleString('en-US')}`;
export const kesM = (v) => (v >= 1e6 ? `KES ${(v / 1e6).toFixed(1)} M` : kes(v));

/** Cumulative rainfall up to day d (inclusive of days 1..d), counted inside the window only. */
export const cum = (s, id, d = s.day) => s.rain[id].slice(0, Math.min(d, WINDOW)).reduce((a, x) => a + x, 0);
/** Cumulative series day by day up to the clock. */
export const series = (s, id) => { let t = 0; return s.rain[id].slice(0, s.day).map((x, i) => (i < WINDOW ? (t += x) : t)); };
/** Share of the sum insured paid for a cumulative total: 0 at the trigger, 100% at the exit, linear between. */
export const MIN_PAYOUT = 0.1; // payouts under 10% of the sum insured are not made: the cost of sending them outweighs them
export const payoutPct = (a, mm) => { const p = mm >= a.trigger ? 0 : mm <= a.exit ? 1 : (a.trigger - mm) / (a.trigger - a.exit); return p < MIN_PAYOUT ? 0 : p; };
/** Where the area stands: trigger pace is the trigger spread evenly over the window. */
export function standing(s, a) {
  const st = s.areaStatus[a.id];
  if (st) return st;
  const mm = cum(s, a.id);
  const pace = a.trigger * (Math.min(s.day, WINDOW) / WINDOW);
  return mm < pace ? 'Below trigger pace' : mm < pace * 1.15 ? 'Close to trigger' : 'On track';
}
export const TONE = { 'On track': 'ok', 'Close to trigger': 'warn', 'Below trigger pace': 'danger', Triggered: 'danger', 'No payout': 'ok' };

export const store = createStore({
  key: 'demo:mvua-cover',
  seed,
  actions: {
    'season:advance': (s, { days = 10 }, api) => {
      const from = s.day;
      s.day = Math.min(SEASON_DAYS, s.day + days);
      const out = [];
      if (from < WINDOW && s.day >= WINDOW) {
        AREAS.forEach((a) => {
          const mm = cum(s, a.id, WINDOW);
          const pct = payoutPct(a, mm);
          if (pct > 0) {
            s.areaStatus[a.id] = 'Triggered';
            const id = api.nextId('PR').replace('PR-', 'PR-0');
            s.runs.unshift({ id, area: a.id, season: 'Short rains, this season', farmers: a.farmers, pct, mm, amount: a.farmers * SUM_INSURED * pct, status: 'Pending approval', calculated: new Date().toISOString() });
            s.farmers.filter((f) => f.area === a.id).forEach((f) => { f.payout = Math.round(SUM_INSURED * pct); f.payoutStatus = 'Calculated'; });
            s.alerts.unshift({ id: `AL-${a.id}`, channel: a.id, text: `${a.name}: ${mm.toFixed(0)} mm by day ${WINDOW}, under the ${a.trigger} mm trigger. Payout ${Math.round(pct * 100)}% calculated.`, at: new Date().toISOString(), acknowledged: false });
            api.log(`${a.name} triggered at ${mm.toFixed(0)} mm: payout run ${id} for ${a.farmers.toLocaleString('en-US')} farmers calculated`);
            out.push(a.id);
          } else s.areaStatus[a.id] = 'No payout';
        });
      }
      return { log: `Season clock moved to day ${s.day}`, event: out.length ? 'area:triggered' : 'season:advance' };
    },
    'run:approve': (s, { id }) => {
      const r = s.runs.find((x) => x.id === id);
      r.status = 'Paid'; r.paidAt = new Date().toISOString();
      s.farmers.filter((f) => f.area === r.area && f.payoutStatus === 'Calculated').forEach((f) => { f.payoutStatus = 'Paid'; });
      return { log: `Payout run ${id} approved: ${kesM(r.amount)} to ${r.farmers.toLocaleString('en-US')} farmers in ${area(r.area).name} (simulated)`, event: 'run:approve' };
    },
  },
});
