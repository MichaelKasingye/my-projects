// Tradeloom seed: eight fictional independent brands with wholesale prices, case packs, minimums and lead times, and the
// order history of one retailer, Petit Comptoir. The Brand persona is Saltmarsh Ceramics and sees orders from every shop.
import { day } from '../../assets/js/core/seed.js';

export const RETAILER = { name: 'Petit Comptoir', city: 'Lyon' };
export const MY_BRAND = 'saltmarsh';
export const TERMS_DAYS = 60;

const B = (id, name, category, value, location, minimum, lead, mark, story, products) => ({ id, name, category, value, location, minimum, lead, mark, story, products: products.map(([pid, n, price, msrp, pack]) => ({ id: pid, name: n, price, msrp, pack })) });

export const BRANDS = [
  B('saltmarsh', 'Saltmarsh Ceramics', 'Tableware', 'Handmade', 'Whitstable', 150, 5, '#3D6E7A', 'Stoneware thrown on the Kent coast in small batches, glazed in sea-glass greens and oatmeal speckle.', [
    ['SM-1', 'Speckled mug', 14, 28, 6], ['SM-2', 'Dinner plate', 18, 36, 4], ['SM-3', 'Serving bowl', 32, 65, 2], ['SM-4', 'Salt cellar', 9, 18, 4], ['SM-5', 'Pouring jug', 24, 48, 2]]),
  B('fernhill', 'Fernhill Candles', 'Home fragrance', 'Small batch', 'Bath', 100, 3, '#6B5B3E', 'Rapeseed wax candles poured by hand with essential oils, in refillable tins.', [
    ['FH-1', 'Fig leaf tin candle', 11, 24, 6], ['FH-2', 'Cedar and smoke jar', 16, 34, 4], ['FH-3', 'Refill pouch', 7, 15, 6], ['FH-4', 'Match tin', 4, 9, 12]]),
  B('atlas', 'Atlas Paper Co.', 'Stationery', 'Recycled', 'Leeds', 120, 7, '#2F4A6B', 'Notebooks and cards printed on recycled stock by a two-person press.', [
    ['AP-1', 'A5 dot notebook', 8, 18, 8], ['AP-2', 'Letterpress card', 2.5, 5.5, 24], ['AP-3', 'Weekly planner', 12, 26, 6], ['AP-4', 'Brass pencil set', 9, 19, 6]]),
  B('kora', 'Kora Textiles', 'Textiles', 'Women-owned', 'Porto', 200, 10, '#9A4E2E', 'Linen and cotton woven on restored looms in a family mill.', [
    ['KT-1', 'Linen tea towel', 9, 20, 6], ['KT-2', 'Striped table runner', 22, 48, 2], ['KT-3', 'Waffle bath towel', 26, 56, 2], ['KT-4', 'Napkin set of 4', 18, 40, 4]]),
  B('ridgeline', 'Ridgeline Botanics', 'Bath and body', 'Vegan', 'Kendal', 150, 4, '#4E6B3A', 'Cold-process soaps and balms with Lake District botanicals.', [
    ['RB-1', 'Nettle soap bar', 4.5, 10, 12], ['RB-2', 'Hand balm tin', 7, 15, 6], ['RB-3', 'Bath salts jar', 10, 22, 4]]),
  B('larch', 'Larch & Lathe', 'Homeware', 'Handmade', 'Hay-on-Wye', 180, 12, '#7A5230', 'Turned wooden bowls, boards and spoons from fallen local trees.', [
    ['LL-1', 'Cherry spoon', 9, 20, 6], ['LL-2', 'Ash serving board', 28, 60, 2], ['LL-3', 'Beech bowl', 34, 72, 2]]),
  B('pip', 'Pip & Wren', 'Kids', 'Organic cotton', 'Brighton', 120, 6, '#B0654F', 'Organic cotton baby basics and soft toys, printed with water-based inks.', [
    ['PW-1', 'Wren soft toy', 12, 26, 4], ['PW-2', 'Muslin square set', 10, 22, 6], ['PW-3', 'Knit hat', 8, 18, 6]]),
  B('northcoast', 'Northcoast Tea', 'Pantry', 'Fair trade', 'Aberdeen', 100, 3, '#38545C', 'Loose-leaf blends from fair-trade estates, packed in Scotland.', [
    ['NT-1', 'Breakfast blend 100 g', 5.5, 12, 12], ['NT-2', 'Nettle and mint 50 g', 4.5, 10, 12], ['NT-3', 'Brass tea scoop', 6, 14, 6]]),
];

const line = (pid, qty, sold) => ({ pid, qty, sold });
export const seed = () => ({
  brands: BRANDS.map(({ products, ...b }) => ({ ...b, productCount: products.length })),
  cart: {},
  orders: [
    { id: 'TL-5108', brand: 'kora', retailer: RETAILER.name, placed: day(-4, 10, 20), lines: [line('KT-1', 12), line('KT-4', 4)], status: 'Confirmed' },
    { id: 'TL-5096', brand: 'fernhill', retailer: RETAILER.name, placed: day(-42, 15, 0), shipped: day(-40, 9, 0), lines: [line('FH-1', 12, 10), line('FH-2', 8, 3), line('FH-4', 12, 11)], status: 'Delivered' },
    { id: 'TL-5071', brand: 'atlas', retailer: RETAILER.name, placed: day(-75, 11, 0), shipped: day(-70, 9, 0), lines: [line('AP-1', 16, 13), line('AP-2', 48, 22), line('AP-3', 6, 6)], status: 'Delivered' },
    { id: 'TL-5104', brand: 'saltmarsh', retailer: 'Hearth & Field', placed: day(-6, 14, 10), lines: [line('SM-1', 12), line('SM-3', 4)], status: 'Shipped', shipped: day(-3, 10, 0) },
    { id: 'TL-5111', brand: 'saltmarsh', retailer: 'The Larder, Hove', placed: day(-1, 16, 45), lines: [line('SM-2', 8), line('SM-4', 8)], status: 'Placed' },
  ],
  __seq: 5111,
});
