// Snaglist: one fictional contractor's snagging at Wharfside Court, a three-storey block of 18 flats, twelve days before
// handover. Snags pinned on each level's plan, six trades, and the apartments they belong to. Deterministic.
import { day } from '../../assets/js/core/seed.js';

export const PROJECT = { name: 'Wharfside Court', contractor: 'Bello & Marsh Construction', client: 'Wharfside Homes', handover: day(12, 10) };
export const LEVELS = ['Level 1', 'Level 2', 'Level 3'];
export const TRADES = [
  { name: 'Joinery', company: 'Hartwell Joinery', contact: 'Dev Hartwell' },
  { name: 'Drylining', company: 'Corran Drylining', contact: 'Aine Corran' },
  { name: 'Electrical', company: 'Brightline Electrical', contact: 'Sam Okoro' },
  { name: 'Decorating', company: 'Tessa Ward Decorators', contact: 'Tessa Ward' },
  { name: 'Plumbing', company: 'Fenwick Plumbing', contact: 'Rhys Fenwick' },
  { name: 'Flooring', company: 'Oakfield Flooring', contact: 'Lena Brandt' },
];
/** The subcontractor persona works for this trade. */
export const MY_TRADE = 'Joinery';

/** Plan geometry, 800 x 500 drawing units: three flats north of the corridor, three south, stair and lift core east. */
export const ROOMS = [
  { n: '01', x: 40, y: 40, w: 213, h: 180 }, { n: '02', x: 253, y: 40, w: 214, h: 180 }, { n: '03', x: 467, y: 40, w: 213, h: 180 },
  { n: '04', x: 40, y: 280, w: 213, h: 180 }, { n: '05', x: 253, y: 280, w: 214, h: 180 }, { n: '06', x: 467, y: 280, w: 213, h: 180 },
];
export const levelNo = (level) => level.replace('Level ', '');
/** Where a pin sits: a flat, the corridor, or the stair core. */
export function locate(level, x, y) {
  const r = ROOMS.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  if (r) return `Apt ${levelNo(level)}.${r.n}`;
  if (x >= 680 && x <= 760 && y >= 40 && y <= 460) return 'Stair core';
  if (y >= 220 && y < 280 && x >= 40) return `Level ${levelNo(level)} corridor`;
  return 'Outside the building line';
}

/** A pin position inside a flat's living room, bedroom, bathroom or entrance hall, or in the corridor or stair core. */
export function spot(flat, room, k = 0) {
  const dx = ((k % 3) - 1) * 26;
  if (flat === 'corr') return [150 + ((k * 97) % 460), 250];
  if (flat === 'stair') return [720, 120 + ((k * 53) % 180)];
  const r = ROOMS.find((q) => q.n === flat);
  const north = r.y < 220; const px = r.x + r.w * 0.55;
  const at = {
    living: [(r.x + px) / 2 + dx, north ? r.y + 70 : r.y + r.h - 45],
    bed: [(px + r.x + r.w) / 2 + dx, north ? r.y + 80 : r.y + r.h - 70],
    bath: [r.x + r.w - 16, north ? r.y + r.h - 22 : r.y + 50],
    hall: [r.x + 35, north ? r.y + r.h - 22 : r.y + 50],
  }[room];
  return at.map(Math.round);
}

