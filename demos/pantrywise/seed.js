// Pantrywise seed: the kitchen at a fictional brunch-and-bistro (Saltbox Café). Ingredient prices with eight weeks of
// history (butter has crept up), recipes as ingredient quantities per plate, stock with pars and pack sizes per
// supplier, and last week's purchase orders. The Brioche pain perdu sits just inside the 28% food-cost target.
export const VENUE = 'Saltbox Café';
export const TARGET = 28;
export const SUPPLIERS = ['Northfield Dairy', 'Greenway Produce', 'Hartley Butchers', 'Mill and Grain', 'Rise Bakery'];

const weeks = (prices) => prices.map((price, i) => { const d = new Date(); d.setDate(d.getDate() - (prices.length - 1 - i) * 7); return { at: d.toISOString(), price }; });

// id, name, unit, supplier, category, price history (oldest first), on hand, par, pack size
const ITEMS = [
  ['butter', 'Butter', 'kg', 'Northfield Dairy', 'Dairy', [8.4, 8.4, 8.6, 8.8, 8.8, 9.0, 9.2, 9.2], 4, 10, 2.5],
  ['cream', 'Double cream', 'l', 'Northfield Dairy', 'Dairy', [4.0, 4.0, 4.0, 4.1, 4.1, 4.2, 4.2, 4.2], 3, 6, 1],
  ['milk', 'Whole milk', 'l', 'Northfield Dairy', 'Dairy', [1.05, 1.05, 1.05, 1.1, 1.1, 1.1, 1.1, 1.1], 12, 20, 4],
  ['feta', 'Feta', 'kg', 'Northfield Dairy', 'Dairy', [13.5, 13.5, 14, 14, 14, 14, 14, 14], 1.2, 2, 1],
  ['parmesan', 'Parmesan', 'kg', 'Northfield Dairy', 'Dairy', [27, 27, 27, 28, 28, 28, 28, 28], 1.5, 2, 1],
  ['eggs', 'Eggs', 'each', 'Greenway Produce', 'Produce', [0.3, 0.3, 0.3, 0.31, 0.31, 0.32, 0.32, 0.32], 150, 360, 30],
  ['tomatoes', 'Plum tomatoes', 'kg', 'Greenway Produce', 'Produce', [3.4, 3.3, 3.2, 3.2, 3.1, 3.2, 3.2, 3.2], 6, 8, 2],
  ['peppers', 'Red peppers', 'kg', 'Greenway Produce', 'Produce', [4.2, 4.2, 4.0, 4.0, 4.0, 4.0, 4.0, 4.0], 3, 4, 1],
  ['romaine', 'Romaine', 'kg', 'Greenway Produce', 'Produce', [4.6, 4.8, 5.0, 5.0, 5.2, 5.0, 5.0, 5.0], 2, 4, 1],
  ['mushrooms', 'Chestnut mushrooms', 'kg', 'Greenway Produce', 'Produce', [8.6, 8.6, 8.8, 9.0, 9.0, 9.0, 9.0, 9.0], 3, 5, 1],
  ['berries', 'Mixed berries', 'kg', 'Greenway Produce', 'Produce', [11, 11, 11.5, 11.5, 12, 12, 12, 12], 2, 3, 0.5],
  ['potatoes', 'Potatoes', 'kg', 'Greenway Produce', 'Produce', [1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2], 20, 25, 10],
  ['steak', 'Bavette steak', 'kg', 'Hartley Butchers', 'Meat', [36, 36, 37, 37, 38, 38, 38, 38], 6, 8, 2],
  ['brioche', 'Brioche', 'kg', 'Rise Bakery', 'Bakery', [7.6, 7.6, 7.8, 7.8, 8.0, 8.0, 8.0, 8.0], 3, 4, 1],
  ['sourdough', 'Sourdough', 'kg', 'Rise Bakery', 'Bakery', [5.8, 5.8, 5.8, 6.0, 6.0, 6.0, 6.0, 6.0], 5, 6, 1],
  ['sugar', 'Caster sugar', 'kg', 'Mill and Grain', 'Dry', [1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2], 8, 10, 5],
  ['maple', 'Maple syrup', 'l', 'Mill and Grain', 'Dry', [17, 17, 17.5, 17.5, 18, 18, 18, 18], 2, 3, 1],
  ['oil', 'Rapeseed oil', 'l', 'Mill and Grain', 'Dry', [2.4, 2.4, 2.5, 2.5, 2.5, 2.6, 2.6, 2.6], 10, 15, 5],
];

export const seed = () => ({
  items: ITEMS.map(([id, name, unit, supplier, category, hist, onHand, par, pack]) => ({ id, name, unit, supplier, category, history: weeks(hist), onHand, par, pack })),
  recipes: [
    { id: 'pain-perdu', name: 'Brioche pain perdu', price: 14, weekly: 140, lines: [['brioche', 0.12], ['eggs', 2], ['milk', 0.1], ['cream', 0.05], ['butter', 0.05], ['sugar', 0.02], ['berries', 0.08], ['maple', 0.03]] },
    { id: 'shakshuka', name: 'Shakshuka', price: 13.5, weekly: 180, lines: [['eggs', 3], ['tomatoes', 0.3], ['peppers', 0.12], ['feta', 0.04], ['sourdough', 0.1], ['oil', 0.02]] },
    { id: 'steak-frites', name: 'Steak frites', price: 29, weekly: 120, lines: [['steak', 0.28], ['potatoes', 0.3], ['butter', 0.03], ['oil', 0.05]] },
    { id: 'caesar', name: 'Caesar salad', price: 12, weekly: 150, lines: [['romaine', 0.2], ['parmesan', 0.025], ['eggs', 1], ['sourdough', 0.06], ['oil', 0.03]] },
    { id: 'mushrooms', name: 'Mushrooms on toast', price: 12.5, weekly: 110, lines: [['mushrooms', 0.18], ['sourdough', 0.12], ['butter', 0.04], ['feta', 0.02]] },
  ].map((r) => ({ ...r, lines: r.lines.map(([item, qty]) => ({ item, qty })) })),
  pos: [
    { id: 'PO-310', supplier: 'Hartley Butchers', lines: [{ item: 'steak', qty: 6 }], status: 'Received', at: weeks([0, 0, 0])[0].at },
    { id: 'PO-311', supplier: 'Greenway Produce', lines: [{ item: 'potatoes', qty: 20 }, { item: 'tomatoes', qty: 6 }], status: 'Received', at: weeks([0, 0])[0].at },
    { id: 'PO-312', supplier: 'Rise Bakery', lines: [{ item: 'sourdough', qty: 4 }], status: 'Sent', at: new Date().toISOString() },
  ],
  waste: [{ item: 'berries', qty: 0.5, reason: 'Spoiled', at: new Date().toISOString() }],
  __seq: 312,
});
