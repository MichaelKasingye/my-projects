// Tenantry: one fictional manager's three buildings, 40 units. Tenants and leases, this month's rent charges and
// payments, and maintenance requests with vendors. Elm Court 2A has an urgent leak and has withheld rent. Deterministic.
import { rng, day, FIRST, LAST } from '../../assets/js/core/seed.js';

export const BUILDINGS = [
  { id: 'EC', name: 'Elm Court', floors: 4, units: ['A', 'B', 'C'], base: 1380 },
  { id: 'HV', name: 'Harbor View', floors: 5, units: ['A', 'B', 'C', 'D'], base: 1540 },
  { id: 'MT', name: 'Maple Terrace', floors: 2, units: ['A', 'B', 'C', 'D'], base: 1290 },
];
export const VENDORS = [
  { name: 'Rivera Plumbing', trade: 'Plumbing' },
  { name: 'Volt & Co Electrical', trade: 'Electrical' },
  { name: 'Northside HVAC', trade: 'Heating and cooling' },
  { name: 'Brightway Appliance', trade: 'Appliances' },
  { name: 'Lotte Handyman Services', trade: 'General repairs' },
];
const VACANT = { 'EC-4C': { since: -9, ready: 4 }, 'HV-5C': { since: -23, ready: 0 }, 'MT-2D': { since: -3, ready: 11 } };
const FIXED = { 'EC-1A': ['Ngozi Adeyemi', 1450], 'EC-1B': ['Luc Moreau', 1390], 'EC-2A': ['Kaito Sato', 1520], 'EC-2B': ['Paola Gallo', 1480] };
/** Payments this month that are not paid in full: unit -> amount paid. */
const SHORT = { 'EC-2A': 0, 'HV-3B': 800, 'MT-1C': 0, 'HV-1D': 0 };

export function seed() {
  const r = rng(2801);
  const units = []; const rent = [];
  for (const b of BUILDINGS) {
    for (let f = 1; f <= b.floors; f += 1) {
      for (const u of b.units) {
        const id = `${b.id}-${f}${u}`;
        const v = VACANT[id];
        const [name, amount] = FIXED[id] || [`${r.pick(FIRST)} ${r.pick(LAST)}`, Math.round((b.base + f * 25 + (u === 'A' || u === 'D' ? 60 : 0) + r.int(-4, 4) * 10) / 10) * 10];
        const leaseEnd = day(r.int(20, 340));
        units.push({ id, building: b.id, floor: f, unit: `${f}${u}`, beds: u === 'A' || u === 'D' ? 2 : 1, rent: amount, tenant: v ? '' : name, leaseEnd: v ? '' : leaseEnd, vacantSince: v ? day(v.since) : '', readyIn: v ? v.ready : null });
        if (!v) {
          const paid = SHORT[id] ?? amount;
          rent.push({ id, building: b.id, unit: `${f}${u}`, tenant: name, rent: amount, paid, status: paid >= amount ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid', paidAt: paid > 0 ? day(-r.int(4, 9), 10) : '', reminded: '' });
        }
      }
    }
  }
  // Two leases ending soon, for renewals.
  units.find((u) => u.id === 'HV-2A').leaseEnd = day(24);
  units.find((u) => u.id === 'MT-1A').leaseEnd = day(41);
  return {
    units,
    rent,
    orders: [
      { id: 'WO-2201', unitId: 'EC-2A', title: 'Water leaking through the bathroom ceiling', priority: 'Urgent', stage: 'New', trade: 'Plumbing', vendor: '', reported: day(-1, 21), note: 'Tenant says rent is held until the leak is fixed. Leak appears to come from the 3A bath drain.' },
      { id: 'WO-2199', unitId: 'HV-2C', title: 'No heat in the back bedroom', priority: 'High', stage: 'In progress', trade: 'Heating and cooling', vendor: 'Northside HVAC', reported: day(-2, 8), note: 'Space heater dropped off.' },
      { id: 'WO-2198', unitId: 'HV-4A', title: 'Dishwasher not draining', priority: 'Normal', stage: 'Assigned', trade: 'Appliances', vendor: 'Brightway Appliance', reported: day(-3, 18), note: '' },
      { id: 'WO-2196', unitId: 'MT-1B', title: 'Front door lock sticks', priority: 'Normal', stage: 'In progress', trade: 'General repairs', vendor: 'Lotte Handyman Services', reported: day(-4, 12), note: '' },
      { id: 'WO-2194', unitId: 'EC-3B', title: 'Paint touch-up after move-in', priority: 'Low', stage: 'New', trade: 'General repairs', vendor: '', reported: day(-5, 10), note: '' },
      { id: 'WO-2192', unitId: 'HV-1D', title: 'Bathroom fan rattles', priority: 'Low', stage: 'New', trade: 'Electrical', vendor: '', reported: day(-6, 16), note: '' },
      { id: 'WO-2188', unitId: 'MT-2A', title: 'Kitchen sink trap leaking', priority: 'High', stage: 'Closed', trade: 'Plumbing', vendor: 'Rivera Plumbing', reported: day(-9, 9), closedAt: day(-8, 15), cost: 185, resolution: 'Replaced the P-trap and washer.' },
      { id: 'WO-2185', unitId: 'EC-1C', title: 'Smoke alarm chirping', priority: 'Normal', stage: 'Closed', trade: 'Electrical', vendor: 'Volt & Co Electrical', reported: day(-12, 19), closedAt: day(-11, 11), cost: 95, resolution: 'Replaced the backup battery and tested.' },
    ],
    __seq: 2201,
  };
}
