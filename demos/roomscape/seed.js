// Roomscape seed: Flat 3, 18 Corsham Road, a fictional two-bedroom flat drawn in metres (x east, y south, origin at the
// north-west corner). Rooms are rectangles; doors sit on shared walls; fixtures sit on a wall at an offset measured from
// the room's west (north and south walls) or north (east and west walls) corner. Tags and measurements live in state.
export const PROPERTY = { name: 'Flat 3, 18 Corsham Road', agent: 'Hana Okafor, Lowther & Pike', floor: 'Second floor', tenure: 'Leasehold, 112 years', price: '£415,000' };

export const ROOMS = [
  { id: 'living', name: 'Living room', kind: 'Living', x: 0, y: 0, w: 6, h: 4.1, ceiling: 2.7, blurb: 'Two sash windows onto Corsham Road; original fireplace.' },
  { id: 'kitchen', name: 'Kitchen', kind: 'Living', x: 6, y: 0, w: 3.5, h: 3.2, ceiling: 2.7, blurb: 'Fitted 2024: induction hob, built-in oven, dishwasher.' },
  { id: 'hall', name: 'Hall', kind: 'Circulation', x: 6, y: 3.2, w: 1.5, h: 4.35, ceiling: 2.7, blurb: 'Entrance hall with fuse box and video entry.' },
  { id: 'bath', name: 'Bathroom', kind: 'Wet room', x: 7.5, y: 3.2, w: 2, h: 2.7, ceiling: 2.4, blurb: 'Walk-in shower, basin and WC; window to the lightwell.' },
  { id: 'store', name: 'Storage', kind: 'Circulation', x: 7.5, y: 5.9, w: 2, h: 1.65, ceiling: 2.4, blurb: 'Walk-in cupboard with the boiler.' },
  { id: 'bed1', name: 'Bedroom 1', kind: 'Bedroom', x: 0, y: 4.1, w: 4, h: 3.45, ceiling: 2.7, blurb: 'Double bedroom over the garden; full-height wardrobe.' },
  { id: 'study', name: 'Study', kind: 'Bedroom', x: 4, y: 4.1, w: 2, h: 3.45, ceiling: 2.7, blurb: 'Single bedroom or study over the garden.' },
];

// Doors: on a horizontal wall (h) at y, spanning x..x+w; on a vertical wall (v) at x, spanning y..y+w.
export const DOORS = [
  { a: 'hall', b: 'kitchen', o: 'h', y: 3.2, x: 6.3, w: 0.9 },
  { a: 'hall', b: 'living', o: 'v', x: 6, y: 3.2, w: 0.9 },
  { a: 'hall', b: 'bath', o: 'v', x: 7.5, y: 3.6, w: 0.8 },
  { a: 'hall', b: 'store', o: 'v', x: 7.5, y: 6.3, w: 0.8 },
  { a: 'hall', b: 'study', o: 'v', x: 6, y: 5, w: 0.8 },
  { a: 'living', b: 'bed1', o: 'h', y: 4.1, x: 1.2, w: 0.9 },
  { a: 'hall', b: '', o: 'h', y: 7.55, x: 6.3, w: 0.9, name: 'Front door' },
];

