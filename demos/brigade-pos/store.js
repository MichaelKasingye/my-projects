// Brigade POS state and actions: seat a table, add items to a check by course (counted items run out), fire a course to
// the kitchen as one ticket per station, bump and recall tickets, mark a course served, and close the check with a
// split and tip (simulated payment).
import { createStore } from '../../assets/js/core/store.js';
import { seed, VENUE, STATIONS, COURSES, TABLES, MENU } from './seed.js';

export { VENUE, STATIONS, COURSES, TABLES, MENU };
export const MAINS_TARGET = 14;
export const menuItem = (id) => MENU.find((m) => m.id === id);
export const tableOf = (id) => TABLES.find((t) => t.id === id);
export const openCheck = (s, table) => s.checks.find((c) => c.table === table && !c.closed);
export const checkTotal = (c) => c.lines.reduce((a, l) => a + menuItem(l.item).price, 0);
export const money = (v) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const isKitchen = (ctx) => ctx.persona === 'Kitchen';
export const minsSince = (iso, to = new Date()) => (new Date(to) - new Date(iso)) / 60000;
export const clock = (mins) => { const s = Math.max(0, Math.floor(mins * 60)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

/** Where a table is in the meal, for the floor map. */
export function tableStatus(s, table) {
  const c = openCheck(s, table);
  if (!c) return { key: 'free', label: 'Free' };
  const st = (x) => c.lines.some((l) => l.state === x);
  if (st('ready')) return { key: 'ready', label: 'Food ready', c };
  if (st('fired')) return { key: 'kitchen', label: 'In kitchen', c };
  if (c.lines.length && c.lines.every((l) => l.state === 'served')) return { key: 'served', label: 'Served', c };
  if (st('held') && !c.lines.some((l) => l.state !== 'held')) return { key: 'ordering', label: 'Ordering', c };
  if (st('held')) return { key: 'between', label: 'Between courses', c };
  return { key: 'seated', label: 'Seated', c };
}
/** Why a course can't be fired yet, or null. */
export function fireProblem(c, course) {
  const held = c.lines.filter((l) => l.course === course && l.state === 'held');
  if (!held.length) return `Nothing held for ${COURSES[course].toLowerCase()}.`;
  const earlier = c.lines.find((l) => l.course < course && l.state === 'held');
  if (earlier) return `Fire ${COURSES[earlier.course].toLowerCase()} first.`;
  return null;
}

export const store = createStore({
  key: 'demo:brigade-pos',
  seed,
  actions: {
    'table:seat': (s, { table, covers, server }, api) => {
      const id = api.nextId('C');
      s.checks.push({ id, table, covers, seatedAt: new Date().toISOString(), server, lines: [], closed: false });
      return { log: `${tableOf(table).name} seated, ${covers} cover${covers === 1 ? '' : 's'} (${id})`, event: 'table:seat' };
    },
    'line:add': (s, { check, item }, api) => {
      const c = s.checks.find((x) => x.id === check);
      if (s.left[item] !== undefined) s.left[item] -= 1;
      c.lines.push({ id: api.nextId('L'), item, course: menuItem(item).course, state: 'held' });
      return { log: false, event: 'line:add' };
    },
    'line:void': (s, { check, line }) => {
      const c = s.checks.find((x) => x.id === check);
      const l = c.lines.find((x) => x.id === line);
      if (s.left[l.item] !== undefined) s.left[l.item] += 1;
      c.lines = c.lines.filter((x) => x.id !== line);
      return { log: false, event: 'line:void' };
    },
    'course:fire': (s, { check, course }) => {
      const c = s.checks.find((x) => x.id === check);
      const now = new Date().toISOString();
      const held = c.lines.filter((l) => l.course === course && l.state === 'held');
      const nos = [];
      STATIONS.forEach((station) => {
        const ls = held.filter((l) => menuItem(l.item).station === station);
        if (!ls.length) return;
        s.ticketNo += 1; nos.push(`#${s.ticketNo} ${station.toLowerCase()}`);
        s.tickets.push({ no: s.ticketNo, check, table: c.table, course, station, lines: ls.map((l) => l.id), firedAt: now, bumpedAt: null });
      });
      held.forEach((l) => { l.state = 'fired'; l.firedAt = now; });
      return { log: `${tableOf(c.table).name} ${COURSES[course].toLowerCase()} fired: ${nos.join(', ')}`, event: 'course:fire' };
    },
    'ticket:bump': (s, { no }) => {
      const t = s.tickets.find((x) => x.no === no); t.bumpedAt = new Date().toISOString();
      const c = s.checks.find((x) => x.id === t.check);
      c?.lines.filter((l) => t.lines.includes(l.id) && l.state === 'fired').forEach((l) => { l.state = 'ready'; });
      return { log: `#${no} bumped (${t.station.toLowerCase()}, ${tableOf(t.table)?.name || ''}) after ${clock(minsSince(t.firedAt, t.bumpedAt))}`, event: 'ticket:bump' };
    },
    'ticket:recall': (s, { no }) => {
      const t = s.tickets.find((x) => x.no === no); t.bumpedAt = null;
      const c = s.checks.find((x) => x.id === t.check);
      c?.lines.filter((l) => t.lines.includes(l.id) && l.state === 'ready').forEach((l) => { l.state = 'fired'; });
      return { log: `#${no} recalled to the rail`, event: 'ticket:recall' };
    },
    'course:served': (s, { check, course }) => {
      const c = s.checks.find((x) => x.id === check);
      c.lines.filter((l) => l.course === course && l.state === 'ready').forEach((l) => { l.state = 'served'; });
      return { log: false, event: 'course:served' };
    },
    'check:close': (s, { check, split, tipPct, method }) => {
      const c = s.checks.find((x) => x.id === check);
      c.total = checkTotal(c); c.tip = Math.round(c.total * tipPct) / 100; c.split = split; c.method = method; c.closed = true; c.closedAt = new Date().toISOString();
      return { log: `${tableOf(c.table).name} closed: ${money(c.total)} + ${money(c.tip)} tip, ${split === 1 ? 'one payment' : `split ${split} ways`} (${method.toLowerCase()}, simulated)`, event: 'check:close' };
    },
  },
});
