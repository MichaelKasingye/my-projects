// Gablework: one fictional custom-home builder's five jobs. The Okafor residence is mid rough-in with finish selections
// due: phases run from a template, selections have allowances and deadlines, and change orders adjust price and schedule.
import { day } from '../../assets/js/core/seed.js';

export const BUILDER = { name: 'Larkspur Builders', pm: 'Rachel Kim' };
/** Phase template: start and length in days from the job start. A selection is due `lead` days before its phase starts. */
export const PHASES = [
  { key: 'site', name: 'Site and foundation', at: 0, len: 14 },
  { key: 'framing', name: 'Framing', at: 14, len: 21 },
  { key: 'rough', name: 'Rough-in', at: 35, len: 21 },
  { key: 'drywall', name: 'Insulation and drywall', at: 56, len: 14 },
  { key: 'cabinets', name: 'Cabinets', at: 70, len: 10 },
  { key: 'tile', name: 'Tile', at: 80, len: 10 },
  { key: 'tops', name: 'Countertops', at: 90, len: 5 },
  { key: 'floor', name: 'Flooring', at: 95, len: 8 },
  { key: 'paint', name: 'Paint and trim', at: 103, len: 10 },
  { key: 'final', name: 'Fixtures and final clean', at: 113, len: 10 },
];
/** Finish categories with the allowance in the contract, the phase they feed, and lead time. */
export const CATEGORIES = [
  { key: 'plumbing', name: 'Plumbing fixtures', allowance: 3200, phase: 'rough', lead: 14 },
  { key: 'lighting', name: 'Lighting', allowance: 2400, phase: 'rough', lead: 14 },
  { key: 'hardware', name: 'Cabinet hardware', allowance: 600, phase: 'cabinets', lead: 14 },
  { key: 'tile', name: 'Kitchen tile', allowance: 1800, phase: 'tile', lead: 28 },
  { key: 'floor', name: 'Flooring', allowance: 7800, phase: 'floor', lead: 28 },
  { key: 'tops', name: 'Countertops', allowance: 6500, phase: 'tops', lead: 21 },
];

const opt = (id, cat, name, price, maker, color, extraDays = 0, note = '') => ({ id, cat, name, price, maker, color, extraDays, note });
export const OPTIONS = [
  opt('PL-1', 'plumbing', 'Brushed nickel fixture set', 3200, 'Harlow', '#B9BBB6'),
  opt('PL-2', 'plumbing', 'Matte black fixture set', 3650, 'Harlow', '#2B2B2B'),
  opt('LT-1', 'lighting', 'Standard LED package', 2400, 'Lumiq', '#F1E7C8'),
  opt('LT-2', 'lighting', 'Matte black pendant package', 2650, 'Lumiq', '#30302E'),
  opt('HW-1', 'hardware', 'Slim bar pulls, satin brass', 560, 'Kettle & Pine', '#B58B45'),
  opt('HW-2', 'hardware', 'Knurled pulls, black', 740, 'Kettle & Pine', '#2A2A28'),
  opt('TL-1', 'tile', 'Gloss white subway', 1620, 'Corrie Tile', '#F3F2EE', 0, '75 x 150 mm, laid in a running bond.'),
  opt('TL-2', 'tile', 'Matte porcelain, warm grey', 1800, 'Corrie Tile', '#D9D6CF', 0, 'The allowance tile.'),
  opt('TL-3', 'tile', 'Handmade zellige, sea glass', 4140, 'Atlas Clay', '#7FA79B', 2, 'Hand cut; every tile varies. Adds 2 days to tiling for sorting and setting.'),
  opt('TL-4', 'tile', 'Terrazzo-look porcelain', 2280, 'Corrie Tile', '#CFC8BC', 0, 'Large format, fewer grout lines.'),
  opt('FL-1', 'floor', 'Engineered white oak', 7800, 'Northbank', '#C9A97E'),
  opt('FL-2', 'floor', 'Luxury vinyl plank, ash', 5600, 'Northbank', '#B7AD9E'),
  opt('FL-3', 'floor', 'Solid hickory', 9400, 'Northbank', '#9C6B43', 3, 'Site finished; adds 3 days to flooring.'),
  opt('CT-1', 'tops', 'White quartz', 6500, 'Stoneform', '#ECEBE6'),
  opt('CT-2', 'tops', 'Quartzite, Taj Mahal', 9200, 'Stoneform', '#E3D6C0', 0, 'Natural stone; sealed on install.'),
  opt('CT-3', 'tops', 'Maple butcher block', 4100, 'Stoneform', '#D2A46D'),
];

export function seed() {
  return {
    job: 'J-104',
    options: OPTIONS.map((o) => ({ ...o, catName: CATEGORIES.find((c) => c.key === o.cat).name })),
    jobs: [
      { id: 'J-104', name: 'Okafor residence', client: 'Ngozi and Daniel Okafor', address: '18 Larkspur Lane', base: 612000, start: day(-49, 7), selections: 6 },
      { id: 'J-101', name: 'Haddad residence', client: 'Rami and Lea Haddad', address: '4 Quarry Road', base: 845000, start: day(-112, 7), selections: 6, done: 6 },
      { id: 'J-102', name: 'Moreno backyard cottage', client: 'Elena Moreno', address: '221 Fenwick Street', base: 238000, start: day(-84, 7), selections: 4, done: 4 },
      { id: 'J-103', name: 'Lindqvist kitchen remodel', client: 'Anna Lindqvist', address: '9 Mill Court', base: 96000, start: day(-63, 7), selections: 3, done: 2 },
      { id: 'J-105', name: 'Patel residence', client: 'Vikram and Asha Patel', address: '57 Orchard Rise', base: 702000, start: day(16, 7), selections: 6, done: 0 },
    ],
    // Okafor finish selections made so far: category -> option id.
    chosen: { plumbing: 'PL-1', lighting: 'LT-2', hardware: 'HW-1' },
    changes: [
      { id: 'CO-011', job: 'J-104', title: 'Lighting upgrade: matte black pendant package', amount: 250, days: 0, phase: 'rough', source: 'Selection', status: 'Approved', at: day(-30, 10), signedAt: day(-28, 19) },
      { id: 'CO-012', job: 'J-104', title: 'Two extra 20 A circuits in the garage', amount: 1850, days: 1, phase: 'rough', source: 'Client request', status: 'Approved', at: day(-12, 9), signedAt: day(-11, 20) },
      { id: 'CO-013', job: 'J-104', title: 'Credit: cabinet hardware under allowance', amount: -40, days: 0, phase: 'cabinets', source: 'Selection', status: 'Approved', at: day(-6, 15), signedAt: day(-6, 21) },
      { id: 'CO-009', job: 'J-101', title: 'Covered porch extension, 12 x 8 ft', amount: 18400, days: 6, phase: 'framing', source: 'Client request', status: 'Approved', at: day(-80, 11), signedAt: day(-78, 18) },
      { id: 'CO-010', job: 'J-103', title: 'Relocate the sink to the island', amount: 4600, days: 3, phase: 'rough', source: 'Client request', status: 'Awaiting client', at: day(-2, 16) },
      { id: 'CO-008', job: 'J-102', title: 'Mini-split instead of baseboard heat', amount: 3900, days: 0, phase: 'rough', source: 'Builder', status: 'Declined', at: day(-60, 10) },
    ],
    __seq: 13,
  };
}
