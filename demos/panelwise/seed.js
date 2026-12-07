// Panelwise: fictional motor claims with customer photos, scripted per-panel detections and past outcomes for the performance view.
import { hoursAgo, day } from '../../assets/js/core/seed.js';

export const RATES = { labour: 62, paint: 48, materials: 38 };
export const DEDUCTIBLE = 500;
export const ANGLES = ['Front', 'Front left', 'Left', 'Rear left', 'Rear', 'Rear right', 'Right', 'Front right'];

/** Panel catalogue: part price and hours. Shape is drawn on a 260 x 520 top-down outline, nose up. */
export const PANELS = {
  'front-bumper': { label: 'Front bumper', part: 420, repairH: 1.5, replaceH: 1.2, paintH: 2.0, shape: { x: 62, y: 26, w: 136, h: 24, r: 12 } },
  hood: { label: 'Hood', part: 610, repairH: 2.5, replaceH: 1.0, paintH: 3.0, shape: { x: 66, y: 54, w: 128, h: 100, r: 6 } },
  roof: { label: 'Roof', part: 980, repairH: 4.0, replaceH: 9.0, paintH: 3.5, shape: { x: 72, y: 208, w: 116, h: 116, r: 6 } },
  trunk: { label: 'Trunk lid', part: 540, repairH: 2.0, replaceH: 1.0, paintH: 2.8, shape: { x: 66, y: 370, w: 128, h: 78, r: 6 } },
  'rear-bumper': { label: 'Rear bumper', part: 390, repairH: 1.5, replaceH: 1.2, paintH: 2.0, shape: { x: 62, y: 452, w: 136, h: 24, r: 12 } },
  'lf-fender': { label: 'Left front fender', part: 290, repairH: 1.8, replaceH: 1.5, paintH: 2.2, shape: { x: 34, y: 58, w: 28, h: 110, r: 4 } },
  'lf-door': { label: 'Left front door', part: 760, repairH: 2.2, replaceH: 2.5, paintH: 2.6, shape: { x: 34, y: 172, w: 28, h: 100, r: 4 } },
  'lr-door': { label: 'Left rear door', part: 720, repairH: 2.4, replaceH: 2.5, paintH: 2.6, shape: { x: 34, y: 276, w: 28, h: 92, r: 4 } },
  'lr-quarter': { label: 'Left rear quarter', part: 880, repairH: 2.6, replaceH: 8.0, paintH: 2.6, shape: { x: 34, y: 372, w: 28, h: 80, r: 4 } },
  'rf-fender': { label: 'Right front fender', part: 290, repairH: 1.8, replaceH: 1.5, paintH: 2.2, shape: { x: 198, y: 58, w: 28, h: 110, r: 4 } },
  'rf-door': { label: 'Right front door', part: 760, repairH: 2.2, replaceH: 2.5, paintH: 2.6, shape: { x: 198, y: 172, w: 28, h: 100, r: 4 } },
  'rr-door': { label: 'Right rear door', part: 720, repairH: 2.4, replaceH: 2.5, paintH: 2.6, shape: { x: 198, y: 276, w: 28, h: 92, r: 4 } },
  'rr-quarter': { label: 'Right rear quarter', part: 880, repairH: 2.6, replaceH: 8.0, paintH: 2.6, shape: { x: 198, y: 372, w: 28, h: 80, r: 4 } },
  'l-mirror': { label: 'Left mirror', part: 185, repairH: 0, replaceH: 0.6, paintH: 0.5, shape: { x: 12, y: 176, w: 22, h: 16, r: 3 } },
  'r-mirror': { label: 'Right mirror', part: 185, repairH: 0, replaceH: 0.6, paintH: 0.5, shape: { x: 226, y: 176, w: 22, h: 16, r: 3 } },
};

