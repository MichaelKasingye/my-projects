// Relay Kitchen seed: a fictional Levantine kitchen (Cedar & Coal) selling through three delivery channels and its
// own website. Channel names are generic placeholders. Channel C's connection expired this morning, so the Lentil Soup
// snoozed at 11:20 is still on sale there. B-9921, newest in the queue, includes a Halloumi Wrap.
import { rng, minutesAgo } from '../../assets/js/core/seed.js';

export const KITCHEN = 'Cedar & Coal';
export const CHANNELS = ['A', 'B', 'C', 'W'];
export const MENU = [
  { id: 'halloumi', name: 'Halloumi Wrap', category: 'Wraps', price: 9.5 },
  { id: 'shawarma', name: 'Chicken Shawarma Wrap', category: 'Wraps', price: 10.5 },
  { id: 'falafel', name: 'Falafel Bowl', category: 'Bowls', price: 11 },
  { id: 'kofta', name: 'Lamb Kofta Plate', category: 'Plates', price: 14 },
  { id: 'lentil', name: 'Lentil Soup', category: 'Sides', price: 6 },
  { id: 'fattoush', name: 'Fattoush', category: 'Sides', price: 7.5 },
  { id: 'hummus', name: 'Hummus and Bread', category: 'Sides', price: 6.5 },
  { id: 'fries', name: 'Za\'atar Fries', category: 'Sides', price: 4 },
  { id: 'baklava', name: 'Baklava', category: 'Desserts', price: 5 },
  { id: 'lemonade', name: 'Mint Cooler', category: 'Drinks', price: 3.5 },
];

const allSynced = () => ({ A: 'synced', B: 'synced', C: 'synced', W: 'synced' });
const ord = (id, channel, items, mins, stage, dueIn) => ({ id, channel, items: items.map(([item, qty]) => ({ item, qty })), placedAt: minutesAgo(mins), dueAt: minutesAgo(-dueIn), stage, removed: [] });

export const seed = () => {
  const r = rng(40);
  const history = Array.from({ length: 26 }, (_, i) => {
    const channel = r.pick(['A', 'A', 'A', 'B', 'B', 'C', 'W', 'W']);
    const n = r.int(1, 3);
    const items = r.shuffle(MENU.map((m) => m.id)).slice(0, n).map((id) => [id, r.int(1, 2)]);
    const prefix = { A: 'A-33', B: 'B-98', C: 'C-55', W: 'W-01' }[channel];
    return ord(`${prefix}${String(40 + i).padStart(2, '0')}`, channel, items, 240 - i * 7, 'Picked up', -200 + i * 7);
  });
  return {
    channels: [
      { id: 'A', name: 'Channel A', kind: 'Delivery app', commission: 30, markup: 15, status: 'Connected', paused: false, lastSync: minutesAgo(2) },
      { id: 'B', name: 'Channel B', kind: 'Delivery app', commission: 25, markup: 10, status: 'Connected', paused: false, lastSync: minutesAgo(2) },
      { id: 'C', name: 'Channel C', kind: 'Delivery app', commission: 28, markup: 15, status: 'Needs reconnect', paused: false, lastSync: minutesAgo(150) },
      { id: 'W', name: 'Web', kind: 'Own website', commission: 2, markup: 0, status: 'Connected', paused: false, lastSync: minutesAgo(2) },
    ],
    menu: MENU.map((m) => ({ ...m, snoozed: m.id === 'lentil' ? { until: 'Rest of today', at: minutesAgo(95) } : null, sync: m.id === 'lentil' ? { A: 'synced', B: 'synced', C: 'failed', W: 'synced' } : allSynced() })),
    orders: [
      ...history,
      ord('A-3381', 'A', [['shawarma', 2], ['fries', 1]], 14, 'Ready', 2),
      ord('W-0187', 'W', [['kofta', 2], ['hummus', 1], ['fattoush', 1], ['lemonade', 1]], 11, 'Preparing', 9),
      ord('B-9920', 'B', [['falafel', 1], ['baklava', 1]], 8, 'Preparing', 12),
      ord('A-3384', 'A', [['kofta', 1]], 6, 'Accepted', 16),
      ord('A-3385', 'A', [['shawarma', 1], ['lemonade', 2]], 3, 'New', 22),
      ord('W-0188', 'W', [['falafel', 2], ['fries', 2]], 2, 'New', 24),
      ord('B-9921', 'B', [['halloumi', 2], ['fattoush', 1]], 1, 'New', 25),
    ],
    __seq: 0,
  };
};
