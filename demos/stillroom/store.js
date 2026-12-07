// Stillroom state, the forgiving streak, and actions for courses and the player.
import { createStore } from '../../assets/js/core/store.js';
import { seed, COURSES, SESSIONS } from './seed.js';

export { COURSES, SESSIONS };
const DAY = 864e5;
const key = (d) => new Date(d).toDateString();

/**
 * Streak: consecutive practice days counted back from today (or yesterday if today is still open).
 * One missed day is forgiven per 7 days; a second miss inside 7 days ends the streak.
 */
export function streak(history, now = new Date()) {
  const days = new Set(history.map((h) => key(h.at)));
  let d = new Date(now); d.setHours(12, 0, 0, 0);
  if (!days.has(key(d))) d = new Date(d.getTime() - DAY);
  let count = 0; let lastMiss = null; let rests = 0;
  for (let i = 0; i < 400; i += 1) {
    if (days.has(key(d))) count += 1;
    else {
      if (lastMiss && (lastMiss - d) / DAY < 7) break;
      lastMiss = d; rests += 1;
    }
    d = new Date(d.getTime() - DAY);
  }
  return { days: count, rests };
}

/** Did the person practise today, and is a rest day already used in the last 7 days? */
export function weekDots(history, now = new Date()) {
  const days = new Set(history.map((h) => key(h.at)));
  const out = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * DAY);
    out.push({ label: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), name: d.toLocaleDateString('en-GB', { weekday: 'long' }), done: days.has(key(d)), today: i === 0 });
  }
  return out;
}

export function courseDay(courseId, n) {
  const c = COURSES.find((x) => x.id === courseId);
  return c && c.days[n - 1] ? { course: c, day: c.days[n - 1] } : null;
}

/** Resolve "course/stress-3" or "session/s-07" into something the player can play. */
export function playable(kind, id) {
  if (kind === 'course') {
    const [cid, n] = id.split('-');
    const r = courseDay(cid, Number(n));
    return r ? { kind, id, title: r.day.title, sub: `${r.course.title} · Day ${r.day.n} of ${r.course.days.length}`, minutes: r.day.minutes, cues: r.day.cues, courseId: cid, n: Number(n) } : null;
  }
  const s = SESSIONS.find((x) => x.id === id);
  return s ? { kind: 'session', id, title: s.title, sub: `${s.theme} · ${s.guide === 'None' ? s.kind : `with ${s.guide}`}`, minutes: s.minutes, cues: s.cues } : null;
}

export const store = createStore({
  key: 'demo:stillroom',
  seed,
  actions: {
    'course:open': (s, { id }) => ({ log: false, event: `course:open:${id}` }),
    'session:complete': (s, { kind, id }, api) => {
      const p = playable(kind, id);
      if (!p) return { log: false };
      s.history.push({ id: api.nextId('H'), at: new Date().toISOString(), title: p.title, minutes: p.minutes });
      if (kind === 'course') { s.current = p.courseId; if (s.progress[p.courseId] === p.n - 1) s.progress[p.courseId] = p.n; }
      s.lastPlayed = { kind, id };
      return { log: `Finished ${p.title} (${p.minutes} min)${kind === 'course' ? `, ${p.sub}` : ''}` };
    },
    'session:feel': (s, { feeling }) => {
      const h = s.history[s.history.length - 1];
      if (h) h.feeling = feeling;
      return { log: false };
    },
    'favourite:toggle': (s, { id }) => {
      s.favourites = s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [...s.favourites, id];
      return { log: false };
    },
  },
});
