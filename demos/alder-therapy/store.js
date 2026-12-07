// Alder Therapy state, the explainable matching score, and actions for matching, choosing and booking.
import { createStore } from '../../assets/js/core/store.js';
import { seed, THERAPISTS, QUESTIONS } from './seed.js';

export { THERAPISTS, QUESTIONS };
export const therapist = (id) => THERAPISTS.find((t) => t.id === id);
export const fullName = (t) => `${t.name}, ${t.creds}`;

const APPROACH = { 'Practical and structured': ['CBT', 'ACT'], 'Exploring the past': ['Psychodynamic'], 'Gentle and open-ended': ['Person-centred', 'ACT'] };

/**
 * Score one therapist against the answers. Returns {fit 0-100, reasons[], gaps[]} so every match explains itself.
 * Weights: focus 40, times 15, mode 10, gender 10, language 10, approach 10, payment 5.
 */
export function score(t, a) {
  const reasons = []; const gaps = []; let pts = 0;
  const focus = (a.focus || []).filter((f) => t.focus.includes(f));
  if (a.focus?.length) {
    pts += 40 * (focus.length / a.focus.length);
    if (focus.length) reasons.push(`Focuses on ${focus.map((f) => f.toLowerCase()).join(' and ')}`);
    const missing = a.focus.filter((f) => !t.focus.includes(f));
    if (missing.length) gaps.push(`Does not list ${missing.map((f) => f.toLowerCase()).join(' or ')}`);
  }
  const times = (a.times || []).filter((x) => t.times.includes(x));
  if (times.length) { pts += 15; reasons.push(`${{ Mornings: 'Morning', Daytime: 'Daytime', Evenings: 'Evening' }[times[0]]} openings`); } else if (a.times?.length) gaps.push(`No ${a.times.map((x) => x.toLowerCase()).join(' or ')} openings`);
  if (a.mode === 'Either' || t.modes.includes(a.mode)) { pts += 10; if (a.mode !== 'Either') reasons.push(`Offers ${a.mode.toLowerCase()} sessions`); } else if (a.mode) gaps.push(`No ${a.mode.toLowerCase()} sessions`);
  if (!a.gender || a.gender === 'No preference' || t.gender === a.gender) pts += 10; else gaps.push(`${t.gender === 'Non-binary' ? 'Non-binary' : t.gender}, not ${a.gender.toLowerCase()}`);
  if (!a.language || t.languages.includes(a.language)) { pts += 10; if (a.language && a.language !== 'English') reasons.push(`Speaks ${a.language}`); } else gaps.push(`Does not offer ${a.language}`);
  const wanted = APPROACH[a.approach];
  if (!wanted) pts += 6;
  else if (t.approaches.some((x) => wanted.includes(x))) { pts += 10; reasons.push(`Uses ${t.approaches.filter((x) => wanted.includes(x)).join(' and ')}`); }
  else gaps.push(`Mostly ${t.approaches.join(' and ')}`);
  const insurer = /Harbor/.test(a.pay || '') ? 'Harbor Mutual' : /Clearwell/.test(a.pay || '') ? 'Clearwell' : '';
  if (insurer) { if (t.insurers.includes(insurer)) { pts += 5; reasons.push(`Takes ${insurer}`); } else gaps.push(`Not in network with ${insurer}`); }
  else if (/130/.test(a.pay || '')) { if (t.fee <= 130) { pts += 5; reasons.push(`$${t.fee} per session`); } else gaps.push(`$${t.fee} per session`); }
  else pts += 5;
  return { fit: Math.round(pts), reasons, gaps };
}

export function ranked(answers) {
  return THERAPISTS.map((t) => ({ t, ...score(t, answers) })).sort((x, y) => y.fit - x.fit);
}

/** First free 50-minute evening/daytime slot for a therapist, for the "next opening" hint. */
export function nextOpening(sessions, t, now = new Date()) {
  const hours = { Mornings: [9, 10, 11], Daytime: [12, 13, 14, 15], Evenings: [17, 18, 19] };
  for (let d = 1; d <= 7; d += 1) {
    const base = new Date(now); base.setDate(base.getDate() + d);
    if ([0, 6].includes(base.getDay())) continue;
    // earliest hour first, whatever order the therapist's bands are listed in
    for (const h of t.times.flatMap((band) => hours[band]).sort((x, y) => x - y)) {
      const s = new Date(base); s.setHours(h, 0, 0, 0);
      const busy = sessions.some((x) => x.resource === t.id && x.status !== 'Cancelled' && Math.abs(new Date(x.start) - s) < 50 * 60e3);
      if (!busy) return s;
    }
  }
  return null;
}

export const store = createStore({
  key: 'demo:alder-therapy',
  seed,
  actions: {
    'match:answer': (s, { key, value }) => { s.match.answers[key] = value; return { log: false }; },
    'match:step': (s, { step }) => { s.match.step = step; return { log: false }; },
    'match:safety': (s, { value }) => { s.match.safety = value; return { log: false }; },
    'match:complete': (s) => {
      s.match.done = true;
      const top = ranked(s.match.answers)[0];
      return { log: `Finished matching; best fit ${fullName(top.t)} (${top.fit}%)` };
    },
    // starting again asks the safety question again
    'match:restart': (s) => { s.match = { step: 0, answers: {}, done: false, safety: '' }; return { log: false }; },
    'match:choose': (s, { id }) => {
      const t = therapist(id);
      s.myTherapist = id;
      if (!s.threads.some((x) => x.id === `th-${id}`)) {
        const first = s.match.answers.focus?.[0]?.toLowerCase() || 'what brings you here';
        s.threads.unshift({ id: `th-${id}`, subject: `Getting started with ${t.name}`, from: fullName(t), status: 'Open', at: new Date().toISOString(), tag: 'Your therapist', unread: true,
          messages: [{ from: fullName(t), text: `Hi Maya, I'm ${t.name.split(' ')[0]}. Thanks for choosing me. I see you'd like help with ${first}. Book a first session whenever suits you, and feel free to tell me a little more here first. (Scripted demo message.)`, at: new Date().toISOString() }] });
      }
      return { log: `Chose ${fullName(t)} as your therapist` };
    },
    'session:book': (s, rec, api) => {
      const t = therapist(rec.resource);
      const first = !s.sessions.some((x) => x.client === 'You' && x.resource === rec.resource && x.status !== 'Cancelled');
      s.sessions.push({ ...rec, id: api.nextId('S'), client: 'You', title: first ? 'First session' : 'Session', status: 'Booked' });
      return { log: `Booked ${first ? 'a first session' : 'a session'} with ${t.name}, ${new Date(rec.start).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} (${rec.mode})` };
    },
  },
});
