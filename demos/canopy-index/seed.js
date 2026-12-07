// Canopy Index: fictional sourcing regions with plots, a vegetation index reading every five days against each crop's curve,
// scouting tasks and the yield model inputs. Deterministic: the same plots and readings every reset.
import { rng, day } from '../../assets/js/core/seed.js';

export const READINGS = 12; // every 5 days: day 10 .. day 65 after sowing
export const CROPS = {
  Maize: { yield: 4.2, curve: (d) => 0.18 + 0.62 / (1 + Math.exp(-(d - 38) / 7)) },
  Soy: { yield: 2.6, curve: (d) => 0.2 + 0.55 / (1 + Math.exp(-(d - 34) / 6)) },
};
export const REGIONS = [
  { id: 'NK', name: 'Northridge', crop: 'Maize', cols: 10, rows: 6 },
  { id: 'ST', name: 'Stonevale', crop: 'Soy', cols: 10, rows: 5 },
  { id: 'WM', name: 'Westmere', crop: 'Maize', cols: 8, rows: 5 },
];
export const OFFICERS = ['Joseph Kamau', 'Grace Achieng', 'Samuel Otieno'];
export const FINDINGS = {
  Aphids: { Light: 0.97, Moderate: 0.9, Severe: 0.8 },
  'Fall armyworm': { Light: 0.95, Moderate: 0.85, Severe: 0.7 },
  'Drought stress': { Light: 0.96, Moderate: 0.88, Severe: 0.75 },
  'Nitrogen deficiency': { Light: 0.97, Moderate: 0.92, Severe: 0.85 },
  'No issue found': { Light: 1, Moderate: 1, Severe: 1 },
};

/** Plots that are scripted to be stressed: id -> {drop, from} (index falls by drop over the last readings). */
const STRESS = { 'NK-0412': { drop: 0.2, from: 9 }, 'NK-0388': { drop: 0.14, from: 9 }, 'ST-1120': { drop: 0.12, from: 10 }, 'ST-1093': { drop: 0.09, from: 10 }, 'WM-0218': { drop: 0.07, from: 10 } };
const FARMERS = ['Wanjiru', 'Ochieng', 'Muthoni', 'Kiprono', 'Atieno', 'Mutua', 'Chebet', 'Njoroge', 'Akinyi', 'Kiplagat', 'Wambui', 'Odhiambo'];

export function seed() {
  const r = rng(18);
  const plots = [];
  REGIONS.forEach((g) => {
    const base = { NK: 380, ST: 1080, WM: 190 }[g.id];
    for (let i = 0; i < g.cols * g.rows; i += 1) {
      const id = `${g.id}-${String(base + i * (g.id === 'ST' ? 1 : 2)).padStart(4, '0')}`;
      const noise = (r.next() - 0.5) * 0.06;
      const readings = [];
      for (let k = 0; k < READINGS; k += 1) {
        const d = 10 + k * 5;
        let v = CROPS[g.crop].curve(d) + noise + (r.next() - 0.5) * 0.02;
        readings.push(v);
      }
      plots.push({ id, region: g.id, crop: g.crop, farmer: `${r.pick(FARMERS)} ${String.fromCharCode(65 + r.int(0, 25))}.`, ha: r.float(0.4, 2.6, 1), readings, finding: null });
    }
  });
  // the scripted plots lose index over their last readings
  Object.entries(STRESS).forEach(([id, s]) => {
    const p = plots.find((x) => x.id === id);
    for (let k = s.from; k < READINGS; k += 1) p.readings[k] -= s.drop * ((k - s.from + 1) / (READINGS - s.from));
  });
  plots.forEach((p) => { p.readings = p.readings.map((v) => Math.round(v * 100) / 100); });
  plots.find((x) => x.id === 'NK-0412').ha = 2.4;
  plots.find((x) => x.id === 'WM-0204').finding = { name: 'Nitrogen deficiency', severity: 'Light', affected: 20, task: 'SC-640' };
  return {
    plots,
    tasks: [
      { id: 'SC-640', plot: 'WM-0204', reason: 'Patchy emergence reported by the farmer', officer: 'Samuel Otieno', due: day(-2), status: 'Done', finding: 'Nitrogen deficiency', severity: 'Light', affected: 20 },
      { id: 'SC-641', plot: 'ST-1093', reason: 'Index 0.09 below the soy curve', officer: 'Grace Achieng', due: day(2), status: 'Open', finding: '', severity: '', affected: 0 },
    ],
    lastWeek: { NK: 0, ST: 0, WM: 0 },
    __seq: 641,
  };
}
