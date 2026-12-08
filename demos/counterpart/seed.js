// Counterpart seed: Holm & Hearth, a fictional homewares shop. Products carry stock on hand; paid orders that are not yet
// shipped hold (commit) units, so the storefront sells only what is available. Order #1042 is the one to fulfil in the tour.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

export const SHOP = { name: 'Holm & Hearth', domain: 'holmandhearth.example.com', owner: 'Freya Holm', shipping: 6, freeOver: 120 };
export const CATEGORIES = ['Kitchen', 'Living', 'Bedroom'];
export const CARRIERS = ['Northline Post', 'Parcelwise', 'Local courier'];
export const LOW = 6;

const P = (id, name, category, price, onHand, sku, shape, extra = {}) => ({ id, name, category, price, compareAt: 0, onHand, sku, shape, status: 'Active', description: '', ...extra });

export const seed = () => ({
  products: [
    P('P-101', 'Linen Apron', 'Kitchen', 38, 27, 'HH-APR-NAT', 'apron', { description: 'Stonewashed European linen with a cross-back strap and a deep front pocket. Softens with every wash.' }),
    P('P-102', 'Stoneware Mug', 'Kitchen', 22, 7, 'HH-MUG-OAT', 'mug', { description: 'Thrown and glazed by hand in an oatmeal speckle. Holds 350 ml.' }),
    P('P-103', 'Oak Board', 'Kitchen', 54, 11, 'HH-BRD-OAK', 'board', { description: 'Solid oak serving board, oiled, with a carved handle.' }),
    P('P-104', 'Wool Throw', 'Living', 120, 1, 'HH-THR-GRY', 'throw', { description: 'Lambswool throw woven in a grey herringbone, 130 × 180 cm.' }),
    P('P-105', 'Beeswax Candle Pair', 'Living', 18, 40, 'HH-CDL-BEE', 'candle'),
    P('P-106', 'Linen Napkins, set of 4', 'Kitchen', 32, 15, 'HH-NAP-SAG', 'napkin'),
    P('P-107', 'Ceramic Vase', 'Living', 46, 8, 'HH-VAS-CHK', 'vase'),
    P('P-108', 'Cotton Tea Towel', 'Kitchen', 14, 52, 'HH-TWL-STR', 'towel'),
    P('P-109', 'Walnut Spoon Set', 'Kitchen', 28, 4, 'HH-SPN-WAL', 'spoon'),
    P('P-110', 'Jute Basket', 'Living', 39, 13, 'HH-BSK-JUT', 'basket'),
    P('P-111', 'Linen Cushion Cover', 'Living', 34, 18, 'HH-CSH-RUS', 'cushion'),
    P('P-112', 'Linen Pillowcase Pair', 'Bedroom', 48, 20, 'HH-PLW-WHT', 'pillow'),
    P('P-113', 'Wool Slippers', 'Bedroom', 44, 9, 'HH-SLP-CHR', 'slipper'),
    P('P-114', 'Spring Table Runner', 'Kitchen', 36, 12, 'HH-RUN-SPR', 'runner', { status: 'Draft' }),
  ],
  orders: [
    { id: '1044', customer: 'Kenji Whitfield', city: 'Bergen', placed: hoursAgo(0.6), lines: [{ pid: 'P-105', qty: 2, price: 18 }], payment: 'Pending', fulfilment: 'Unfulfilled' },
    { id: '1043', customer: 'Leila Nasser', city: 'Rotterdam', placed: hoursAgo(2.2), lines: [{ pid: 'P-104', qty: 1, price: 120 }], payment: 'Paid', fulfilment: 'Unfulfilled' },
    { id: '1042', customer: 'Ines Duarte', city: 'Lisbon', placed: hoursAgo(3.5), lines: [{ pid: 'P-101', qty: 2, price: 38 }, { pid: 'P-102', qty: 1, price: 22 }], payment: 'Paid', fulfilment: 'Unfulfilled', note: 'Gift: please leave out the receipt.' },
    { id: '1041', customer: 'Mateo Rossi', city: 'Kraków', placed: hoursAgo(5.1), lines: [{ pid: 'P-108', qty: 3, price: 14 }, { pid: 'P-106', qty: 1, price: 32 }], payment: 'Paid', fulfilment: 'Unfulfilled' },
    { id: '1040', customer: 'Amara Okafor', city: 'Accra', placed: day(-1, 18, 40), lines: [{ pid: 'P-101', qty: 1, price: 38 }, { pid: 'P-111', qty: 2, price: 34 }], payment: 'Paid', fulfilment: 'Unfulfilled' },
    { id: '1039', customer: 'Jonah Kowalski', city: 'Izmir', placed: day(-1, 11, 5), lines: [{ pid: 'P-103', qty: 1, price: 54 }], payment: 'Paid', fulfilment: 'Fulfilled', carrier: 'Northline Post', shipped: day(-1, 16, 0) },
    { id: '1038', customer: 'Priya Raman', city: 'Pune', placed: day(-2, 20, 15), lines: [{ pid: 'P-112', qty: 1, price: 48 }, { pid: 'P-105', qty: 1, price: 18 }], payment: 'Paid', fulfilment: 'Fulfilled', carrier: 'Parcelwise', shipped: day(-1, 10, 0) },
    { id: '1037', customer: 'Lucas Ferreira', city: 'Monterrey', placed: day(-3, 9, 30), lines: [{ pid: 'P-107', qty: 1, price: 46 }], payment: 'Refunded', fulfilment: 'Unfulfilled', note: 'Customer cancelled within the hour.' },
    { id: '1036', customer: 'Nadia Petrov', city: 'Osaka', placed: day(-3, 14, 0), lines: [{ pid: 'P-101', qty: 1, price: 38 }, { pid: 'P-108', qty: 2, price: 14 }], payment: 'Paid', fulfilment: 'Fulfilled', carrier: 'Northline Post', shipped: day(-3, 17, 0) },
    { id: '1035', customer: 'Ruth Asante', city: 'Nairobi', placed: day(-4, 12, 45), lines: [{ pid: 'P-113', qty: 2, price: 44 }], payment: 'Paid', fulfilment: 'Fulfilled', carrier: 'Parcelwise', shipped: day(-4, 16, 30) },
  ],
  /** Daily sales for the 13 days before today, oldest first (today comes from the orders). */
  history: [412, 365, 498, 288, 530, 610, 344, 402, 455, 380, 520, 470, 395],
  __seq: 1044,
});
