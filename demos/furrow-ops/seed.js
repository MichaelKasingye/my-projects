// Furrow Ops: a fictional mixed arable farm. Fields are drawn on an 800 x 480 schematic; machines run jobs along pass patterns.
import { day, minutesAgo } from '../../assets/js/core/seed.js';

export const YARD = [70, 250];
/** box: the workable rectangle inside the field, used to lay out passes. */
export const FIELDS = [
  { id: 'long-acre', name: 'Long Acre', crop: 'Winter wheat', ha: 42.0, poly: [[180, 40], [470, 30], [480, 200], [190, 215]], box: [200, 50, 460, 195], gate: [190, 130] },
  { id: 'mill', name: 'Mill Field', crop: 'Spring barley', ha: 18.6, poly: [[500, 40], [690, 50], [680, 180], [505, 190]], box: [515, 60, 670, 175], gate: [505, 120] },
  { id: 'brook', name: 'Brook Piece', crop: 'Oilseed rape', ha: 31.2, poly: [[200, 260], [440, 250], [455, 440], [210, 450]], box: [220, 270, 435, 430], gate: [205, 300] },
  { id: 'top', name: 'Top Ground', crop: 'Winter beans', ha: 26.4, poly: [[480, 230], [740, 220], [750, 420], [490, 430]], box: [500, 245, 730, 410], gate: [485, 300] },
  { id: 'church', name: 'Church Close', crop: 'Grass ley', ha: 12.1, poly: [[30, 330], [170, 320], [175, 450], [35, 455]], box: [45, 340, 160, 440], gate: [100, 325] },
];

export const OPS = {
  Spraying: { kinds: ['Sprayer'], rate: 'l/ha' },
  Drilling: { kinds: ['Tractor'], rate: 'kg/ha' },
  Fertiliser: { kinds: ['Tractor'], rate: 'kg/ha' },
  Tillage: { kinds: ['Tractor'], rate: '' },
  Harvest: { kinds: ['Combine'], rate: '' },
};

/** Spray products with their label rate range (l/ha) and the crops they are approved on. */
export const PRODUCTS = [
  { id: 'fungicide', name: 'Verdant 250 fungicide', min: 0.5, max: 1.0, crops: ['Winter wheat', 'Spring barley'] },
  { id: 'herbicide', name: 'Clearfield 40 herbicide', min: 1.5, max: 3.0, crops: ['Winter wheat', 'Winter beans', 'Oilseed rape'] },
  { id: 'aphicide', name: 'Shieldline aphicide', min: 0.2, max: 0.3, crops: ['Oilseed rape', 'Winter beans'] },
];

export const OPERATORS = ['Owen Rees', 'Siân Morgan', 'Dewi Pugh', 'Martha Lloyd'];

export function seed() {
  return {
    machines: [
      { id: 'TR-11', kind: 'Tractor', model: '180 hp tractor + 6 m drill', fuel: 64, hours: 4812, state: 'Working', operator: 'Owen Rees' },
      { id: 'CB-02', kind: 'Combine', model: '9 m combine', fuel: 48, hours: 2230, state: 'Working', operator: 'Dewi Pugh' },
      { id: 'SP-04', kind: 'Sprayer', model: '36 m self-propelled sprayer', fuel: 81, hours: 1590, state: 'Idle', operator: '' },
      { id: 'TR-07', kind: 'Tractor', model: '240 hp tractor', fuel: 14, hours: 6633, state: 'Idle', operator: '' },
      { id: 'SP-09', kind: 'Sprayer', model: '24 m trailed sprayer', fuel: 0, hours: 3104, state: 'Workshop', operator: '', note: 'Boom section valve replaced; back Thursday' },
    ],
    jobs: [
      { id: 'JB-301', field: 'mill', op: 'Drilling', machine: 'TR-11', operator: 'Owen Rees', product: 'Spring barley seed', rate: 160, startedAt: minutesAgo(1), duration: 900, status: 'In progress' },
      { id: 'JB-302', field: 'brook', op: 'Harvest', machine: 'CB-02', operator: 'Dewi Pugh', product: '', rate: 0, startedAt: minutesAgo(2), duration: 1200, status: 'In progress' },
    ],
    log: [
      { id: 'OP-1180', date: day(-1, 15), field: 'top', op: 'Spraying', machine: 'SP-04', operator: 'Siân Morgan', product: 'Clearfield 40 herbicide', rate: 2.0, area: 26.4, overlap: 2.8, minutes: 96 },
      { id: 'OP-1179', date: day(-1, 9), field: 'long-acre', op: 'Fertiliser', machine: 'TR-07', operator: 'Martha Lloyd', product: 'Ammonium nitrate', rate: 180, area: 42.0, overlap: 4.1, minutes: 142 },
      { id: 'OP-1176', date: day(-2, 14), field: 'church', op: 'Tillage', machine: 'TR-07', operator: 'Owen Rees', product: '', rate: 0, area: 12.1, overlap: 6.0, minutes: 71 },
      { id: 'OP-1172', date: day(-3, 10), field: 'brook', op: 'Spraying', machine: 'SP-09', operator: 'Siân Morgan', product: 'Shieldline aphicide', rate: 0.25, area: 31.2, overlap: 3.4, minutes: 118 },
      { id: 'OP-1169', date: day(-4, 11), field: 'mill', op: 'Tillage', machine: 'TR-11', operator: 'Owen Rees', product: '', rate: 0, area: 18.6, overlap: 5.2, minutes: 64 },
      { id: 'OP-1166', date: day(-6, 8), field: 'long-acre', op: 'Spraying', machine: 'SP-04', operator: 'Siân Morgan', product: 'Verdant 250 fungicide', rate: 0.8, area: 42.0, overlap: 3.0, minutes: 151 },
    ],
    alarms: [],
    weather: { wind: 9, gust: 14, rainIn: 7 },
    __seq: 1180,
  };
}
