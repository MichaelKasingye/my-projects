// Ondra Visit state and actions: join the queue, move through it, consult, and leave with a written summary.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PATIENT, REASONS, SUMMARIES, CLINICIANS } from './seed.js';

const REPLIES = [
  'Thanks. Can you open your mouth wide and tilt the camera towards the light?',
  'I can see some redness at the back, no white patches. Any swollen glands under your jaw?',
  'That fits a viral sore throat. I will write everything down in your summary now.',
  'You are welcome. Is there anything else before we finish?',
];

export const reasonOf = (id) => REASONS.find((r) => r.id === id);
export const clinician = (id) => CLINICIANS.find((c) => c.id === id);

export const store = createStore({
  key: 'demo:ondra-visit',
  seed,
  actions: {
    'visit:book': (s, { reason, answers }, api) => {
      const id = api.nextId('OV');
      s.current = { id, reason, answers, joinedAt: new Date().toISOString(), status: 'Waiting', ahead: s.queue.length, clinicianId: '', chat: [], startedAt: '' };
      s.queue.push({ id: 'me', patient: PATIENT, reason: reasonOf(reason).label, joinedAt: s.current.joinedAt, severity: Number(answers.severity) || 0, me: true });
      return { log: `Joined the queue for ${reasonOf(reason).label.toLowerCase()} (${id})` };
    },
    // The clinic sees the next patient. In the demo this runs on a slow timer and from the "Move the queue on" control.
    'queue:advance': (s) => {
      const next = s.queue.find((q) => !q.me);
      if (!next || !s.current || s.current.status !== 'Waiting') {
        if (next && !s.current) { s.queue.splice(s.queue.indexOf(next), 1); s.served += 1; }
        return { log: false };
      }
      s.queue.splice(s.queue.indexOf(next), 1);
      s.served += 1;
      s.current.ahead = s.queue.filter((q) => !q.me).length;
      if (s.current.ahead === 0) {
        s.current.status = 'Ready';
        s.current.clinicianId = 'iyer';
        return { event: 'queue:ready', log: 'Dr. Anika Iyer is ready for you' };
      }
      return { log: false };
    },
    'consult:join': (s) => {
      s.current.status = 'In consult';
      s.current.startedAt = new Date().toISOString();
      s.queue = s.queue.filter((q) => !q.me);
      s.current.chat = [{ from: 'clinician', text: `Hello Lucas, I am ${clinician(s.current.clinicianId).name}. I have read your answers about the ${reasonOf(s.current.reason).label.toLowerCase()}. How are you feeling right now?`, at: new Date().toISOString() }];
      return { log: `Joined consult with ${clinician(s.current.clinicianId).name}` };
    },
    'consult:chat': (s, { text }) => {
      const c = s.current;
      c.chat.push({ from: 'patient', text, at: new Date().toISOString() });
      const n = c.chat.filter((m) => m.from === 'clinician').length - 1;
      c.chat.push({ from: 'clinician', text: REPLIES[Math.min(n, REPLIES.length - 1)], at: new Date().toISOString() });
      return { log: false };
    },
    'consult:end': (s, { notes } = {}) => {
      const c = s.current;
      const sum = SUMMARIES[c.reason];
      const minutes = Math.max(1, Math.round((Date.now() - new Date(c.startedAt).getTime()) / 60e3));
      s.visits.unshift({ id: c.id, patient: PATIENT, reason: reasonOf(c.reason).label, start: c.startedAt, clinicianId: c.clinicianId, minutes,
        status: 'Completed', ...sum, ...(notes ? { assessment: notes } : {}), intake: c.answers, isNew: true });
      s.lastVisitId = c.id;
      s.current = null;
      return { log: `Visit ${c.id} ended; summary added to My visits` };
    },
    'visit:leave': (s) => {
      const id = s.current?.id;
      s.queue = s.queue.filter((q) => !q.me);
      s.current = null;
      return { log: `Left the queue (${id})` };
    },
    'visit:read': (s, { id }) => { const v = s.visits.find((x) => x.id === id); if (v) v.isNew = false; return { log: false }; },
  },
});
