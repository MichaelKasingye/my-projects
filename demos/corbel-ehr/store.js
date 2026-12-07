// Corbel EHR state and actions: the chart's codes drive the claim; signing makes a complete claim Ready.
import { createStore } from '../../assets/js/core/store.js';
import { seed, CODES, CLINICIANS, codeInfo, claimGaps, syncClaim } from './seed.js';

export { CODES, CLINICIANS, codeInfo, claimGaps };

const enc = (s, id) => s.encounters.find((e) => e.id === id);
const patient = (s, id) => s.patients.find((p) => p.id === id);
export const patientOf = (s, e) => patient(s, e.patientId);

function claimFor(s, e) {
  let c = s.claims.find((x) => x.encounterId === e.id);
  if (!c && e.codes.length) {
    const p = patient(s, e.patientId);
    c = { id: `CL-${e.id.slice(2)}`, encounterId: e.id, patient: p.name, date: e.start, codes: [], amount: 0, payer: p.payer, status: '' };
    s.claims.unshift(c);
  }
  if (c) syncClaim(c, e);
  return c;
}

export const store = createStore({
  key: 'demo:corbel-ehr',
  seed,
  actions: {
    'chart:open': (s, { id }) => {
      s.lastChart = id;
      return { log: false, event: `chart:open:${id}` };
    },
    'chart:note': (s, { id, section, text }) => {
      enc(s, id).note[section] = text;
      return { log: false };
    },
    'chart:code-add': (s, { id, code }) => {
      const e = enc(s, id);
      if (e.status === 'Signed' || e.codes.includes(code)) return { log: false };
      e.codes.push(code);
      claimFor(s, e);
      return { log: `Added ${code} (${codeInfo(code).desc}) to ${patientOf(s, e).name}'s chart` };
    },
    'chart:code-remove': (s, { id, code }) => {
      const e = enc(s, id);
      if (e.status === 'Signed') return { log: false };
      e.codes = e.codes.filter((c) => c !== code);
      claimFor(s, e);
      return { log: `Removed ${code} from ${patientOf(s, e).name}'s chart` };
    },
    'chart:sign': (s, { id, by }) => {
      const e = enc(s, id);
      const gaps = claimGaps(e.codes);
      if (gaps.length || e.status === 'Signed') return { log: false, event: 'chart:sign-blocked' };
      e.status = 'Signed';
      e.signedAt = new Date().toISOString();
      e.signedBy = by;
      const a = s.appointments.find((x) => x.id === e.apptId);
      if (a) { a.chart = 'Signed'; if (a.status === 'In room') a.status = 'Checked out'; }
      const c = claimFor(s, e);
      return { log: `Signed ${patientOf(s, e).name}'s chart; claim ${c.id} is ${c.status}` };
    },
    'appointment:book': (s, rec, api) => {
      const n = api.nextId('A').slice(2);
      const p = patient(s, rec.patientId);
      s.appointments.push({ ...rec, id: `A-${n}`, patient: p.name, status: 'Booked', chart: 'Not started' });
      s.encounters.push({ id: `E-${n}`, apptId: `A-${n}`, patientId: p.id, clinician: rec.resource, type: rec.title, start: rec.start, note: { s: '', o: '', a: '', p: '' }, codes: [], status: 'Open', signedAt: null });
      const who = CLINICIANS.find((c) => c.id === rec.resource);
      return { log: `Booked ${p.name} (${rec.title.toLowerCase()}) with ${who.name}, ${new Date(rec.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` };
    },
    'intake:review':(s, { id }) => {
      const f = s.intake.find((x) => x.id === id);
      if (f.status === 'Reviewed') return { log: false };
      f.status = 'Reviewed';
      const a = s.appointments.find((x) => x.id === f.apptId);
      if (a && a.chart === 'Intake pending') a.chart = 'Open';
      return { log: `Reviewed intake ${id} for ${f.patient}` };
    },
    'claims:submit-ready': (s) => {
      const ready = s.claims.filter((c) => c.status === 'Ready');
      ready.forEach((c) => { c.status = 'Submitted'; c.submittedAt = new Date().toISOString(); });
      return { log: `Submitted ${ready.length} ready ${ready.length === 1 ? 'claim' : 'claims'} (simulated)` };
    },
  },
});