/** Scripted detections per claim: what the simulated model "sees" in the photos. */
export const DETECTIONS = {
  'MC-2087': [
    { panel: 'front-bumper', damage: 'Scratch, 14 cm', severity: 1, confidence: 0.94, suggest: 'Repair', why: 'Surface scratch through clear coat only.' },
    { panel: 'lf-door', damage: 'Dent, 9 cm', severity: 2, confidence: 0.91, suggest: 'Repair', why: 'Single dent away from edges; paintless repair not possible because paint is cracked.' },
    { panel: 'lr-door', damage: 'Crease, 31 cm', severity: 3, confidence: 0.71, suggest: 'Repair', why: 'Crease crosses the body line. Repair is possible but borderline; replace is common at this length.' },
    { panel: 'l-mirror', damage: 'Housing cracked', severity: 2, confidence: 0.97, suggest: 'Replace', why: 'Mirror housings are not repaired.' },
  ],
  'MC-2093': [
    { panel: 'rear-bumper', damage: 'Split, 20 cm', severity: 3, confidence: 0.93, suggest: 'Replace', why: 'Split plastic cannot be repaired to standard.' },
    { panel: 'trunk', damage: 'Dent, 6 cm', severity: 1, confidence: 0.86, suggest: 'Repair', why: 'Shallow dent near the lock.' },
  ],
  'MC-2096': [
    { panel: 'hood', damage: 'Hail dents, 40+', severity: 2, confidence: 0.89, suggest: 'Repair', why: 'Many small dents; paintless repair across the panel.' },
    { panel: 'roof', damage: 'Hail dents, 60+', severity: 2, confidence: 0.9, suggest: 'Repair', why: 'Many small dents; paintless repair across the panel.' },
    { panel: 'trunk', damage: 'Hail dents, 25', severity: 1, confidence: 0.88, suggest: 'Repair', why: 'Few shallow dents.' },
  ],
};

const veh = (year, make, model, colour, plate, value) => ({ year, make, model, colour, plate, value });

export function seed() {
  return {
    claims: [
      { id: 'MC-2087', holder: 'Daniel Achebe', vehicle: veh(2021, 'Kestrel', 'Arc hatchback', 'Silver', 'KXP 482', 18400), incident: 'Sideswiped by a reversing van in a supermarket parking lot.', reported: hoursAgo(3), photos: 8, status: 'New', decisions: {} },
      { id: 'MC-2093', holder: 'Sanne de Vries', vehicle: veh(2019, 'Norvik', 'Five estate', 'Blue', 'NRV 118', 14200), incident: 'Rear-ended at a junction at low speed.', reported: hoursAgo(5), photos: 8, status: 'New', decisions: {} },
      { id: 'MC-2096', holder: 'Kenji Watanabe', vehicle: veh(2022, 'Calder', 'Sport SUV', 'White', 'CLD 905', 31500), incident: 'Hail storm while parked outside.', reported: hoursAgo(8), photos: 8, status: 'Assessed', assessedAt: hoursAgo(7), decisions: {} },
      { id: 'MC-2098', holder: 'Fatima Al-Sayed', vehicle: veh(2016, 'Kestrel', 'Arc saloon', 'Red', 'KXP 220', 7100), incident: 'Front-end collision, airbags deployed.', reported: hoursAgo(2), photos: 5, status: 'Photos missing', decisions: {} },
      { id: 'MC-2071', holder: 'Hugo Lambert', vehicle: veh(2020, 'Norvik', 'Three hatch', 'Grey', 'NRV 774', 12900), incident: 'Door dent from a shopping trolley.', reported: day(-3), photos: 8, status: 'Approved', decisions: {}, total: 742, minutes: 9, changed: false, approvedAt: day(-3, 11) },
      { id: 'MC-2074', holder: 'Grace Mensah', vehicle: veh(2018, 'Calder', 'City', 'Black', 'CLD 311', 8800), incident: 'Bumper scraped on a bollard.', reported: day(-3), photos: 8, status: 'Approved', decisions: {}, total: 655, minutes: 14, changed: false, approvedAt: day(-3, 15) },
      { id: 'MC-2078', holder: 'Pavel Horak', vehicle: veh(2023, 'Kestrel', 'Arc hatchback', 'White', 'KXP 931', 21600), incident: 'Side impact at a roundabout.', reported: day(-2), photos: 8, status: 'Approved', decisions: {}, total: 3410, minutes: 22, changed: true, approvedAt: day(-2, 13) },
      { id: 'MC-2080', holder: 'Elif Yilmaz', vehicle: veh(2015, 'Norvik', 'Five estate', 'Green', 'NRV 052', 7400), incident: 'Tree branch fell on the roof.', reported: day(-2), photos: 8, status: 'Inspection', decisions: {}, total: 4120, minutes: 17, changed: false },
      { id: 'MC-2083', holder: 'Wei Zhang', vehicle: veh(2021, 'Calder', 'Sport SUV', 'Blue', 'CLD 640', 29800), incident: 'Mirror clipped by a passing truck.', reported: day(-1), photos: 8, status: 'Approved', decisions: {}, total: 268, minutes: 6, changed: false, approvedAt: day(-1, 10) },
      { id: 'MC-2085', holder: 'Tunde Bakare', vehicle: veh(2017, 'Kestrel', 'Arc saloon', 'Silver', 'KXP 518', 9300), incident: 'Reversed into a post.', reported: day(-1), photos: 8, status: 'Approved', decisions: {}, total: 1190, minutes: 11, changed: true, approvedAt: day(-1, 16) },
    ],
    __seq: 100,
  };
}
