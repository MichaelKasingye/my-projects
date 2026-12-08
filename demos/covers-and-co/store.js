// Covers & Co state and rules. The service clock is state.now. A table is taken while a party is seated at it, and
// held from 90 minutes before a booking that has it assigned. Seating logs the visit on the guest's history; finishing
// records the bill. The table suggestion scores free tables against the guest's likes and dislikes (scripted).
import { createStore } from '../../assets/js/core/store.js';
import { isoDay } from '../../assets/js/core/utils.js';
import { seed, VENUE, NOW, SECTIONS, TABLES } from './seed.js';

export { VENUE, NOW, SECTIONS, TABLES };
export const SITTING = 90;
export const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const tableOf = (id) => TABLES.find((t) => t.id === id);
export const guestOf = (s, id) => s.guests.find((g) => g.id === id);
export const surname = (g) => g.name.split(' ').slice(-1)[0];
export const isManager = (ctx) => ctx.persona === 'Manager';
export const today = () => isoDay(new Date());
export const priorVisits = (g) => g.history.filter((h) => h.date < today()).length;
export const waiting = (s) => s.reservations.filter((r) => r.status === 'Booked' || r.status === 'Arrived').sort((a, b) => a.time.localeCompare(b.time));
export const occupant = (s, tid) => s.reservations.find((r) => r.table === tid && r.status === 'Seated');
/** A later booking that has this table and starts within the sitting from now (so seating someone else would clash). */
export const heldFor = (s, tid, except) => s.reservations.find((r) => r.id !== except && r.table === tid && (r.status === 'Booked' || r.status === 'Arrived') && toMin(r.time) - toMin(s.now) < SITTING);
export const fitsParty = (t, covers) => t.seats >= covers;

/** Scripted suggestion: free tables that fit, scored by likes (+3), dislikes (−5) and spare seats (−1 each). */
export function suggest(s, res) {
  const g = guestOf(s, res.guest);
  return TABLES.filter((t) => fitsParty(t, res.covers) && t.seats <= res.covers + 2 && !occupant(s, t.id) && !heldFor(s, t.id, res.id))
    .map((t) => ({ t, score: t.features.reduce((a, f) => a + (g.likes.includes(f) ? 3 : 0) - (g.dislikes.includes(f) ? 5 : 0), 0) - (t.seats - res.covers), why: [...t.features.filter((f) => g.likes.includes(f))], avoid: t.features.filter((f) => g.dislikes.includes(f)) }))
    .sort((a, b) => b.score - a.score || a.t.id.localeCompare(b.t.id));
}

export const store = createStore({
  key: 'demo:covers-and-co',
  seed,
  actions: {
    'res:open': () => ({ log: false, event: 'res:open' }),
    'guest:open': () => ({ log: false, event: 'guest:open' }),
    'res:create': (s, { guestName, guestId, time, covers, occasion, note }, api) => {
      let gid = guestId;
      if (!gid) { gid = api.nextId('G'); s.guests.push({ id: gid, name: guestName, tags: [], allergies: '', likes: [], dislikes: [], phone: '', history: [], notes: [] }); }
      const id = api.nextId('R');
      s.reservations.push({ id, time, guest: gid, covers, status: 'Booked', table: '', occasion, note });
      return { log: `${id}: ${guestOf(s, gid).name}, ${covers} at ${time}`, event: 'res:create' };
    },
    'res:status': (s, { id, status }) => { const r = s.reservations.find((x) => x.id === id); r.status = status; return { log: `${id}: ${surname(guestOf(s, r.guest))} ${status.toLowerCase()}`, event: `res:${status.toLowerCase()}` }; },
    'res:seat': (s, { id, table }) => {
      const r = s.reservations.find((x) => x.id === id); const g = guestOf(s, r.guest);
      r.status = 'Seated'; r.table = table; r.seatedAt = s.now;
      g.history.unshift({ date: today(), covers: r.covers, table, spend: null, res: r.id });
      return { log: `${id}: ${g.name} seated at ${table}; visit ${g.history.length} logged`, event: 'res:seat' };
    },
    'res:finish': (s, { id, spend }) => {
      const r = s.reservations.find((x) => x.id === id); const g = guestOf(s, r.guest);
      r.status = 'Finished'; r.spend = spend;
      const h = g.history.find((x) => x.res === id); if (h) h.spend = spend;
      return { log: `${id}: ${g.name} finished at ${r.table}, bill $${spend.toFixed(2)}`, event: 'res:finish' };
    },
    'guest:note': (s, { id, text, by, res }) => { const g = guestOf(s, id); g.notes.unshift({ at: today(), by, text, res: res || '' }); return { log: `Note added to ${g.name}`, event: 'guest:note' }; },
    'guest:tag': (s, { id, tag }) => { const g = guestOf(s, id); g.tags = g.tags.includes(tag) ? g.tags.filter((x) => x !== tag) : [...g.tags, tag]; return { log: `${g.name}: ${g.tags.includes(tag) ? 'tagged' : 'untagged'} ${tag}`, event: 'guest:tag' }; },
    'clock:advance': (s, { mins }) => { s.now = toHHMM(Math.min(toMin('23:30'), toMin(s.now) + mins)); return { log: `Service clock moved to ${s.now}`, event: 'clock:advance' }; },
  },
});
