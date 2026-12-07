// Medrow state and actions: search filters, booking a real slot (removing it from the doctor's calendar), cancelling.
import { createStore } from '../../assets/js/core/store.js';
import { fmt } from '../../assets/js/core/utils.js';
import { seed, MEMBER_PLAN, HOME } from './seed.js';

export const inNetwork = (d) => d.plans.includes(MEMBER_PLAN);
/** Self-pay estimate for out-of-network visits (fictional). */
export const costFor = (d) => (inNetwork(d) ? 0 : d.specialty === 'General practice' ? 65 : 140);
export const distanceKm = (d) => Math.round(Math.hypot(d.x - HOME.x, d.y - HOME.y) * 0.022 * 10) / 10;
export const openSlots = (d) => d.slots.filter((s) => !s.taken && new Date(s.start) > new Date());
export const shortSlot = (iso) => `${new Date(iso).toLocaleDateString('en-GB', { weekday: 'short' })} ${fmt.time(iso)}`;

export const store = createStore({
  key: 'demo:medrow',
  seed,
  actions: {
    'search:set': (s, patch) => {
      s.search = { ...s.search, ...patch };
      // tour step 1: dermatology, in network
      return { log: false, event: s.search.specialty === 'Dermatology' && s.search.network ? 'search:derm-in-network' : 'search:set' };
    },
    'doctor:open': (s, { id }) => { s.selected = id; return { log: false, event: 'doctor:open' }; },
    'booking:create': (s, { doctorId, slotId, reason, alert }, api) => {
      const d = s.doctors.find((x) => x.id === doctorId);
      const slot = d.slots.find((x) => x.id === slotId);
      slot.taken = true;
      const id = api.nextId('MR');
      s.bookings.unshift({ id, doctorId, doctorName: d.name, specialty: d.specialty, start: slot.start, reason, status: 'Confirmed', practice: d.practice, cost: costFor(d), slotId });
      s.lastBookingId = id;
      if (alert) {
        s.alerts.unshift({ id: `al-${id}`, author: 'Medrow alerts', at: new Date().toISOString(), tag: 'Watching', title: `Watching for earlier slots with ${d.name}`,
          text: `You are booked for ${shortSlot(slot.start)}. If an earlier slot opens up, it is offered here first.`, reactions: 0, comments: [], doctorId });
      }
      return { log: `Booked ${d.name}, ${fmt.dateTime(slot.start)} (${id})` };
    },
    'booking:cancel': (s, { id }) => {
      const b = s.bookings.find((x) => x.id === id);
      b.status = 'Cancelled';
      const slot = s.doctors.find((x) => x.id === b.doctorId)?.slots.find((x) => x.id === b.slotId);
      if (slot) slot.taken = false;
      return { log: `Cancelled ${b.doctorName}, ${fmt.dateTime(b.start)}; the slot is free again` };
    },
  },
});
