// Roomscape state and geometry helpers: walking between rooms (a route through doors), the wall you face in each room,
// tags on fixtures (Viewer questions, Agent notes and answers) and saved wall measurements.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PROPERTY, ROOMS, DOORS, FIXTURES } from './seed.js';

export { PROPERTY, ROOMS, DOORS, FIXTURES };
export const WALLS = ['N', 'E', 'S', 'W'];
export const WALL_NAME = { N: 'North wall', E: 'East wall', S: 'South wall', W: 'West wall' };
export const KINDS = ['Question', 'Note', 'Issue'];
export const isAgent = (ctx) => ctx.persona === 'Agent';
export const PEOPLE = { Agent: 'Hana Okafor', Viewer: 'Sam Iqbal' };

export const roomOf = (id) => ROOMS.find((r) => r.id === id);
export const fixtureOf = (id) => FIXTURES.find((f) => f.id === id);
export const area = (r) => r.w * r.h;
export const m2 = (v) => `${v.toFixed(1)} m²`;
export const mm = (v) => `${v.toFixed(2)} m`;
export const wallLen = (r, wall) => (wall === 'N' || wall === 'S' ? r.w : r.h);
export const tagsIn = (s, room) => s.tags.filter((t) => t.room === room);

/** Which wall of room r a door lies on, and its offset along that wall (from the west or north corner). */
function doorOn(r, d) {
  if (d.o === 'h') { const wall = Math.abs(d.y - r.y) < 1e-6 ? 'N' : Math.abs(d.y - (r.y + r.h)) < 1e-6 ? 'S' : null; return wall && { wall, at: d.x - r.x }; }
  const wall = Math.abs(d.x - r.x) < 1e-6 ? 'W' : Math.abs(d.x - (r.x + r.w)) < 1e-6 ? 'E' : null;
  return wall && { wall, at: d.y - r.y };
}
/** Doors of a room, each with the room it leads to ('' for the front door). */
export function doorsOf(id) {
  const r = roomOf(id);
  return DOORS.filter((d) => d.a === id || d.b === id).map((d) => ({ ...doorOn(r, d), w: d.w, to: d.a === id ? d.b : d.a, name: d.name || `Door to ${roomOf(d.a === id ? d.b : d.a).name}` }));
}
/** Everything drawn on one wall: fixtures and doors, with the left-to-right position as seen from inside the room. */
export function wallItems(id, wall) {
  const r = roomOf(id); const len = wallLen(r, wall);
  const pos = (at, w) => (wall === 'N' || wall === 'E' ? at : len - at - w);
  return [
    ...doorsOf(id).filter((d) => d.wall === wall).map((d) => ({ door: true, id: `door-${d.to || 'front'}`, to: d.to, name: d.name, x: pos(d.at, d.w), w: d.w, y0: 0, h: 2.05 })),
    ...FIXTURES.filter((f) => f.room === id && f.wall === wall).map((f) => ({ ...f, x: pos(f.at, f.w) })),
  ];
}
/** A fixture's marker point on the plan: just inside its wall. */
export function planPoint(f) {
  const r = roomOf(f.room); const c = f.at + f.w / 2; const i = 0.38;
  return { N: [r.x + c, r.y + i], S: [r.x + c, r.y + r.h - i], E: [r.x + r.w - i, r.y + c], W: [r.x + i, r.y + c] }[f.wall];
}
/** Shortest route through doors, as room ids from one room to another. */
export function route(from, to) {
  const prev = { [from]: null }; const q = [from];
  while (q.length) {
    const cur = q.shift();
    if (cur === to) break;
    doorsOf(cur).forEach((d) => { if (d.to && !(d.to in prev)) { prev[d.to] = cur; q.push(d.to); } });
  }
  const path = []; for (let c = to; c; c = prev[c]) path.unshift(c);
  return path;
}
/** Simulated area estimate "from the room views": within about 2% of the drawn plan, the same each time. */
export function estimate(r) {
  const k = [...r.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const ew = r.w * (1 + (((k % 7) - 3) / 400)); const eh = r.h * (1 + ((((k >> 2) % 5) - 2) / 400));
  return { w: ew, h: eh, area: ew * eh };
}

export const store = createStore({
  key: 'demo:roomscape',
  seed,
  actions: {
    walk: (s, { to }) => {
      const path = route(s.here, to);
      s.here = to;
      const via = path.slice(1, -1).map((id) => roomOf(id).name);
      return { log: `Walked into the ${roomOf(to).name.toLowerCase()}${via.length ? ` through the ${via.join(', ').toLowerCase()}` : ''}`, event: to === 'kitchen' ? 'tour:kitchen' : 'tour:walk' };
    },
    face: (s, { room, wall }) => { s.facing[room] = wall; return { log: false, event: 'tour:face' }; },
    'tag:add': (s, { feature, kind, note, by, persona }, api) => {
      const f = fixtureOf(feature);
      const id = api.nextId('TG');
      s.tags.unshift({ id, feature, room: f.room, kind, note, by, persona, at: new Date().toISOString(), status: kind === 'Question' ? 'Open' : 'Noted', answer: '' });
      return { log: `${id}: ${kind.toLowerCase()} on the ${f.name.toLowerCase()} in the ${roomOf(f.room).name.toLowerCase()}`, event: 'tag:add' };
    },
    'tag:answer': (s, { id, answer }) => {
      const t = s.tags.find((x) => x.id === id);
      Object.assign(t, { answer, status: 'Answered' });
      return { log: `${id} answered: ${answer}`, event: 'tag:answer' };
    },
    'tag:remove': (s, { id }) => { s.tags = s.tags.filter((x) => x.id !== id); return { log: `${id} removed`, event: 'tag:remove' }; },
    'measure:save': (s, { room, wall, label, m, by }, api) => {
      const id = api.nextId('MS');
      s.measures.unshift({ id, room, wall, label, m, by, at: new Date().toISOString() });
      return { log: `${id}: ${label}, ${mm(m)} (${roomOf(room).name})`, event: 'measure:save' };
    },
    'measure:remove': (s, { id }) => { s.measures = s.measures.filter((x) => x.id !== id); return { log: `${id} removed`, event: 'measure:remove' }; },
  },
});
