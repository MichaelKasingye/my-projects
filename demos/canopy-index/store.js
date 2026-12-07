// Canopy Index state and actions: plot health from the index against the crop curve, scouting tasks, findings that adjust
// the plot's yield, and the region forecast built from every plot.
import { createStore } from '../../assets/js/core/store.js';
import { seed, CROPS, REGIONS, READINGS, OFFICERS, FINDINGS } from './seed.js';

export { CROPS, REGIONS, READINGS, OFFICERS, FINDINGS };
export const DAYS = Array.from({ length: READINGS }, (_, k) => 10 + k * 5);
export const plotOf = (s, id) => s.plots.find((p) => p.id === id);
export const region = (id) => REGIONS.find((g) => g.id === id);
export const expected = (p) => DAYS.map((d) => Math.round(CROPS[p.crop].curve(d) * 100) / 100);
export const latest = (p) => p.readings[READINGS - 1];
export const deviation = (p) => Math.round((latest(p) - expected(p)[READINGS - 1]) * 100) / 100;
export const health = (p) => { const d = deviation(p); return d < -0.08 ? 'Stressed' : d < -0.04 ? 'Watch' : 'Healthy'; };
/** Change over the last two readings (10 days). */
export const change10 = (p) => Math.round((p.readings[READINGS - 1] - p.readings[READINGS - 3]) * 100) / 100;

/** Scripted stress explanation (simulated detection). */
export function explain(p) {
  const d = deviation(p); const c = change10(p);
  const curve = Math.round((expected(p)[READINGS - 1] - expected(p)[READINGS - 3]) * 100) / 100;
  if (health(p) === 'Healthy') return `Index ${latest(p).toFixed(2)} is on the ${p.crop.toLowerCase()} curve. No action needed.`;
  return `Index ${c < 0 ? 'fell' : 'rose'} ${Math.abs(c).toFixed(2)} in 10 days while the crop curve ${curve >= 0 ? 'rose' : 'fell'} ${Math.abs(curve).toFixed(2)}. It is ${Math.abs(d).toFixed(2)} below the curve. A sudden drop on one plot points to pests or disease rather than weather; neighbouring plots are on the curve.`;
}

/** Yield per plot (t/ha): crop base x canopy factor x finding factor. */
export function plotYield(p) {
  const canopy = Math.max(0.6, Math.min(1.08, 1 + 1.6 * deviation(p)));
  const f = p.finding ? FINDINGS[p.finding.name][p.finding.severity] : 1;
  // a finding cuts yield on the affected share of the plot only
  return CROPS[p.crop].yield * canopy * (p.finding ? 1 - (1 - f) * (p.finding.affected / 100) : 1);
}
export function regionForecast(s, id) {
  const ps = s.plots.filter((p) => p.region === id);
  const t = ps.reduce((a, p) => a + p.ha * plotYield(p), 0);
  const scouted = ps.filter((p) => p.finding).length;
  const stressed = ps.filter((p) => health(p) !== 'Healthy' && !p.finding).length;
  return { tonnes: t, band: 0.06 + 0.02 * stressed - 0.005 * scouted, plots: ps.length, ha: ps.reduce((a, p) => a + p.ha, 0) };
}

export const store = createStore({
  key: 'demo:canopy-index',
  seed: () => {
    const s = seed();
    // last week's run, before this week's readings showed the stress
    REGIONS.forEach((g) => { s.lastWeek[g.id] = regionForecast(s, g.id).tonnes * (g.id === 'WM' ? 1.006 : 1.018); });
    return s;
  },
  actions: {
    'plot:open': (s, { id }) => ({ log: false, event: health(plotOf(s, id)) === 'Stressed' ? 'plot:open:stressed' : 'plot:open' }),
    'scout:raise': (s, { plot, reason, officer, due }, api) => {
      const id = api.nextId('SC');
      s.tasks.unshift({ id, plot, reason, officer, due, status: 'Open', finding: '', severity: '', affected: 0 });
      return { log: `Scouting task ${id} for ${plot} sent to ${officer}`, event: 'scout:raise' };
    },
    'scout:complete': (s, { id, finding, severity, affected }) => {
      const t = s.tasks.find((x) => x.id === id);
      const p = plotOf(s, t.plot);
      const before = regionForecast(s, p.region).tonnes;
      Object.assign(t, { status: 'Done', finding, severity, affected, doneAt: new Date().toISOString() });
      p.finding = { name: finding, severity, affected, task: id };
      const after = regionForecast(s, p.region).tonnes;
      s.lastAdjustment = { plot: p.id, region: p.region, delta: after - before, finding, severity };
      return { log: `${p.id}: ${finding.toLowerCase()}${finding === 'No issue found' ? '' : `, ${severity.toLowerCase()}, ${affected}% of plot`}; ${region(p.region).name} forecast ${after - before >= 0 ? '+' : '−'}${Math.abs(after - before).toFixed(1)} t`, event: 'forecast:update' };
    },
  },
});
