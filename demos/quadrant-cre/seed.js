// Quadrant CRE: one fictional office market, Port Carran, in five submarkets. Lease comps with concessions, quarterly
// submarket statistics, space on the market, and one saved comp set. Deterministic.
import { rng, day } from '../../assets/js/core/seed.js';

export const SUBMARKETS = [
  { name: 'Downtown Core', vacancy: 16.4, rent: 54.2, absorption: -65000, building: 410000, trend: 0.25 },
  { name: 'Riverside', vacancy: 11.8, rent: 47.9, absorption: 42000, building: 180000, trend: -0.2 },
  { name: 'Midtown', vacancy: 13.1, rent: 44.1, absorption: 8000, building: 0, trend: 0.05 },
  { name: 'North Park', vacancy: 9.6, rent: 38.5, absorption: 21000, building: 95000, trend: -0.1 },
  { name: 'Airport Corridor', vacancy: 19.8, rent: 31.2, absorption: -18000, building: 0, trend: 0.3 },
];
export const BANDS = ['Under 5k sf', '5k to 15k sf', '15k to 30k sf', '30k sf and up'];
export const bandOf = (sf) => (sf < 5000 ? BANDS[0] : sf < 15000 ? BANDS[1] : sf < 30000 ? BANDS[2] : BANDS[3]);

const STREETS = { 'Downtown Core': ['King Street', 'Exchange Place', 'Market Square', 'Bridge Street'], Riverside: ['Harbour St', 'Ferry Ln', 'Mill Yard', 'Quay Plaza', 'Wharf Row', 'Lock Street'], Midtown: ['Grant Avenue', 'Union Street', 'Carver Road'], 'North Park': ['Parkside Drive', 'Elm Gate', 'Northfield Way'], 'Airport Corridor': ['Runway Boulevard', 'Terminal Road', 'Cargo Way'] };
const TENANTS = ['Calder Legal', 'Nordvik Analytics', 'Brightwell Health', 'Asterion Games', 'Pemberton Insurance', 'Halyard Engineering', 'Confidential', 'Mosaic Architects', 'Tern Capital', 'Kiln Studio', 'Confidential', 'Larch Consulting', 'Ovid Software', 'Redfern Pharma', 'Confidential'];

const comp = (id, address, submarket, sf, rent, daysAgo, extra = {}) => ({ id, address, submarket, sf, rent, signed: day(-daysAgo), band: bandOf(sf), cls: 'A', term: 84, free: 6, ti: 55, tenant: 'Confidential', floor: 'Part 4', status: 'Verified', source: 'Landlord confirmed', ...extra });

export const COMPS = (() => {
  const out = [
    comp('LC-6101', '400 Harbour St', 'Riverside', 8200, 48.5, 80, { tenant: 'Nordvik Analytics', term: 84, free: 6, ti: 60, floor: '6' }),
    comp('LC-6094', '12 Ferry Ln', 'Riverside', 12600, 45, 110, { tenant: 'Halyard Engineering', term: 120, free: 10, ti: 75, cls: 'B', floor: '2 to 3' }),
    comp('LC-6088', '88 Mill Yard', 'Riverside', 6100, 51.25, 140, { tenant: 'Kiln Studio', term: 60, free: 4, ti: 40, floor: '5' }),
    comp('LC-6079', '1 Quay Plaza', 'Riverside', 14900, 46.75, 170, { tenant: 'Pemberton Insurance', term: 96, free: 8, ti: 65, floor: '11' }),
    comp('LC-6066', '27 Wharf Row', 'Riverside', 9800, 47, 230, { term: 72, free: 5, ti: 50, cls: 'B', floor: '3', status: 'Unverified', source: 'Broker report' }),
    comp('LC-6051', '5 Lock Street', 'Riverside', 5400, 49.75, 300, { tenant: 'Ovid Software', term: 60, free: 3, ti: 35, floor: '4' }),
    comp('LC-6097', '400 Harbour St', 'Riverside', 22000, 46, 95, { tenant: 'Brightwell Health', term: 120, free: 11, ti: 85, floor: '8 to 9' }),
    comp('LC-6072', '12 Ferry Ln', 'Riverside', 3200, 44.5, 200, { term: 36, free: 2, ti: 20, cls: 'B', floor: '1' }),
  ];
  const r = rng(2901);
  let n = 6000;
  for (const m of SUBMARKETS) {
    if (m.name === 'Riverside') continue;
    for (let i = 0; i < 8; i += 1) {
      const sf = Math.round(r.int(25, 420) * 100);
      const cls = r.chance(0.6) ? 'A' : 'B';
      const term = r.pick([36, 60, 60, 84, 120]);
      out.push(comp(`LC-${(n += r.int(3, 9))}`, `${r.int(1, 480)} ${r.pick(STREETS[m.name])}`, m.name, sf, Math.round((m.rent * (cls === 'A' ? 1.04 : 0.9) * r.float(0.93, 1.07, 3)) * 4) / 4, r.int(20, 400), {
        tenant: r.pick(TENANTS), cls, term, free: Math.round(term / 12 * r.float(0.5, 1.4, 1)), ti: Math.round(term / 12 * r.int(5, 11)), floor: String(r.int(1, 24)), status: r.chance(0.15) ? 'Unverified' : 'Verified', source: r.chance(0.15) ? 'Broker report' : 'Landlord confirmed',
      }));
    }
  }
  return out;
})();

export const AVAILABLE = (() => {
  const r = rng(2902);
  const out = [];
  let n = 300;
  for (const m of SUBMARKETS) {
    for (let i = 0; i < 5; i += 1) {
      const sf = Math.round(r.int(20, 380) * 100);
      const cls = r.chance(0.55) ? 'A' : 'B';
      out.push({ id: `AV-${(n += r.int(2, 7))}`, address: `${r.int(1, 480)} ${r.pick(STREETS[m.name])}`, submarket: m.name, sf, band: bandOf(sf), cls, asking: Math.round(m.rent * (cls === 'A' ? 1.06 : 0.92) * r.float(0.95, 1.06, 3) * 4) / 4, floor: String(r.int(1, 20)), type: r.chance(0.2) ? 'Sublease' : 'Direct', available: day(r.int(-30, 240)), months: r.int(1, 22) });
    }
  }
  return out;
})();

export function seed() {
  return {
    comps: COMPS.map((c) => ({ ...c })),
    available: AVAILABLE,
    sets: [{ id: 'SET-1', name: 'Hollis & Grant renewal', client: 'Hollis & Grant LLP', created: day(-15, 11), comps: COMPS.filter((c) => c.submarket === 'Downtown Core').slice(0, 4).map((c) => c.id) }],
    active: '',
    __seq: 1,
  };
}
