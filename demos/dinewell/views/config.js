// Dinewell module configs: My bookings (records-workspace) with confirm-attendance and cancel, and Favourites
// (catalogue) of saved restaurants.
import { html } from '../../../assets/js/core/utils.js';
import { restaurantOf, dayLabel, reminderText, live } from '../store.js';
import { art } from './shared.js';

const TONES = { Upcoming: 'info', Confirmed: 'ok', Completed: 'muted', Cancelled: 'danger' };
const isTomorrow = (b) => { const d = new Date(); d.setDate(d.getDate() + 1); return b.date === `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export const bookings = (ctx) => ({
  collection: 'reservations',
  filterFn: (r) => r.mine,
  label: 'booking',
  labelPlural: 'bookings',
  titleField: 'id',
  search: ['id', 'r'],
  searchPlaceholder: 'Booking or restaurant',
  status: { key: 'status', tones: TONES },
  summary: (rows) => { const up = rows.filter(live); return html`<p class="t-sm">${up.length ? html`<strong>${up.length} upcoming.</strong> We send a reminder the day before; confirm or cancel from it or here.` : 'No upcoming bookings. Find a table to book one.'}</p>`; },
  columns: [
    { key: 'r', label: 'Restaurant', render: (b) => html`<strong>${restaurantOf(b.r).name}</strong><br><span class="t-xs muted">${restaurantOf(b.r).area}</span>`, sortValue: (b) => restaurantOf(b.r).name },
    { key: 'date', label: 'When', render: (b) => `${dayLabel(b.date)} at ${b.time}`, sortValue: (b) => `${b.date} ${b.time}` },
    { key: 'party', label: 'People', align: 'r' },
    { key: 'status', label: 'Status' },
  ],
  filters: [{ key: 'status', label: 'Status', options: ['Upcoming', 'Confirmed', 'Completed', 'Cancelled'] }],
  defaultSort: { key: 'date', dir: 'desc' },
  detail: {
    title: (b) => `${restaurantOf(b.r).name}, ${dayLabel(b.date)}`,
    fields: [
      { label: 'Booking', render: (b) => b.id },
      { label: 'When', render: (b) => `${dayLabel(b.date)} at ${b.time}` },
      { label: 'People', render: (b) => String(b.party) },
      { label: 'Name', render: (b) => b.name },
      { label: 'Mobile', render: (b) => b.phone },
      { label: 'Occasion', render: (b) => b.occasion || 'None' },
      { label: 'Requests', render: (b) => b.requests || 'None' },
      { label: 'Reminder', render: (b) => (!live(b) ? '—' : b.reminderSent ? `Sent; ${b.confirmed ? 'you confirmed' : 'waiting for you to confirm'}` : `${reminderText(b)} (simulated)`) },
    ],
    actions: [
      { label: "Confirm I'm coming", primary: true, when: (b) => b.status === 'Upcoming' && b.reminderSent && isTomorrow(b), run: (b, c) => { c.store.dispatch('booking:confirm', { id: b.id }); }, toast: (b) => `Thanks. ${restaurantOf(b.r).name} knows you are coming.` },
      {
        label: 'Cancel booking', when: (b) => live(b),
        run: (b, c) => { c.confirmDialog(`Cancel ${restaurantOf(b.r).name}?`, `${dayLabel(b.date)} at ${b.time} for ${b.party}. The table is released for other diners.`, 'Cancel booking').then((ok) => { if (ok) { c.store.dispatch('booking:cancel', { id: b.id }); c.toast('Booking cancelled'); } }); return true; },
      },
    ],
  },
});

export const favourites = (ctx) => ({
  collection: 'restaurants',
  filterFn: (r, c) => c.store.state.favourites.includes(r.id),
  noun: 'saved restaurants',
  search: ['name', 'cuisine', 'area'],
  searchPlaceholder: 'Name, cuisine or area',
  filters: [{ key: 'area', label: 'Area' }],
  title: (r) => r.name,
  subtitle: (r) => `${r.cuisine} · ${r.area} · ${r.price}`,
  meta: (r) => r.blurb,
  image: (r, _c, big) => art(r, big),
  detail: (r) => html`<p>${r.blurb}</p><p class="t-sm muted" style="margin-top:.5rem">${r.dishes.join(' · ')}</p>`,
  select: { label: 'See times', run: (r, c) => c.navigate('restaurant', r.id) },
});