// [id, level, flat or area, room, title, exactly where, trade, status, raised days ago, priority]
const ROWS = [
  [2001, 1, '01', 'hall', 'Front door does not latch', 'Entrance door', 'Joinery', 'Verified', 19, 'High'],
  [2003, 1, '02', 'living', 'Scuffed skirting', 'Living room, west wall', 'Decorating', 'Verified', 18, 'Low'],
  [2004, 1, '03', 'living', 'Kitchen tap drips', 'Kitchen sink', 'Plumbing', 'Verified', 18, 'Normal'],
  [2006, 1, '04', 'bath', 'Cracked tile at shower tray', 'Shower', 'Flooring', 'Fixed', 17, 'Normal'],
  [2008, 1, 'corr', '', 'Emergency light not working', 'By flat 1.02', 'Electrical', 'Verified', 16, 'High'],
  [2009, 1, '06', 'bed', 'Wardrobe door misaligned', 'Wardrobe', 'Joinery', 'Open', 15, 'Normal'],
  [2011, 1, 'stair', '', 'Handrail bracket loose', 'Flight 1', 'Joinery', 'Fixed', 14, 'High'],
  [2013, 1, '05', 'bed', 'Socket faceplate cracked', 'Bed wall', 'Electrical', 'Open', 13, 'Normal'],
  [2015, 2, '01', 'bed', 'Ceiling crack over window', 'Bedroom window', 'Drylining', 'Verified', 12, 'Normal'],
  [2017, 2, '02', 'hall', 'Paint runs on door frame', 'Entrance door frame', 'Decorating', 'Fixed', 11, 'Low'],
  [2019, 2, '03', 'bath', 'Shower screen seal missing', 'Shower', 'Plumbing', 'Open', 11, 'Normal'],
  [2021, 2, '05', 'living', 'Floor squeaks', 'By the balcony door', 'Flooring', 'Open', 10, 'Low'],
  [2022, 2, '06', 'living', 'Extractor fan noisy', 'Kitchen', 'Electrical', 'Fixed', 10, 'Normal'],
  [2024, 2, '04', 'living', 'Kitchen unit door sags', 'Kitchen, wall unit 3', 'Joinery', 'Open', 9, 'Normal'],
  [2026, 2, '01', 'hall', 'Bedroom door rubs on floor', 'Bedroom door', 'Joinery', 'Open', 9, 'Normal'],
  [2029, 2, 'stair', '', 'Stair core paint patchy', 'Landing 2', 'Decorating', 'Verified', 8, 'Low'],
  [2031, 2, '05', 'bed', 'Radiator valve weeps', 'Under the window', 'Plumbing', 'Open', 7, 'High'],
  [2033, 2, '02', 'living', 'Window board chipped', 'Living room window', 'Joinery', 'Fixed', 6, 'Low'],
  [2035, 2, '01', 'bed', 'Socket not live', 'Bed wall', 'Electrical', 'Open', 5, 'High'],
  [2038, 2, 'corr', '', 'Corridor ceiling board joint visible', 'By the lift', 'Drylining', 'Fixed', 4, 'Low'],
  [2039, 3, '01', 'hall', 'Loft hatch does not close', 'Hall ceiling', 'Joinery', 'Open', 4, 'Normal'],
  [2040, 3, '05', 'bath', 'Bath panel loose', 'Bath', 'Joinery', 'Open', 3, 'Low'],
  [2034, 3, '03', 'hall', 'Light switch not level', 'Entrance hall', 'Electrical', 'Fixed', 6, 'Low'],
  [2036, 3, '06', 'bed', 'Damp patch under window', 'Bedroom window', 'Drylining', 'Open', 5, 'High'],
  [2037, 3, 'corr', '', 'Fire door closer too fast', 'Corridor fire door', 'Joinery', 'Open', 4, 'High'],
  [2030, 3, '04', 'bath', 'Grout missing behind basin', 'Basin', 'Flooring', 'Fixed', 7, 'Low'],
  [2027, 3, '02', 'living', 'Wall paint missed behind radiator', 'Living room', 'Decorating', 'Open', 8, 'Low'],
];

export function seed() {
  return {
    __seq: 2040,
    snags: ROWS.map(([n, lv, flat, room, title, where, trade, status, ago, priority], k) => {
      const level = `Level ${lv}`;
      const [x, y] = spot(flat, room, k);
      return {
        id: `S-${n}`, level, x, y, title, where, trade, status, priority, location: locate(level, x, y),
        at: day(-ago, 9 + (n % 7)), by: 'Olusegun Bello',
        fixedAt: status !== 'Open' ? day(-Math.max(1, ago - 3), 15) : '',
        verifiedAt: status === 'Verified' ? day(-Math.max(1, ago - 5), 11) : '',
      };
    }),
    sent: {},
  };
}
