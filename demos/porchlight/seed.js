// Porchlight: homes for sale in Linden Park, a fictional neighbourhood of Halbrook, on a schematic street map, with 32
// recent sales the value estimate is built from. One buyer's saved homes. Deterministic.
import { rng, day } from '../../assets/js/core/seed.js';

export const AREA = { name: 'Linden Park', city: 'Halbrook' };
/** Map units: 800 across is one mile. */
export const MILE = 800;
export const STREETS = [
  { name: 'Alder Row', y: 80 }, { name: 'Orchard Avenue', y: 180 }, { name: 'Willow Bend', y: 280 }, { name: 'Linden Street', y: 380 },
  { name: 'Mill Lane', x: 120 }, { name: 'Birch Road', x: 260 }, { name: 'Station Road', x: 400 }, { name: 'Juniper Court', x: 540 }, { name: 'Elm Walk', x: 680 },
];
export const PARK = { x: 420, y: 196, w: 100, h: 68, name: 'Linden Park' };
export const SCHOOL = { x: 560, y: 296, w: 80, h: 64, name: 'Linden Park Elementary' };

/** Fictional market model the sales come from: size, bedrooms, and a premium near the park and on the north side. */
export function modelPrice(x, y, sqft, beds, year) {
  const park = Math.max(0, 1 - Math.hypot(x - 470, y - 230) / 360) * 60000;
  const north = Math.max(0, (300 - y) / 300) * 35000;
  const age = Math.max(-25000, (year - 1980) * 600);
  return 95000 + sqft * 205 + beds * 7000 + park + north + age;
}

const L = (id, address, x, y, price, beds, baths, sqft, year, type, dom, extra = {}) => ({ id, address, x, y, price, beds, baths, sqft, year, type, dom, status: 'For sale', ...extra });
export const LISTINGS = [
  L('PL-1401', '14 Alder Row', 150, 66, 489000, 3, 2, 1640, 1962, 'House', 12, { history: [[-12, 'Listed', 505000], [-4, 'Price cut', 489000]] }),
  L('PL-1402', '7 Juniper Court', 554, 230, 615000, 4, 3, 2280, 1998, 'House', 5),
  L('PL-1403', '220 Orchard Avenue', 330, 194, 398500, 2, 1, 1120, 1948, 'House', 21),
  L('PL-1404', '3 Willow Bend', 210, 266, 542000, 3, 2, 1820, 1985, 'House', 9),
  L('PL-1405', '41 Mill Lane', 134, 330, 455000, 3, 1.5, 1500, 1955, 'House', 30, { history: [[-30, 'Listed', 479000], [-14, 'Price cut', 465000], [-3, 'Price cut', 455000]] }),
  L('PL-1406', '18 Birch Road', 274, 130, 579000, 4, 2, 2010, 1971, 'House', 3),
  L('PL-1407', '9 Station Road, unit 4', 414, 110, 349000, 2, 2, 980, 2008, 'Condo', 16),
  L('PL-1408', '62 Linden Street', 600, 394, 529000, 3, 2.5, 1760, 2002, 'Townhouse', 7),
  L('PL-1409', '5 Elm Walk', 694, 150, 712000, 5, 3, 2860, 1994, 'House', 45, { status: 'Pending' }),
  L('PL-1410', '27 Willow Bend', 470, 294, 468000, 3, 2, 1580, 1968, 'House', 2),
  L('PL-1411', '133 Orchard Avenue', 620, 166, 435000, 2, 2, 1240, 2015, 'Townhouse', 11),
  L('PL-1412', '80 Alder Row', 480, 66, 655000, 4, 2.5, 2340, 1989, 'House', 19, { history: [[-19, 'Listed', 675000], [-6, 'Price cut', 655000]] }),
  L('PL-1413', '12 Linden Street', 200, 394, 389000, 2, 1, 1050, 1952, 'House', 33, { status: 'Pending' }),
  L('PL-1414', '2 Station Road, unit 11', 386, 350, 299000, 1, 1, 720, 2011, 'Condo', 8),
];
export const AGENT = { name: 'Marcus Webb', office: 'Halbrook Realty' };

/** Recent sales: the comparables. Placed along the streets, priced by the model with some noise. */
export const SALES = (() => {
  const r = rng(2701);
  const out = [];
  for (let i = 0; i < 32; i += 1) {
    const st = r.pick(STREETS);
    const along = r.int(40, 760);
    const x = st.x ?? Math.min(760, along); const y = st.y !== undefined ? st.y + r.pick([-14, 14]) : Math.min(420, Math.max(40, along * 0.55));
    const px = st.x !== undefined ? st.x + r.pick([-14, 14]) : x;
    const type = r.chance(0.14) ? 'Condo' : r.chance(0.16) ? 'Townhouse' : 'House';
    const beds = type === 'Condo' ? r.int(1, 2) : r.int(2, 5);
    const sqft = Math.round((type === 'Condo' ? 600 + beds * 230 : 700 + beds * 380) * r.float(0.85, 1.15, 3) / 10) * 10;
    const year = r.int(1940, 2018);
    const monthsAgo = r.int(0, 9);
    const price = Math.round((modelPrice(px, y, sqft, beds, year) * r.float(0.95, 1.05, 3)) / 500) * 500;
    out.push({ id: `S-${3100 + i}`, address: `${r.int(2, 240)} ${st.name}`, x: px, y, sqft, beds, baths: Math.max(1, beds - 1), year, type, price, soldAt: day(-monthsAgo * 30 - r.int(0, 25)), monthsAgo });
  }
  return out;
})();

export function seed() {
  return {
    filters: { max: '', beds: '', type: '' },
    saved: [
      { id: 'PL-1412', savedAt: day(-12, 20), savedPrice: 675000, viewing: null, note: 'Big garden, check the roof age.' },
      { id: 'PL-1403', savedAt: day(-8, 21), savedPrice: 398500, viewing: null, note: '' },
    ],
  };
}
