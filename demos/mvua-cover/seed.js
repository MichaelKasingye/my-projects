// Mvua Cover: rainfall-index crop cover for fictional enrolled farmers in five areas over one 70-day short-rains season.
// Daily rainfall per area is precomputed for the whole season; the season clock reveals it ten days at a time.
import { rng, day } from '../../assets/js/core/seed.js';

export const SEASON_DAYS = 70;
export const WINDOW = 60; // rainfall is counted over days 1-60 of the season
export const SUM_INSURED = 6000; // KES per farmer, one acre of maize or sorghum
export const PREMIUM = 420; // KES per farmer per season, after the subsidy

/** trigger: payout starts when cumulative rain at day 60 is below it; exit: full payout at or below it. mean: mm a day. */
export const AREAS = [
  { id: 'KTE', name: 'Kitui East', crop: 'Sorghum', farmers: 4812, trigger: 140, exit: 60, mean: 2.2, dry: true, x: 230, y: 150 },
  { id: 'MKS', name: 'Kibwezi West', crop: 'Maize', farmers: 3964, trigger: 150, exit: 70, mean: 1.45, x: 150, y: 210 },
  { id: 'MWN', name: 'Mwingi North', crop: 'Sorghum', farmers: 2718, trigger: 130, exit: 55, mean: 3.1, x: 245, y: 70 },
  { id: 'THK', name: 'Tharaka', crop: 'Sorghum', farmers: 2205, trigger: 130, exit: 55, mean: 3.4, x: 180, y: 30 },
  { id: 'LKW', name: 'Laikipia West', crop: 'Maize', farmers: 3390, trigger: 160, exit: 75, mean: 3.6, x: 40, y: 60 },
];

const FIRST = ['Mwende', 'Musyoka', 'Kalunde', 'Mutiso', 'Ndinda', 'Kioko', 'Mwikali', 'Muli', 'Nthenya', 'Kilonzo', 'Wairimu', 'Kamau', 'Nyambura', 'Gitonga', 'Kawira', 'Murithi', 'Nkatha', 'Mwangi'];
const LAST = ['Mutua', 'Kyalo', 'Musau', 'Wambua', 'Nzioka', 'Mbithi', 'Kimeu', 'Ndeti', 'Muthama', 'Kiragu', 'Njoroge', 'Mugo', 'Kinyua', 'Mbaabu'];

export function seed() {
  const r = rng(20);
  const rain = {};
  AREAS.forEach((a) => {
    const days = [];
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      // rain comes in spells: a wet day is more likely after a wet day
      const wet = r.next() < (days[d - 1] > 0 ? 0.55 : 0.28);
      let mm = wet ? r.float(2, 14, 1) * (a.mean / 3) * 1.4 : 0;
      if (a.dry && d >= 30) mm *= 0.45; // the rains fail in Kitui East after the first month
      days.push(Math.round(mm * 10) / 10);
    }
    rain[a.id] = days;
  });
  const farmers = [];
  let n = 50310;
  AREAS.forEach((a, ai) => {
    for (let i = 0; i < 7; i += 1) {
      n += r.int(3, 40);
      r.int(0, 5); // a draw kept so the seeded names and dates stay as they were
      farmers.push({ id: `MC-${n}`, name: `${FIRST[(ai * 7 + i * 5) % FIRST.length]} ${LAST[(ai * 3 + i * 4) % LAST.length]}`, area: a.id, phone: `07${r.int(10, 99)} ${r.int(100, 999)} ${r.int(100, 999)}`, enrolled: day(-r.int(48, 75)), payout: 0, payoutStatus: 'None' });
    }
  });
  return {
    day: 40,
    rain,
    areaStatus: {},
    farmers,
    runs: [
      { id: 'PR-0207', area: 'MWN', season: 'Long rains, last season', farmers: 2650, pct: 0.35, amount: 2650 * SUM_INSURED * 0.35, status: 'Paid', calculated: day(-196), paidAt: day(-192) },
      { id: 'PR-0206', area: 'THK', season: 'Long rains, last season', farmers: 2140, pct: 0.2, amount: 2140 * SUM_INSURED * 0.2, status: 'Paid', calculated: day(-196), paidAt: day(-191) },
    ],
    alerts: [],
    __seq: 207,
  };
}
