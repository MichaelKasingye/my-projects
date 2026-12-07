// Kilimo Line: fictional market prices, input loans and advice texts for farmers on basic phones in the North Rift.
// Prices in KES; maize and beans per 90 kg bag, potatoes per 50 kg bag, milk per litre.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

export const SHORT_CODE = '*384#';
export const PIN = '1234'; // the demo farmer's PIN, shown on the screen
export const CROPS = [
  { id: 'maize', name: 'Maize', unit: '90 kg bag' },
  { id: 'beans', name: 'Beans', unit: '90 kg bag' },
  { id: 'potatoes', name: 'Potatoes', unit: '50 kg bag' },
  { id: 'milk', name: 'Milk', unit: 'litre' },
];
export const MARKETS = ['Eldoret', 'Kitale', 'Iten', 'Kapsabet'];
export const INPUTS = [
  { id: 'dap', name: 'DAP planting fertiliser', short: 'DAP 50kg', price: 3500, kind: 'Fertiliser' },
  { id: 'can', name: 'CAN top-dressing fertiliser', short: 'CAN 50kg', price: 2900, kind: 'Fertiliser' },
  { id: 'seed', name: 'Hybrid maize seed', short: 'Maize seed 10kg', price: 2300, kind: 'Seed' },
];
export const FEE = 0.05; // flat fee on the loan
export const LIMIT = 10000; // the demo farmer's limit, from repayment history

const BASE = { maize: 3600, beans: 9800, potatoes: 1900, milk: 48 };
const SPREAD = { Eldoret: 1, Kitale: 0.96, Iten: 1.03, Kapsabet: 0.98 };
const MOVE = { maize: 0.04, beans: -0.02, potatoes: 0.06, milk: 0 };

export function seed() {
  const prices = [];
  CROPS.forEach((c) => MARKETS.forEach((m, i) => {
    const p = Math.round((BASE[c.id] * SPREAD[m]) / (c.id === 'milk' ? 1 : 50)) * (c.id === 'milk' ? 1 : 50);
    const last = Math.round(p / (1 + MOVE[c.id] + (i - 1.5) * 0.01));
    prices.push({ id: `${c.id}-${m.toLowerCase()}`, crop: c.id, market: m, price: p, last, updated: hoursAgo(3 + i * 2), source: i % 2 ? 'Market officer' : 'Traders’ board' });
  }));
  return {
    me: { name: 'Esther Chebet', phone: '0723 418 905', place: 'Moi’s Bridge, Uasin Gishu', limit: LIMIT },
    prices,
    loans: [
      { id: 'KL-5108', farmer: 'Esther Chebet', phone: '0723 418 905', item: 'can', qty: 2, amount: 5800, fee: 290, applied: day(-150), due: day(-30), status: 'Repaid', repaid: 6090 },
      { id: 'KL-5361', farmer: 'Josphat Kiptoo', phone: '0711 207 664', item: 'dap', qty: 2, amount: 7000, fee: 350, applied: day(-12), due: day(78), status: 'Disbursed', repaid: 1500 },
      { id: 'KL-5374', farmer: 'Faith Jepkosgei', phone: '0729 551 018', item: 'seed', qty: 1, amount: 2300, fee: 115, applied: day(-9), due: day(81), status: 'Disbursed', repaid: 0 },
      { id: 'KL-5390', farmer: 'Daniel Rotich', phone: '0790 664 213', item: 'dap', qty: 3, amount: 10500, fee: 525, applied: day(-2), due: day(88), status: 'Pending', repaid: 0 },
      { id: 'KL-5296', farmer: 'Mercy Chepkoech', phone: '0702 880 476', item: 'can', qty: 1, amount: 2900, fee: 145, applied: day(-95), due: day(-5), status: 'Overdue', repaid: 1000 },
    ],
    texts: [
      { id: 't1', author: 'Kilimo Line', at: hoursAgo(5), tag: 'Prices', text: 'Maize KES 3,600/bag Eldoret, up 3% this week. Kitale 3,450. Reply STOP to stop price texts.', reactions: 41, comments: [], to: 'All maize growers' },
      { id: 't2', author: 'Kilimo Line', at: hoursAgo(30), tag: 'Advice', text: 'Before you sell: dry maize to 13% moisture so traders cannot cut the price. Bite test: the grain should crack, not dent. Dial *384# then 1 for prices.', reactions: 63, comments: [], to: 'Uasin Gishu' },
      { id: 't3', author: 'Kilimo Line', at: hoursAgo(76), tag: 'Advice', text: 'Storing maize? Use hermetic bags or a clean, raised store, and check for weevils every two weeks. Dial *384# then 3 for more advice.', reactions: 28, comments: [], to: 'All maize growers' },
    ],
    __seq: 5390,
  };
}
