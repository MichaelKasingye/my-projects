// Rounds state and actions: referrals open a secure thread with the structured note as the first message.
import { createStore } from '../../assets/js/core/store.js';
import { seed, ME } from './seed.js';

export { ME };
export const URGENCY = ['Routine', 'Soon (2 weeks)', 'Urgent (48 h)'];
export const INVESTIGATIONS = ['ECG', 'Echo report', 'Bloods (last 3 months)', 'Chest X-ray', '24 h Holter'];

export function referralText(r, c) {
  return [
    `REFERRAL ${r.id} · ${r.urgency.toUpperCase()}`,
    `To: ${c.name}, ${c.specialty}, ${c.hospital}`,
    `Patient: ${r.patient} (identifiers in the hospital record)`,
    `Question: ${r.question}`,
    r.history ? `Relevant history: ${r.history}` : '',
    r.meds ? `Current medicines: ${r.meds}` : '',
    r.attached.length ? `Attached: ${r.attached.join(', ')}` : 'Attached: none',
    `Referrer: ${ME}`,
  ].filter(Boolean).join('\n');
}

export const store = createStore({
  key: 'demo:rounds',
  seed,
  actions: {
    'referral:send': (s, form, api) => {
      const c = s.clinicians.find((x) => x.id === form.to);
      const id = api.nextId('RF');
      const threadId = `t-${id}`;
      const r = { id, ...form, status: 'Sent', at: new Date().toISOString(), threadId };
      s.referrals.unshift(r);
      s.threads.unshift({ id: threadId, subject: `Referral ${id}: ${form.question.slice(0, 48)}${form.question.length > 48 ? '…' : ''}`, from: c.name, status: 'Waiting', at: r.at, tag: 'Referral',
        messages: [{ from: ME, me: true, text: referralText(r, c), at: r.at }] });
      s.lastReferral = id;
      return { log: `Sent referral ${id} to ${c.name} (${form.urgency})` };
    },
    // the specialist reads and accepts (in the demo this happens when you open the thread a moment later)
    'referral:accept': (s, { id }) => {
      const r = s.referrals.find((x) => x.id === id);
      if (!r || r.status !== 'Sent') return { log: false };
      const c = s.clinicians.find((x) => x.id === r.to);
      r.status = 'Accepted';
      const t = s.threads.find((x) => x.id === r.threadId);
      t.messages.push({ from: c.name, text: `Thanks, accepted. ${r.urgency.startsWith('Urgent') ? 'We will see them within 48 hours; my registrar will call the ward today.' : 'Our clinic will send the appointment directly to the patient.'} (Scripted demo reply.)`, at: new Date().toISOString() });
      t.status = 'Open';
      t.unread = true;
      t.at = new Date().toISOString();
      return { log: `${c.name} accepted referral ${id}` };
    },
    'thread:start': (s, { to }) => {
      const c = s.clinicians.find((x) => x.id === to);
      let t = s.threads.find((x) => x.from === c.name && x.tag === 'Direct');
      if (!t) {
        t = { id: `t-dm-${to}`, subject: `Direct message with ${c.name}`, from: c.name, status: 'Open', at: new Date().toISOString(), tag: 'Direct', messages: [] };
        s.threads.unshift(t);
      }
      s.lastThread = t.id;
      return { log: false };
    },
  },
});
