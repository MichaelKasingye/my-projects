// Trestle: one fictional general contractor's job, a six-storey medical office building, 142 days into a 380-day schedule.
// Cost codes with budgets and commitments, RFIs, change events, submittals and daily logs. Deterministic.
import { day, workday } from '../../assets/js/core/seed.js';

export const PROJECT = { name: 'Harbourview Medical Offices', number: 'HV-2207', contract: 18400000, fee: 500000, days: 380, today: 142, behind: 3, owner: 'Harbourview Health Partners', architect: 'Lindqvist Moran Architects' };

/** budget: original; committed: subcontracts and POs let; toDate: cost to date; risk: projected over (+) or under (-) on what is not yet bought. */
export const CODES = [
  { id: '01', name: 'General conditions', budget: 1420000, committed: 1420000, toDate: 548000, risk: 18000 },
  { id: '03', name: 'Concrete', budget: 2860000, committed: 2812000, toDate: 2190000, risk: 38000 },
  { id: '05', name: 'Structural steel and metals', budget: 2310000, committed: 2266000, toDate: 1312000, risk: 0 },
  { id: '07', name: 'Roofing and waterproofing', budget: 690000, committed: 655000, toDate: 61000, risk: -12000 },
  { id: '08', name: 'Curtain wall and openings', budget: 1940000, committed: 1968000, toDate: 214000, risk: 28000 },
  { id: '09', name: 'Finishes', budget: 2180000, committed: 1260000, toDate: 0, risk: 45000 },
  { id: '22', name: 'Plumbing, HVAC and fire protection', budget: 3050000, committed: 2980000, toDate: 402000, risk: -20000 },
  { id: '26', name: 'Electrical', budget: 1820000, committed: 1795000, toDate: 288000, risk: 0 },
  { id: '31', name: 'Sitework', budget: 1080000, committed: 1080000, toDate: 1046000, risk: -9000 },
];
export const CONTINGENCY = 550000;
export const COURT = ['Structural engineer', 'Architect', 'MEP engineer', 'Owner', 'Trestle (GC)'];
export const TRADES = ['Concrete', 'Steel', 'Curtain wall', 'MEP rough-in', 'Framing', 'Roofing', 'Labour'];

