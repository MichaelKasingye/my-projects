// Velvet Chair state and actions. Payments are simulated: no card data is collected and nothing is charged.
import { createStore } from '../../assets/js/core/store.js';
import { fmt } from '../../assets/js/core/utils.js';
import { seed } from './seed.js';

export const CLIENT = 'Leonie Brandt';
export const eur = (v) => fmt.money(v, 'EUR', 0, 'en-IE');

export const store = createStore({
  key: 'demo:velvet-chair',
  seed,
  actions: {
    'salon:open': (s, { id }) => {
      s.draft = { ...s.draft, salonId: id, serviceId: '', stylistId: '', time: '' };
      return { event: `salon:open:${id}` };
    },
    'draft:update': (s, patch) => { s.draft = { ...s.draft, ...patch }; return {}; },
    'booking:create': (s, { start, client }, api) => {
      const d = s.draft;
      const service = s.services.find((x) => x.id === d.serviceId);
      const stylist = s.stylists.find((x) => x.id === d.stylistId);
      const id = api.nextId('VC');
      s.bookings.unshift({ id, salonId: d.salonId, resource: stylist.id, start, duration: service.minutes, title: service.name,
        client: client || CLIENT, price: service.price, status: 'Booked' });
      s.lastBookingId = id;
      s.draft = { ...d, time: '' };
      return { log: `Booked ${service.name} with ${stylist.name.split(' ')[0]}, ${fmt.dateTime(start)} (${id})` };
    },
    'checkout:paid': (s, { bookingId, products, tipPct }, api) => {
      const b = s.bookings.find((x) => x.id === bookingId);
      const extras = products.map((pid) => s.products.find((p) => p.id === pid));
      const subtotal = b.price + extras.reduce((sum, p) => sum + p.price, 0);
      const tip = Math.round((b.price * tipPct) / 100);
      const receipt = { id: api.nextId('RC'), bookingId, at: new Date().toISOString(), lines: [{ name: b.title, price: b.price }, ...extras.map((p) => ({ name: p.name, price: p.price }))], tip, total: subtotal + tip };
      s.receipts.unshift(receipt);
      b.status = 'Paid';
      b.receiptId = receipt.id;
      return { log: `Paid ${eur(receipt.total)} for ${b.title} (${receipt.id}, simulated)` };
    },
  },
});
