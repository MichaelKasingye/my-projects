// Halden Care state and actions. Prescription actions are simulated: no real pharmacy or prescriber is contacted.
import { createStore } from '../../assets/js/core/store.js';
import { seed } from './seed.js';

const now = () => new Date().toISOString();

function thread(s, { subject, from, tag, text, status = 'Open' }) {
  const id = `T-${s.__seq += 1}`;
  s.threads.unshift({ id, subject, from, tag, status, unread: true, at: now(), messages: [{ from, text, at: now() }] });
  return id;
}

export const store = createStore({
  key: 'demo:halden-care',
  seed,
  actions: {
    'result:open': (s, { id }) => {
      const r = s.results.find((x) => x.id === id);
      if (r) r.viewed = true;
      return {};
    },
    'refill:request': (s, { medId, note }, api) => {
      const med = s.medications.find((m) => m.id === medId);
      const id = api.nextId('RF');
      s.refills.unshift({ id, medId, medName: med.name, requestedAt: now(), status: 'Requested', pharmacy: s.patient.pharmacy, note: note || '' });
      med.status = 'Refill requested';
      thread(s, {
        subject: `Refill request ${id}: ${med.name}`,
        from: 'Riverside Pharmacy',
        tag: 'Pharmacy',
        text: `We have your request for ${med.name} (${med.quantity}). ${med.prescriber}'s team reviews refills within 4 working hours; we will message you here when it is ready to collect.`,
      });
      return { log: `Refill requested: ${med.name} (${id})`, kind: 'refill' };
    },
    'refill:decide': (s, { id, approve, by }) => {
      const rf = s.refills.find((x) => x.id === id);
      const med = s.medications.find((m) => m.id === rf.medId);
      rf.status = approve ? 'Approved' : 'Declined';
      rf.decidedBy = by;
      rf.decidedAt = now();
      if (approve) {
        med.status = 'Active';
        med.refillsLeft = Math.max(0, med.refillsLeft - 1);
        med.supplyDays += 28;
        med.lastFilled = now();
      } else {
        med.status = 'Active';
      }
      thread(s, {
        subject: approve ? `${med.name} approved` : `${med.name}: please book a review`,
        from: approve ? 'Riverside Pharmacy' : med.prescriber,
        tag: approve ? 'Pharmacy' : 'Medication',
        text: approve ? `Your ${med.name} refill was approved by ${by} and will be ready to collect after 16:00.`
          : `I would like to see you before renewing ${med.name}. Please book a 15-minute medication review.`,
      });
      return { log: `Refill ${approve ? 'approved' : 'declined'}: ${med.name} (${by})`, kind: 'refill' };
    },
    'message:new': (s, { to, subject, text, tag }) => {
      const id = `T-${s.__seq += 1}`;
      s.threads.unshift({ id, subject, from: to, tag, status: 'Open', at: now(), messages: [{ from: s.patient.name, text, at: now(), me: true }] });
      return { log: `Message sent to ${to}: ${subject}`, kind: 'message' };
    },
  },
});