// Fixtures: [id, room, name, wall, at, width, bottom, height].
const F = [
  ['liv-win1', 'living', 'Sash window, left', 'N', 0.8, 1.8, 0.75, 1.65],
  ['liv-win2', 'living', 'Sash window, right', 'N', 3.4, 1.8, 0.75, 1.65],
  ['liv-fire', 'living', 'Fireplace', 'W', 1.4, 1.4, 0, 1.1],
  ['liv-rad', 'living', 'Radiator', 'S', 3, 1.2, 0.15, 0.6],
  ['kit-win', 'kitchen', 'Window', 'N', 1, 1.4, 1.12, 1.1],
  ['kit-sink', 'kitchen', 'Sink', 'N', 1.2, 1, 0.8, 0.12],
  ['kit-fridge', 'kitchen', 'Fridge freezer', 'E', 0.2, 0.7, 0, 1.85],
  ['kit-oven', 'kitchen', 'Oven', 'E', 1.1, 0.6, 0.05, 0.75],
  ['kit-hob', 'kitchen', 'Induction hob', 'E', 1.1, 0.6, 0.88, 0.06],
  ['kit-hood', 'kitchen', 'Extractor hood', 'E', 1.1, 0.6, 1.55, 0.35],
  ['kit-dw', 'kitchen', 'Dishwasher', 'S', 1.4, 0.6, 0.05, 0.8],
  ['hall-fuse', 'hall', 'Fuse box', 'W', 2.6, 0.45, 1.8, 0.4],
  ['hall-entry', 'hall', 'Video entry', 'E', 2.2, 0.2, 1.35, 0.25],
  ['bath-shower', 'bath', 'Walk-in shower', 'N', 0.1, 0.9, 0, 2],
  ['bath-win', 'bath', 'Window', 'E', 0.9, 0.6, 1.4, 0.8],
  ['bath-wc', 'bath', 'WC', 'S', 0.4, 0.5, 0, 0.8],
  ['bath-basin', 'bath', 'Basin', 'S', 1.1, 0.6, 0.75, 0.2],
  ['store-boiler', 'store', 'Boiler', 'E', 0.4, 0.6, 1, 0.8],
  ['bed1-ward', 'bed1', 'Wardrobe', 'W', 0.4, 2, 0, 2.3],
  ['bed1-win', 'bed1', 'Window', 'S', 1.2, 1.6, 0.8, 1.4],
  ['bed1-rad', 'bed1', 'Radiator', 'S', 1.4, 1.2, 0.15, 0.5],
  ['study-win', 'study', 'Window', 'S', 0.6, 0.9, 0.8, 1.3],
  ['study-rad', 'study', 'Radiator', 'S', 0.5, 1, 0.15, 0.5],
];
export const FIXTURES = F.map(([id, room, name, wall, at, w, y0, h]) => ({ id, room, name, wall, at, w, y0, h }));

const ago = (days, hour = 11) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(hour, 20, 0, 0); return d.toISOString(); };
const tag = (id, feature, kind, note, by, persona, days, extra = {}) => ({ id, feature, room: FIXTURES.find((f) => f.id === feature).room, kind, note, by, persona, at: ago(days), status: kind === 'Question' ? 'Open' : 'Noted', answer: '', ...extra });

export const seed = () => ({
  here: 'hall',
  rooms: ROOMS.map(({ id, name, kind, w, h, ceiling, blurb }) => ({ id, name, kind, w, h, ceiling, blurb })),
  facing: { living: 'N', kitchen: 'E', hall: 'N', bath: 'S', store: 'E', bed1: 'S', study: 'S' },
  tags: [
    tag('TG-101', 'liv-fire', 'Note', 'Decorative only; the flue is capped. Not for use.', 'Hana Okafor', 'Agent', 9),
    tag('TG-102', 'liv-win2', 'Question', 'Are the sash windows double glazed?', 'Sam Iqbal', 'Viewer', 4, { status: 'Answered', answer: 'Yes. Slim double-glazed units fitted in 2021, with the original frames kept.' }),
    tag('TG-103', 'kit-hob', 'Note', 'Induction, fitted with the kitchen in 2024. Under warranty to 2029.', 'Hana Okafor', 'Agent', 9),
    tag('TG-104', 'kit-win', 'Note', 'Faces the rear courtyard; quiet in the day.', 'Hana Okafor', 'Agent', 9),
    tag('TG-105', 'kit-fridge', 'Question', 'Is the fridge freezer included in the sale?', 'Priya Natarajan', 'Viewer', 2),
    tag('TG-106', 'bed1-ward', 'Note', 'Built in. Stays with the flat.', 'Hana Okafor', 'Agent', 9),
    tag('TG-107', 'bath-shower', 'Issue', 'Grout at the base needs resealing. Seller will do it before completion.', 'Hana Okafor', 'Agent', 6),
  ],
  measures: [
    { id: 'MS-201', room: 'bed1', wall: 'W', label: 'Wardrobe wall', m: 3.45, by: 'Hana Okafor', at: ago(9) },
  ],
  __seq: 300,
});
