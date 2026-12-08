// Dinewell state, availability and actions. A slot is offered only if a table that fits the party (no more than two
// spare seats) has no booking overlapping the sitting (90 minutes, or 2 hours for five or more). Booking takes the
// smallest free table. A diner can't hold two tables within two hours on the same evening.
import { createStore } from '../../assets/js/core/store.js';
import { isoDay } from '../../assets/js/core/utils.js';
import { seed, RESTAURANTS, saturday } from './seed.js';

export { RESTAURANTS, saturday };
export const MAX_ONLINE = 8;
export const restaurantOf = (id) => RESTAURANTS.find((r) => r.id === id);
export const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const sitting = (party) => (party >= 5 ? 120 : 90);
export const fits = (seats, party) => seats >= party && seats <= party + 2;
export const slotsOf = (r) => { const out = []; for (let m = toMin(r.open); m <= toMin(r.last); m += r.step) out.push(toHHMM(m)); return out; };
export const live = (x) => x.status === 'Upcoming' || x.status === 'Confirmed';
export const mine = (s) => s.reservations.filter((x) => x.mine);

const overlaps = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;
/** Free table for a party at a time, smallest first, or null. */
export function freeTable(s, r, date, time, party) {
  const t0 = toMin(time); const t1 = t0 + sitting(party);
  const book = s.reservations.filter((x) => x.r === r.id && x.date === date && live(x));
  return r.tables.filter((t) => fits(t.seats, party)).sort((a, b) => a.seats - b.seats)
    .find((t) => !book.some((x) => x.table === t.id && overlaps(t0, t1, toMin(x.time), toMin(x.time) + sitting(x.party)))) || null;
}
/** Bookable times for a restaurant on a date (not in the past, at least an hour ahead if today). */
export function available(s, r, date, party) {
  const today = isoDay(new Date()) === date;
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  return slotsOf(r).filter((t) => (!today || toMin(t) >= nowMin + 60) && freeTable(s, r, date, t, party));
}
/** Search: restaurants with a table within an hour of the time, closest slots first (up to 4, shown in time order). */
export function search(s, q) {
  const want = toMin(q.time);
  return RESTAURANTS.filter((r) => (!q.area || r.area === q.area) && (!q.cuisine || r.cuisine === q.cuisine)).map((r) => {
    if (!r.tables.some((t) => fits(t.seats, q.party))) return { r, kind: 'size', slots: [] };
    const near = available(s, r, q.date, q.party).filter((t) => Math.abs(toMin(t) - want) <= 60)
      .sort((a, b) => Math.abs(toMin(a) - want) - Math.abs(toMin(b) - want)).slice(0, 4).sort();
    return { r, kind: near.length ? 'open' : 'full', slots: near };
  });
}
/** The diner's own live booking within two hours of a time that evening, if any. */
export const clash = (s, date, time) => mine(s).find((x) => live(x) && x.date === date && Math.abs(toMin(x.time) - toMin(time)) < 120);
export const dayLabel = (iso) => {
  const d = new Date(`${iso}T12:00:00`); const t = isoDay(new Date()); const tm = new Date(); tm.setDate(tm.getDate() + 1);
  const base = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return iso === t ? `Today, ${base}` : iso === isoDay(tm) ? `Tomorrow, ${base}` : base;
};
/** 'today', 'tomorrow' or 'on Sat 12 Dec', for use inside a sentence. */
export const onDay = (iso) => { const l = dayLabel(iso); return l.startsWith('Today') ? 'today' : l.startsWith('Tomorrow') ? 'tomorrow' : `on ${l}`; };
export const reminderText = (b) => { const d = new Date(`${b.date}T10:00:00`); d.setDate(d.getDate() - 1); return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} at 10:00 by SMS`; };

export const store = createStore({
  key: 'demo:dinewell',
  seed,
  actions: {
    'search:set': (s, patch) => { Object.assign(s.search, patch); return { log: false, event: 'search:run' }; },
    'restaurant:open': () => ({ log: false, event: 'restaurant:open' }),
    'fav:toggle': (s, { id }) => {
      const on = s.favourites.includes(id);
      s.favourites = on ? s.favourites.filter((x) => x !== id) : [...s.favourites, id];
      return { log: `${on ? 'Removed' : 'Saved'} ${restaurantOf(id).name}${on ? ' from' : ' to'} favourites`, event: 'fav:toggle' };
    },
    'booking:create': (s, { r, date, time, party, name, phone, occasion, requests }, api) => {
      const t = freeTable(s, restaurantOf(r), date, time, party);
      const id = api.nextId('B');
      s.reservations.push({ id, r, table: t.id, date, time, party, mine: true, status: 'Upcoming', name, phone, occasion, requests, reminderSent: false, confirmed: false });
      return { log: `${id}: ${restaurantOf(r).name}, ${dayLabel(date)} at ${time}, ${party} people`, event: 'booking:create' };
    },
    'booking:confirm': (s, { id }) => { const b = s.reservations.find((x) => x.id === id); b.confirmed = true; b.status = 'Confirmed'; return { log: `${id}: confirmed attendance`, event: 'booking:confirm' }; },
    'booking:cancel': (s, { id }) => { const b = s.reservations.find((x) => x.id === id); b.status = 'Cancelled'; return { log: `${id}: cancelled, the table is released`, event: 'booking:cancel' }; },
  },
});
