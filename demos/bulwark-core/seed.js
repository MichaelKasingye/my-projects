// Bulwark Core: fictional commercial accounts with auto, property and liability policies, quarterly invoices and claims.
// Okonkwo Farms' auto policy lapsed for non-payment, and a claim was reported after the lapse: the coverage check must catch it.
import { day } from '../../assets/js/core/seed.js';

export const VEHICLE_TYPES = { 'Light van': 1850, Pickup: 1600, 'Box truck': 3400, 'Tractor unit': 6200 };
export const RADIUS = { 'Local, under 50 mi': 1, 'Intermediate, 50–200 mi': 1.2, 'Long haul, over 200 mi': 1.45 };

/** Annual premium for one vehicle: base by type, times radius, plus 10% for vehicles over ten years old. */
export function vehiclePremium(x, asOf = new Date()) {
  const old = asOf.getFullYear() - x.year > 10 ? 1.1 : 1;
  return Math.round(VEHICLE_TYPES[x.type] * RADIUS[x.radius] * old);
}
/** Annual policy premium: flat lines as written; auto sums vehicles with a 5% fleet credit from five vehicles. */
export function policyPremium(p) {
  if (!p.vehicles) return p.flat;
  const sum = p.vehicles.reduce((a, x) => a + vehiclePremium(x), 0);
  return Math.round(p.vehicles.length >= 5 ? sum * 0.95 : sum);
}

const v = (vin, year, make, type, radius, zip) => ({ vin, year, make, type, radius, zip });

