// Brigade POS seed: Friday service at a fictional bistro (Halyard Kitchen). Twelve tables and three bar seats; open
// checks at different points of the meal; kitchen tickets already on the rail with their fire times; and the evening's
// closed checks and bumped tickets that Sales averages. Duck is down to its last two portions.
import { minutesAgo } from '../../assets/js/core/seed.js';

export const VENUE = 'Halyard Kitchen';
export const STATIONS = ['Grill', 'Sauté', 'Cold', 'Pastry'];
export const COURSES = { 1: 'Starters', 2: 'Mains', 3: 'Desserts' };

export const TABLES = [
  ...[['T1', 2], ['T2', 2], ['T3', 2], ['T4', 4], ['T5', 4], ['T6', 4]].map(([id, seats], i) => ({ id, name: id, seats, col: i + 1, row: 1 })),
  ...[['T7', 4], ['T8', 4], ['T9', 2], ['T10', 6], ['T11', 6], ['T12', 4]].map(([id, seats], i) => ({ id, name: id, seats, col: i + 1, row: 2 })),
  ...['B1', 'B2', 'B3'].map((id, i) => ({ id, name: `Bar ${i + 1}`, seats: 1, col: i + 1, row: 3, bar: true })),
];

export const MENU = [
  { id: 'burrata', name: 'Burrata', price: 14, course: 1, station: 'Cold' },
  { id: 'beetroot', name: 'Beetroot salad', price: 11, course: 1, station: 'Cold' },
  { id: 'crudo', name: 'Bream crudo', price: 15, course: 1, station: 'Cold' },
  { id: 'squid', name: 'Squid fritti', price: 13, course: 1, station: 'Sauté' },
  { id: 'duck', name: 'Duck breast', price: 28, course: 2, station: 'Grill' },
  { id: 'hanger', name: 'Hanger steak', price: 31, course: 2, station: 'Grill' },
  { id: 'lamb', name: 'Lamb rump', price: 30, course: 2, station: 'Grill' },
  { id: 'burger', name: 'Burger', price: 19, course: 2, station: 'Grill' },
  { id: 'hake', name: 'Hake, mussels', price: 26, course: 2, station: 'Sauté' },
  { id: 'risotto', name: 'Mushroom risotto', price: 22, course: 2, station: 'Sauté' },
  { id: 'tart', name: 'Chocolate tart', price: 10, course: 3, station: 'Pastry' },
  { id: 'panna', name: 'Panna cotta', price: 9, course: 3, station: 'Pastry' },
  { id: 'cheese', name: 'Cheese plate', price: 13, course: 3, station: 'Cold' },
];

let n = 0;
const line = (item, state, course) => ({ id: `L-${++n}`, item, course: course || MENU.find((m) => m.id === item).course, state });

export const seed = () => {
  n = 0;
  const t7 = [line('burrata', 'served'), line('squid', 'served'), line('hanger', 'fired'), line('hanger', 'fired'), line('tart', 'held'), line('tart', 'held')];
  const t3 = [line('crudo', 'served'), line('lamb', 'fired'), line('hake', 'fired')];
  const t10 = [line('burrata', 'fired'), line('burrata', 'fired'), line('beetroot', 'fired'), line('hanger', 'held'), line('risotto', 'held'), line('lamb', 'held')];
  const t5 = [line('squid', 'held'), line('beetroot', 'held'), line('duck', 'held')];
  const t9 = [line('crudo', 'served'), line('hake', 'served'), line('risotto', 'served'), line('panna', 'served')];
  const b2 = [line('burger', 'fired')];
  const ids = (ls, item) => ls.filter((l) => l.item === item).map((l) => l.id);
  return {
    left: { duck: 2, crudo: 6 },
    checks: [
      { id: 'C-41', table: 'T7', covers: 4, seatedAt: minutesAgo(48), server: 'Marisol Vega', lines: t7, closed: false },
      { id: 'C-42', table: 'T3', covers: 2, seatedAt: minutesAgo(35), server: 'Marisol Vega', lines: t3, closed: false },
      { id: 'C-43', table: 'T10', covers: 5, seatedAt: minutesAgo(20), server: 'Jun Park', lines: t10, closed: false },
      { id: 'C-44', table: 'T5', covers: 3, seatedAt: minutesAgo(12), server: 'Marisol Vega', lines: t5, closed: false },
      { id: 'C-45', table: 'T9', covers: 2, seatedAt: minutesAgo(70), server: 'Jun Park', lines: t9, closed: false },
      { id: 'C-46', table: 'B2', covers: 1, seatedAt: minutesAgo(9), server: 'Jun Park', lines: b2, closed: false },
      // closed earlier this evening
      ...[[150, 2, 96], [145, 4, 212], [130, 3, 141], [120, 2, 88], [110, 6, 305], [100, 2, 102], [95, 4, 176], [85, 3, 128], [75, 1, 41]].map(([m, covers, total], i) => ({
        id: `C-${32 + i}`, table: ['T1', 'T4', 'T6', 'T2', 'T11', 'T9', 'T8', 'T5', 'B1'][i], covers, seatedAt: minutesAgo(m), server: i % 2 ? 'Jun Park' : 'Marisol Vega', lines: [], closed: true, closedAt: minutesAgo(m - 65), total, tip: Math.round(total * 0.12),
      })),
    ],
    ticketNo: 288,
    tickets: [
      { no: 284, check: 'C-41', table: 'T7', course: 2, station: 'Grill', lines: ids(t7, 'hanger'), firedAt: minutesAgo(6.2), bumpedAt: null },
      { no: 285, check: 'C-42', table: 'T3', course: 2, station: 'Grill', lines: ids(t3, 'lamb'), firedAt: minutesAgo(4.67), bumpedAt: null },
      { no: 286, check: 'C-42', table: 'T3', course: 2, station: 'Sauté', lines: ids(t3, 'hake'), firedAt: minutesAgo(4.67), bumpedAt: null },
      { no: 287, check: 'C-43', table: 'T10', course: 1, station: 'Cold', lines: [...ids(t10, 'burrata'), ...ids(t10, 'beetroot')], firedAt: minutesAgo(2.5), bumpedAt: null },
      { no: 288, check: 'C-46', table: 'B2', course: 2, station: 'Grill', lines: ids(b2, 'burger'), firedAt: minutesAgo(0.35), bumpedAt: null },
      // bumped earlier tonight: [station, course, minutes on the rail]
      ...[['Grill', 2, 13], ['Grill', 2, 16], ['Sauté', 2, 12], ['Grill', 2, 15], ['Sauté', 2, 14], ['Cold', 1, 6], ['Cold', 1, 7], ['Sauté', 1, 9], ['Pastry', 3, 5], ['Pastry', 3, 6], ['Grill', 2, 14], ['Cold', 3, 4]].map(([station, course, mins], i) => ({
        no: 260 + i, check: '', table: '', course, station, lines: [], firedAt: minutesAgo(150 - i * 9), bumpedAt: minutesAgo(150 - i * 9 - mins),
      })),
    ],
    __seq: 46,
  };
};