export function seed() {
  return {
    rfis: [
      { id: 'RFI-047', subject: 'Level 3 slab edge embeds clash with curtain wall anchors at gridline C', ref: 'S-301, A-501', court: 'Structural engineer', from: 'Owen Pryce, curtain wall foreman', asked: workday(-8, 10), due: workday(-3, 17), status: 'Open', question: 'Embed plates EP-4 at the L3 slab edge, gridlines C/4 to C/9, sit 60 mm inside the anchor zone shown on the curtain wall shop drawings. Can the anchors move, or do the embeds need relocating before the L4 pour?', answer: '', cost: 0, days: 0, code: '', ce: '' },
      { id: 'RFI-048', subject: 'Fire dampers at L2 corridor duct penetrations', ref: 'M-202', court: 'MEP engineer', from: 'Ana Ruiz, mechanical', asked: workday(-4, 9), due: workday(2, 17), status: 'Open', question: 'The corridor wall is shown as 1-hour rated on A-201 but not on M-202. Confirm dampers are required at the six duct penetrations.', answer: '', cost: 0, days: 0, code: '', ce: '' },
      { id: 'RFI-049', subject: 'Ceiling height at L4 imaging suite with duct main', ref: 'A-704, M-404', court: 'Architect', from: 'Ana Ruiz, mechanical', asked: workday(-2, 14), due: workday(4, 17), status: 'Open', question: 'The 900 mm duct main leaves 2.55 m clear where 2.70 m is required for the imaging equipment. Can the main reroute through the corridor, or can the ceiling drop?', answer: '', cost: 0, days: 0, code: '', ce: '' },
      { id: 'RFI-050', subject: 'Waterproofing termination at the L1 terrace planters', ref: 'A-512', court: 'Architect', from: 'Bea Lindholm, roofing', asked: workday(-1, 11), due: workday(6, 17), status: 'Open', question: 'Detail 7/A-512 ends the membrane at the planter lip. Should it lap up the inside face of the planter wall to the coping?', answer: '', cost: 0, days: 0, code: '', ce: '' },
      { id: 'RFI-045', subject: 'Substitute roofing membrane: equal product, shorter lead time', ref: '07 52 00', court: 'Trestle (GC)', from: 'Bea Lindholm, roofing', asked: workday(-21, 9), due: workday(-14, 17), status: 'Answered', question: 'The specified membrane has a 14-week lead time. Will the design team accept the equal product submitted, with a credit?', answer: 'Accepted as equal. Provide the manufacturer warranty letter with the submittal.', cost: -6200, days: 0, code: '07', ce: 'CE-012' },
      { id: 'RFI-044', subject: 'Rebar lap length at podium columns', ref: 'S-201', court: 'Trestle (GC)', from: 'Marco Díaz, concrete', asked: workday(-26, 8), due: workday(-21, 17), status: 'Closed', question: 'Schedule shows 40 bar diameters; general notes say 50. Which governs?', answer: 'Use 50 bar diameters as in the general notes.', cost: 0, days: 0, code: '', ce: '' },
      { id: 'RFI-041', subject: 'Steel lintels at L1 openings not shown on structural drawings', ref: 'A-301, S-101', court: 'Trestle (GC)', from: 'Owen Pryce, curtain wall foreman', asked: workday(-40, 8), due: workday(-33, 17), status: 'Closed', question: 'Masonry openings at the L1 north elevation need lintels. None are scheduled.', answer: 'Provide L-angle lintels per the attached sketch SK-12.', cost: 9400, days: 1, code: '05', ce: 'CE-011' },
    ],
    changes: [
      { id: 'CE-011', title: 'Steel lintels at L1 openings', code: '05', amount: 9400, source: 'RFI-041', status: 'Approved', funding: 'Owner change order', at: day(-30) },
      { id: 'CE-012', title: 'Roofing membrane substitution credit', code: '07', amount: -6200, source: 'RFI-045', status: 'Approved', funding: 'Owner change order', at: day(-12) },
      { id: 'CE-013', title: 'Owner request: nurse call rough-in on L5', code: '26', amount: 22600, source: 'Owner letter 14', status: 'Pending', funding: '', at: day(-6) },
      { id: 'CE-014', title: 'Upsized condensate drains at rooftop units', code: '22', amount: 3900, source: 'Site', status: 'Pending', funding: '', at: day(-3) },
    ],
    submittals: [
      { id: 'SUB-031', title: 'Curtain wall shop drawings, east and south', spec: '08 44 13', stage: 'Under review', reviewer: 'Lindqvist Moran Architects', due: workday(1, 17), lead: '12 weeks after approval' },
      { id: 'SUB-034', title: 'Rooftop units, product data', spec: '23 74 13', stage: 'Under review', reviewer: 'MEP engineer', due: workday(3, 17), lead: '10 weeks' },
      { id: 'SUB-033', title: 'Elevator cab finishes', spec: '14 21 00', stage: 'Submitted', reviewer: 'Lindqvist Moran Architects', due: workday(8, 17), lead: '6 weeks' },
      { id: 'SUB-035', title: 'Roofing membrane, equal product and warranty', spec: '07 52 00', stage: 'Submitted', reviewer: 'Lindqvist Moran Architects', due: workday(6, 17), lead: '3 weeks' },
      { id: 'SUB-036', title: 'Door hardware schedule', spec: '08 71 00', stage: 'Preparing', reviewer: 'Lindqvist Moran Architects', due: workday(10, 17), lead: '8 weeks' },
      { id: 'SUB-037', title: 'Interior paint colours and samples', spec: '09 91 23', stage: 'Preparing', reviewer: 'Owner', due: workday(15, 17), lead: '2 weeks' },
      { id: 'SUB-030', title: 'Fire sprinkler layout, L1 to L3', spec: '21 13 13', stage: 'Revise and resubmit', reviewer: 'MEP engineer', due: workday(2, 17), lead: '4 weeks', note: 'Head spacing exceeds 4.6 m at the L2 lobby. Revise and resubmit.' },
      { id: 'SUB-032', title: 'Rebar shop drawings, L4 deck', spec: '03 21 00', stage: 'Approved', reviewer: 'Structural engineer', due: workday(-4, 17), lead: '2 weeks' },
      { id: 'SUB-029', title: 'Structural steel connections, L4 to roof', spec: '05 12 00', stage: 'Approved', reviewer: 'Structural engineer', due: workday(-9, 17), lead: '5 weeks' },
    ],
    logs: [
      { id: 'DL-139', date: workday(-1, 16), weather: 'Overcast', high: 14, crew: 46, trades: 'Concrete, Steel, MEP rough-in, Labour', work: 'Stressed the L4 deck tendons, bays 1 to 3. Steel erected to L5 on gridlines A to B. Plumbing risers L1 to L2.', delays: '', author: 'Kenji Watanabe' },
      { id: 'DL-138', date: workday(-2, 16), weather: 'Rain', high: 11, crew: 31, trades: 'Steel, MEP rough-in, Labour', work: 'Steel bolting at L4. Electrical sleeves set for the L4 pour. Pour moved to Thursday.', delays: 'Rain stopped the L4 deck pour: 1 day.', author: 'Kenji Watanabe' },
      { id: 'DL-137', date: workday(-3, 16), weather: 'Clear', high: 17, crew: 52, trades: 'Concrete, Steel, Curtain wall, MEP rough-in, Labour', work: 'L4 deck rebar placed and inspected. Curtain wall anchors laid out at L2 and L3. Clash found at gridline C, RFI-047 raised.', delays: 'Curtain wall anchors at L3 gridline C on hold for RFI-047.', author: 'Kenji Watanabe' },
      { id: 'DL-136', date: workday(-4, 16), weather: 'Clear', high: 18, crew: 49, trades: 'Concrete, Steel, MEP rough-in, Labour', work: 'L4 deck formwork complete. Duct mains hung at L2.', delays: '', author: 'Kenji Watanabe' },
      { id: 'DL-135', date: workday(-5, 16), weather: 'Windy', high: 15, crew: 44, trades: 'Concrete, Steel, Labour', work: 'Crane down 2 hours for wind. L4 formwork, east half.', delays: 'Wind over 50 km/h: crane stood down 2 hours.', author: 'Kenji Watanabe' },
      { id: 'DL-134', date: workday(-6, 16), weather: 'Overcast', high: 13, crew: 47, trades: 'Concrete, Steel, MEP rough-in, Labour', work: 'Stripped L3 shores, bays 4 to 6. Steel to L4 on gridlines C to D.', delays: '', author: 'Kenji Watanabe' },
    ],
    milestones: [
      { name: 'L4 deck pour', date: workday(2, 7), status: 'At risk' },
      { name: 'Curtain wall starts, L2', date: workday(9, 7), status: 'At risk' },
      { name: 'Steel topped out', date: workday(16, 7), status: 'On track' },
      { name: 'Dry-in', date: day(68), status: 'On track' },
      { name: 'Substantial completion', date: day(238), status: 'On track' },
    ],
    __seq: 50,
  };
}
