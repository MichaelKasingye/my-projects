// Replyroom seed: the support inbox of a fictional footwear shop (Ashgrove Footwear). Tickets are listed oldest first;
// each links a customer and, where there is one, the order it is about. Ella's order has shipped, so the tracking macro
// fills in; Grace's has not, so the same macro leaves a gap the agent must fill before sending.
import { minutesAgo, day } from '../../assets/js/core/seed.js';

export const SHOP = 'Ashgrove Footwear';
export const AGENTS = ['Sipho Dlamini', 'Maya Lindqvist', 'Dev Patel'];

const msg = (from, text, mins, me = false) => ({ from, text, at: minutesAgo(mins), me });

export const seed = () => ({
  customers: [
    { id: 'CU-1', name: 'Ella Mårtensson', email: 'ella.martensson@example.com', city: 'Gothenburg' },
    { id: 'CU-2', name: 'Rohan Gupta', email: 'rohan.gupta@example.com', city: 'Pune' },
    { id: 'CU-3', name: 'Amélie Roux', email: 'amelie.roux@example.com', city: 'Lyon' },
    { id: 'CU-4', name: 'Tunde Bakare', email: 'tunde.bakare@example.com', city: 'Lagos' },
    { id: 'CU-5', name: 'Grace Mwangi', email: 'grace.mwangi@example.com', city: 'Nairobi' },
    { id: 'CU-6', name: 'Lukas Becker', email: 'lukas.becker@example.com', city: 'Leipzig' },
    { id: 'CU-7', name: 'Priya Raman', email: 'priya.raman@example.com', city: 'Chennai' },
    { id: 'CU-8', name: 'Hana Okafor', email: 'hana.okafor@example.com', city: 'Accra' },
  ],
  orders: [
    { id: 'AG-20418', customer: 'CU-1', at: day(-6, 14), items: 'Ridge trail runner, size 39', total: 118, status: 'Shipped', carrier: 'Parcelway', tracking: 'PW4471908322', eta: day(1, 12), refunded: 0 },
    { id: 'AG-20302', customer: 'CU-1', at: day(-48, 11), items: 'Wool hiking socks, 3 pairs', total: 27, status: 'Delivered', carrier: 'Parcelway', tracking: 'PW4402117560', eta: day(-45, 12), refunded: 0 },
    { id: 'AG-20433', customer: 'CU-2', at: day(-4, 9), items: 'City loafer, size 43', total: 95, status: 'Delivered', carrier: 'Northpost', tracking: 'NP88120457', eta: day(-1, 12), refunded: 0 },
    { id: 'AG-20440', customer: 'CU-3', at: day(0, 8), items: 'Canvas sneaker, size 37', total: 64, status: 'Unfulfilled', carrier: '', tracking: '', eta: '', refunded: 0 },
    { id: 'AG-20391', customer: 'CU-4', at: day(-9, 16), items: 'Leather chelsea boot, size 44', total: 129, status: 'Delivered', carrier: 'Northpost', tracking: 'NP88095512', eta: day(-2, 12), refunded: 0 },
    { id: 'AG-20455', customer: 'CU-5', at: day(0, 7), items: 'Ridge trail runner, size 41', total: 118, status: 'Unfulfilled', carrier: '', tracking: '', eta: '', refunded: 0 },
    { id: 'AG-20377', customer: 'CU-6', at: day(-12, 10), items: 'Rain boot, size 42', total: 72, status: 'Delivered', carrier: 'Parcelway', tracking: 'PW4460031298', eta: day(-8, 12), refunded: 0 },
    { id: 'AG-20412', customer: 'CU-7', at: day(-7, 15), items: 'Court sneaker, size 38', total: 79, status: 'Delivered', carrier: 'Northpost', tracking: 'NP88110934', eta: day(-3, 12), refunded: 0 },
    { id: 'AG-20426', customer: 'CU-8', at: day(-5, 13), items: 'Suede desert boot, size 40', total: 110, status: 'Delivered', carrier: 'Parcelway', tracking: 'PW4475520031', eta: day(-2, 12), refunded: 0 },
  ],
  tickets: [
    { id: 'T-501', customer: 'CU-1', order: 'AG-20418', from: 'Ella Mårtensson', subject: 'Where is my order?', intent: 'Shipping', tag: 'Shipping', status: 'Open', assignee: '', unread: true, createdAt: minutesAgo(185), at: minutesAgo(185), firstResponseAt: '', macro: '',
      messages: [msg('Ella Mårtensson', 'Hi, I ordered the Ridge trail runners last week (AG-20418) and have not had an update since. Where is my order?', 185)] },
    { id: 'T-502', customer: 'CU-2', order: 'AG-20433', from: 'Rohan Gupta', subject: 'Wrong size', intent: 'Exchange', tag: 'Exchange', status: 'Open', assignee: '', unread: true, createdAt: minutesAgo(70), at: minutesAgo(70), firstResponseAt: '', macro: '',
      messages: [msg('Rohan Gupta', 'The loafers fit small. Can I swap the 43 for a 44?', 70)] },
    { id: 'T-505', customer: 'CU-5', order: 'AG-20455', from: 'Grace Mwangi', subject: 'Has my order shipped?', intent: 'Shipping', tag: 'Shipping', status: 'Open', assignee: '', unread: true, createdAt: minutesAgo(50), at: minutesAgo(50), firstResponseAt: '', macro: '',
      messages: [msg('Grace Mwangi', 'I ordered this morning. Has it gone out yet? I need it by Saturday.', 50)] },
    { id: 'T-503', customer: 'CU-3', order: 'AG-20440', from: 'Amélie Roux', subject: 'Discount code not working', intent: 'Promo', tag: 'Promo', status: 'Open', assignee: 'Maya Lindqvist', unread: true, createdAt: minutesAgo(40), at: minutesAgo(40), firstResponseAt: '', macro: '',
      messages: [msg('Amélie Roux', 'The code SPRING15 said it was invalid at checkout, so I paid full price.', 40)] },
    { id: 'T-504', customer: 'CU-4', order: 'AG-20391', from: 'Tunde Bakare', subject: 'Damaged on arrival', intent: 'Return', tag: 'Return', status: 'Open', assignee: '', unread: true, createdAt: minutesAgo(15), at: minutesAgo(15), firstResponseAt: '', macro: '',
      messages: [msg('Tunde Bakare', 'One boot arrived with a scuff across the toe. What can you do?', 15)] },
    { id: 'T-500', customer: 'CU-8', order: 'AG-20426', from: 'Hana Okafor', subject: 'Sole coming loose', intent: 'Return', tag: 'Return', status: 'Snoozed', assignee: 'Dev Patel', unread: false, createdAt: minutesAgo(240), at: minutesAgo(205), firstResponseAt: minutesAgo(205), macro: '',
      messages: [msg('Hana Okafor', 'The left sole is lifting after a week. Is that covered?', 240), msg('Dev Patel', 'Sorry to hear that, Hana. Could you send a photo of the sole? We will sort a replacement once we see it.', 205, true)] },
    { id: 'T-499', customer: 'CU-7', order: 'AG-20412', from: 'Priya Raman', subject: 'Sizing advice', intent: 'Product', tag: 'Product', status: 'Solved', assignee: 'Maya Lindqvist', unread: false, createdAt: minutesAgo(300), at: minutesAgo(275), firstResponseAt: minutesAgo(275), macro: 'Sizing guide',
      messages: [msg('Priya Raman', 'Do the court sneakers run true to size?', 300), msg('Maya Lindqvist', 'Hi Priya, they run true to size; if you are between sizes, go up half a size.', 275, true)] },
    { id: 'T-498', customer: 'CU-6', order: 'AG-20377', from: 'Lukas Becker', subject: 'Return label', intent: 'Return', tag: 'Return', status: 'Solved', assignee: 'Sipho Dlamini', unread: false, createdAt: minutesAgo(360), at: minutesAgo(348), firstResponseAt: minutesAgo(348), macro: 'Return label',
      messages: [msg('Lukas Becker', 'Can I get a return label for the rain boots?', 360), msg('Sipho Dlamini', 'Hi Lukas, your return label for AG-20377 is on its way by email.', 348, true)] },
  ],
  macros: [
    { id: 'M-1', name: 'Where is my order', intent: 'Shipping', uses: 41, body: 'Hi {first_name}, your order {order_id} is on its way with {carrier}. Tracking number {tracking_number}; it should arrive by {eta}. {agent}' },
    { id: 'M-2', name: 'Exchange a size', intent: 'Exchange', uses: 18, body: 'Hi {first_name}, happy to swap the size on {order_id}. We have emailed a free return label; the new pair ships as soon as the return is scanned. {agent}' },
    { id: 'M-3', name: 'Return label', intent: 'Return', uses: 22, body: 'Hi {first_name}, your return label for {order_id} is on its way by email. {agent}' },
    { id: 'M-4', name: 'Promo code help', intent: 'Promo', uses: 9, body: 'Hi {first_name}, sorry the code did not work: SPRING15 ended on Sunday. If you would like the 15% back on {order_id}, reply and we will arrange it. {agent}' },
    { id: 'M-5', name: 'Sizing guide', intent: 'Product', uses: 12, body: 'Hi {first_name}, our shoes run true to size; between sizes, go up half a size. {agent}' },
  ],
  pendingMacro: '',
  /** Median first response in minutes for the six days before today. */
  history: [190, 165, 140, 95, 60, 35],
  csat: { 'Sipho Dlamini': 4.6, 'Maya Lindqvist': 4.8, 'Dev Patel': 4.4 },
  sla: 60,
  __seq: 505,
});
