// Till & Tally seed: a fictional outdoor-clothing retailer with three stores. Stock is per SKU (product and size) per
// store; this register is at Canal St. The Waxed Jacket in M is sold out here but Northside has two.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

export const STORES = [{ id: 'canal', name: 'Canal St' }, { id: 'north', name: 'Northside' }, { id: 'harbour', name: 'Harbour' }];
export const HERE = 'canal';

export const PRODUCTS = [
  { id: 'jacket', name: 'Waxed Jacket', price: 189, category: 'Outerwear', sizes: ['S', 'M', 'L'] },
  { id: 'shirt', name: 'Field Shirt', price: 68, category: 'Shirts', sizes: ['S', 'M', 'L'] },
  { id: 'socks', name: 'Wool Socks', price: 16, category: 'Accessories', sizes: ['M', 'L'] },
  { id: 'belt', name: 'Canvas Belt', price: 45, category: 'Accessories', sizes: [''] },
  { id: 'beanie', name: 'Merino Beanie', price: 29, category: 'Accessories', sizes: [''] },
  { id: 'gloves', name: 'Leather Gloves', price: 55, category: 'Accessories', sizes: ['M', 'L'] },
  { id: 'rainhat', name: 'Rain Hat', price: 38, category: 'Outerwear', sizes: [''] },
  { id: 'wrap', name: 'Gift wrap', price: 4, category: 'Service', sizes: [''], service: true },
];

// on hand: [canal, north, harbour]
const ON = {
  'jacket-S': [2, 1, 3], 'jacket-M': [0, 2, 1], 'jacket-L': [1, 0, 2],
  'shirt-S': [4, 3, 5], 'shirt-M': [6, 2, 4], 'shirt-L': [3, 4, 1],
  'socks-M': [18, 12, 9], 'socks-L': [14, 10, 6],
  'belt': [5, 2, 4], 'beanie': [9, 7, 3], 'gloves-M': [2, 3, 0], 'gloves-L': [3, 1, 2], 'rainhat': [4, 0, 2],
};

export const skuOf = (pid, size) => (size ? `${pid}-${size}` : pid);
const at = (h, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.toISOString(); };

export const seed = () => ({
  stock: Object.entries(ON).map(([sku, [canal, north, harbour]]) => ({ id: sku, category: PRODUCTS.find((p) => sku === p.id || sku.startsWith(`${p.id}-`)).category, canal, north, harbour })),
  basket: [],
  discount: 0,
  /** Today's takings per store by opening hour (9 to 17), dollars. Canal St's come from the sales list below. */
  hourly: { north: [120, 260, 410, 380, 520, 300, 210, 0, 0], harbour: [90, 180, 240, 310, 280, 350, 190, 0, 0] },
  sales: [
    { id: 'R-3381', at: at(9, 40), lines: [{ sku: 'socks-L', qty: 2, price: 16 }], discount: 0, method: 'Card', store: 'canal' },
    { id: 'R-3382', at: at(10, 15), lines: [{ sku: 'shirt-M', qty: 1, price: 68 }, { sku: 'belt', qty: 1, price: 45 }], discount: 0, method: 'Card', store: 'canal' },
    { id: 'R-3383', at: at(11, 5), lines: [{ sku: 'jacket-L', qty: 1, price: 189 }], discount: 10, method: 'Card', store: 'canal' },
    { id: 'R-3384', at: at(11, 50), lines: [{ sku: 'beanie', qty: 1, price: 29 }, { sku: 'wrap', qty: 1, price: 4 }], discount: 0, method: 'Cash', store: 'canal' },
    { id: 'R-3385', at: at(12, 30), lines: [{ sku: 'gloves-M', qty: 1, price: 55 }], discount: 0, method: 'Card', store: 'canal' },
    { id: 'R-3386', at: at(13, 10), lines: [{ sku: 'rainhat', qty: 1, price: 38 }, { sku: 'socks-M', qty: 1, price: 16 }], discount: 0, method: 'Cash', store: 'canal' },
  ],
  transfers: [
    { id: 'T-212', sku: 'shirt-L', qty: 2, from: 'north', to: 'harbour', reason: 'Restock', stage: 'In transit', at: day(-1, 15, 0) },
    { id: 'T-213', sku: 'gloves-M', qty: 1, from: 'north', to: 'canal', reason: 'Customer order R-3379', stage: 'Received', at: day(-2, 11, 0) },
    { id: 'T-214', sku: 'rainhat', qty: 2, from: 'canal', to: 'north', reason: 'Restock', stage: 'Requested', at: hoursAgo(2) },
  ],
  float: 150,
  __seq: 3386,
});