export function seed() {
  const termStart = day(-143);
  const termEnd = day(222);
  const state = {
    accounts: [
      { id: 'ACC-1001', name: 'Hartwell Logistics', industry: 'Freight and warehousing', city: 'Columbus, OH', producer: 'Greyfield Brokerage', since: day(-1460) },
      { id: 'ACC-1002', name: 'Brightwater Dental', industry: 'Dental practice', city: 'Tacoma, WA', producer: 'Direct', since: day(-620) },
      { id: 'ACC-1003', name: 'Okonkwo Farms', industry: 'Mixed farming', city: 'Ames, IA', producer: 'Prairie Risk Partners', since: day(-900) },
      { id: 'ACC-1004', name: 'Lindqvist Marine', industry: 'Boat repair', city: 'Duluth, MN', producer: 'Greyfield Brokerage', since: day(-2100) },
      { id: 'ACC-1005', name: 'Tanaka Bakeries', industry: 'Food production', city: 'Fresno, CA', producer: 'Direct', since: day(-300) },
      { id: 'ACC-1006', name: 'Ferreira Electrical', industry: 'Electrical contractor', city: 'Fall River, MA', producer: 'Coastline Insurance Group', since: day(-1200) },
    ],
    policies: [
      { id: 'CA-20417', account: 'ACC-1001', line: 'Commercial auto', effective: termStart, expires: termEnd, status: 'In force', billing: 'Quarterly',
        vehicles: [
          v('1FTBW3XM6HKA10482', 2021, 'Ford Transit 350', 'Light van', 'Local, under 50 mi', '43215'),
          v('1FTBW3XM2JKB22917', 2022, 'Ford Transit 350', 'Light van', 'Local, under 50 mi', '43215'),
          v('3ALACWFC5LDLM7731', 2020, 'Freightliner M2 106', 'Box truck', 'Intermediate, 50–200 mi', '43219'),
          v('3ALACWFC1NDNA4410', 2022, 'Freightliner M2 106', 'Box truck', 'Intermediate, 50–200 mi', '43219'),
          v('1XKYD49X7LJ385120', 2019, 'Kenworth T680', 'Tractor unit', 'Long haul, over 200 mi', '43219'),
        ],
        endorsements: [{ id: 'CA-20417-E1', at: day(-88), text: 'Driver added: R. Abebe', change: 0 }] },
      { id: 'CP-31188', account: 'ACC-1001', line: 'Commercial property', effective: termStart, expires: termEnd, status: 'In force', billing: 'Quarterly', flat: 21400, endorsements: [] },
      { id: 'GL-40912', account: 'ACC-1001', line: 'General liability', effective: termStart, expires: termEnd, status: 'In force', billing: 'Quarterly', flat: 9800, endorsements: [] },
      { id: 'BOP-11820', account: 'ACC-1002', line: 'Business owners', effective: day(-40), expires: day(325), status: 'In force', billing: 'Annual', flat: 6950, endorsements: [] },
      { id: 'CA-20388', account: 'ACC-1003', line: 'Commercial auto', effective: day(-200), expires: day(165), status: 'Lapsed', lapsedOn: day(-21), billing: 'Quarterly',
        vehicles: [v('1GCVKREC4FZ104471', 2015, 'Chevrolet Silverado 1500', 'Pickup', 'Local, under 50 mi', '50010'), v('1HTMMAAL2DH302281', 2013, 'International 4300', 'Box truck', 'Local, under 50 mi', '50010')],
        endorsements: [] },
      { id: 'FM-50214', account: 'ACC-1003', line: 'Farm property', effective: day(-200), expires: day(165), status: 'In force', billing: 'Annual', flat: 14100, endorsements: [] },
      { id: 'MAR-7741', account: 'ACC-1004', line: 'Marine liability', effective: day(-300), expires: day(65), status: 'In force', billing: 'Quarterly', flat: 47800, endorsements: [] },
      { id: 'BOP-11904', account: 'ACC-1005', line: 'Business owners', effective: day(-12), expires: day(353), status: 'In force', billing: 'Quarterly', flat: 8300, endorsements: [] },
      { id: 'GL-41230', account: 'ACC-1006', line: 'General liability', effective: day(-150), expires: day(215), status: 'In force', billing: 'Quarterly', flat: 12600, endorsements: [] },
    ],
    invoices: [
      { id: 'INV-88120', account: 'ACC-1001', policy: 'CA-20417', kind: 'Installment 1 of 4', due: day(-143), amount: 0, status: 'Paid' },
      { id: 'INV-88121', account: 'ACC-1001', policy: 'CA-20417', kind: 'Installment 2 of 4', due: day(-52), amount: 0, status: 'Paid' },
      { id: 'INV-88122', account: 'ACC-1001', policy: 'CA-20417', kind: 'Installment 3 of 4', due: day(39), amount: 0, status: 'Due' },
      { id: 'INV-88140', account: 'ACC-1001', policy: 'CP-31188', kind: 'Installment 3 of 4', due: day(39), amount: 5350, status: 'Due' },
      { id: 'INV-88141', account: 'ACC-1001', policy: 'GL-40912', kind: 'Installment 3 of 4', due: day(39), amount: 2450, status: 'Due' },
      { id: 'INV-88210', account: 'ACC-1002', policy: 'BOP-11820', kind: 'Annual premium', due: day(-40), amount: 6950, status: 'Paid' },
      { id: 'INV-88305', account: 'ACC-1003', policy: 'CA-20388', kind: 'Installment 2 of 4', due: day(-51), amount: 1415, status: 'Past due', notices: 2 },
      { id: 'INV-88306', account: 'ACC-1003', policy: 'FM-50214', kind: 'Annual premium', due: day(-200), amount: 14100, status: 'Paid' },
      { id: 'INV-88402', account: 'ACC-1004', policy: 'MAR-7741', kind: 'Installment 4 of 4', due: day(-6), amount: 11950, status: 'Past due', notices: 1 },
      { id: 'INV-88510', account: 'ACC-1005', policy: 'BOP-11904', kind: 'Installment 1 of 4', due: day(18), amount: 2075, status: 'Due' },
      { id: 'INV-88611', account: 'ACC-1006', policy: 'GL-41230', kind: 'Installment 2 of 4', due: day(-60), amount: 3150, status: 'Paid' },
    ],
    claims: [
      { id: 'CLM-70311', account: 'ACC-1001', policy: 'CA-20417', type: 'Rear-end collision, box truck', lossDate: day(-19), reported: day(-18), reserve: 12000, paid: 6200, status: 'Open', adjuster: 'Priya Raman' },
      { id: 'CLM-70342', account: 'ACC-1003', policy: 'CA-20388', type: 'Pickup hit gatepost, front damage', lossDate: day(-9), reported: day(-8), reserve: 4200, paid: 0, status: 'Open', adjuster: 'Priya Raman' },
      { id: 'CLM-70290', account: 'ACC-1004', policy: 'MAR-7741', type: 'Customer vessel damaged on slipway', lossDate: day(-61), reported: day(-60), reserve: 8000, paid: 21800, status: 'Open', adjuster: 'Tomás Ruiz' },
      { id: 'CLM-70188', account: 'ACC-1002', policy: 'BOP-11820', type: 'Water leak, treatment room', lossDate: day(-30), reported: day(-29), reserve: 0, paid: 3900, status: 'Closed', adjuster: 'Tomás Ruiz' },
      { id: 'CLM-70355', account: 'ACC-1006', policy: 'GL-41230', type: 'Visitor slipped on site', lossDate: day(-4), reported: day(-3), reserve: 6000, paid: 0, status: 'Open', adjuster: 'Priya Raman' },
      { id: 'CLM-70201', account: 'ACC-1005', policy: 'BOP-11904', type: 'Oven fire, smoke damage', lossDate: day(-25), reported: day(-24), reserve: 9000, paid: 0, status: 'Open', adjuster: 'Tomás Ruiz' },
    ],
    __seq: 400,
  };
  const auto = state.policies.find((x) => x.id === 'CA-20417');
  state.invoices.filter((i) => i.policy === 'CA-20417').forEach((i) => { i.amount = Math.round(policyPremium(auto) / 4); });
  return state;
}
