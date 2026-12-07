// Perigee state and actions.
import { createStore } from '../../assets/js/core/store.js';
import { seed } from './seed.js';
import { utc, utcDay } from './orbit.js';

export const store = createStore({
  key: 'demo:perigee',
  seed,
  actions: {
    'pass:focus': (s, { passId }) => { s.focusPassId = passId; return { event: `pass:focus:${passId.split('-')[0]}` }; },
    'pass:schedule': (s, { pass, antenna, purpose }, api) => {
      const id = api.nextId('BK');
      s.bookings.unshift({ id, passId: pass.id, satId: pass.satId, satName: pass.satName, aos: pass.aos, los: pass.los, maxEl: pass.maxEl,
        antenna, purpose, status: 'Scheduled', bookedBy: 'Mikael Strand' });
      return { log: `Scheduled ${pass.satName} pass ${utcDay(pass.aos)} ${utc(pass.aos)} UTC on ${antenna.split(' ·')[0]} (${purpose})` };
    },
  },
});
