// Mavuno Agent state and actions: the credit-limit suggestion, enrolment with its deposit and instalment plan, deliveries,
// payment prompts and repayments. Every mobile-money step is simulated.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PACKAGES, VILLAGES, GROUPS } from './seed.js';

export { PACKAGES, VILLAGES, GROUPS };
export const pkgOf = (id) => PACKAGES.find((p) => p.id === id);
export const farmerOf = (s, id) => s.farmers.find((f) => f.id === id);
export const kes = (v) => `KES ${Math.round(v).toLocaleString('en-US')}`;
export const DEPOSIT = 0.1;
export const PRICE_PER_BAG = 2600; // a 90 kg bag of maize at harvest, the figure the limit is built on

/** Deposit then four monthly instalments, the first 30 days after enrolment. */
export function plan(pkg, from) {
  const dep = Math.round(pkg.price * DEPOSIT / 10) * 10;
  const rest = pkg.price - dep;
  const each = Math.floor(rest / 4 / 10) * 10;
  const start = new Date(from);
  return [{ n: 0, label: 'Deposit', amount: dep, due: start.toISOString() },
    ...[1, 2, 3, 4].map((n) => {
      const d = new Date(start.getTime() + n * 30 * 864e5);
      return { n, label: `Instalment ${n}`, amount: n === 4 ? rest - each * 3 : each, due: d.toISOString() };
    })];
}

/**
 * Scripted credit-limit suggestion from the farm profile: a share of last season's harvest value, plus other income,
 * capped by what the land can use. Returns the limit and the reasons shown to the agent.
 */
export function suggest({ acres, bags, income, group, repaidBefore }) {
  const harvest = bags * PRICE_PER_BAG;
  let limit = harvest * 0.28;
  const reasons = [`Last harvest ${bags} bags, about ${kes(harvest)}: 28% of that is ${kes(limit)}`];
  if (income > 0) { limit += income * 0.5; reasons.push(`Other income ${kes(income)} a month adds ${kes(income * 0.5)}`); }
  if (group && group !== 'No group') { limit *= 1.1; reasons.push('Member of a farmer group: +10%'); }
  if (repaidBefore) { limit *= 1.15; reasons.push('Repaid a previous package in full: +15%'); }
  const cap = acres * 8000;
  if (limit > cap) { reasons.push(`Capped at ${kes(cap)} for ${acres} ${acres === 1 ? 'acre' : 'acres'}`); limit = cap; }
  limit = Math.floor(limit / 100) * 100;
  return { limit, reasons };
}

const instFor = (f) => plan(pkgOf(f.pkg), f.enrolled).map((p) => ({
  id: `${f.id}-${p.n}`, farmer: f.id, name: f.name, label: p.label, n: p.n, amount: p.amount, due: p.due,
  status: p.n < f.paid ? 'Paid' : 'Scheduled', ref: p.n < f.paid ? `MM${(Number(f.id.slice(3)) * 7 + p.n * 13) % 9000 + 1000}X` : '',
})).map((i) => (i.status === 'Scheduled' && new Date(i.due) < Date.now() - 864e5 ? { ...i, status: 'Overdue' } : i.status === 'Scheduled' && new Date(i.due) < Date.now() + 14 * 864e5 ? { ...i, status: 'Due' } : i));

export const balance = (s, fid) => s.instalments.filter((i) => i.farmer === fid && i.status !== 'Paid').reduce((a, i) => a + i.amount, 0);
export const nextDue = (s, fid) => s.instalments.filter((i) => i.farmer === fid && i.status !== 'Paid').sort((a, b) => a.n - b.n)[0];

export const store = createStore({
  key: 'demo:mavuno-agent',
  seed: () => {
    const s = seed();
    const RANK = { Overdue: 0, Due: 1, Scheduled: 2, Paid: 3 };
    s.instalments = s.farmers.flatMap((f) => instFor(f)).sort((a, b) => RANK[a.status] - RANK[b.status] || new Date(a.due) - new Date(b.due));
    return s;
  },
  actions: {
    'draft:save': (s, d) => { s.draft = { ...(s.draft || {}), ...d }; return { log: false, event: d.step ? `enrol:step:${d.step}` : 'draft:save' }; },
    'draft:clear': (s) => { s.draft = null; return { log: false }; },
    'farmer:enrol': (s, d, api) => {
      const id = api.nextId('MV');
      const f = { id, name: d.name, phone: d.phone, nationalId: d.nationalId, village: d.village, group: d.group, acres: d.acres, bags: d.bags, pkg: d.pkg, enrolled: new Date().toISOString(), paid: 1, status: 'Awaiting delivery', limit: d.limit };
      s.farmers.unshift(f);
      const inst = instFor(f);
      inst[0].ref = `MM${Math.floor(1000 + (Number(id.slice(3)) * 37) % 9000)}X`;
      s.instalments.unshift(...inst);
      const v = s.visits.find((x) => x.kind === 'Enrolment' && x.who === d.name && x.status === 'Planned');
      if (v) { v.status = 'Done'; v.farmer = id; }
      s.visits.push({ id: `VS-${s.visits.length + 1}`, kind: 'Delivery', time: new Date(Date.now() + 2 * 864e5).toISOString(), who: d.name, farmer: id, village: d.village, note: pkgOf(d.pkg).name, status: 'Planned' });
      s.draft = null;
      return { log: `Enrolled ${d.name} (${id}) on ${pkgOf(d.pkg).name}; deposit ${kes(inst[0].amount)} received (simulated)`, event: 'farmer:enrol' };
    },
    'visit:done': (s, { id }) => {
      const v = s.visits.find((x) => x.id === id);
      v.status = 'Done';
      if (v.kind === 'Delivery') { const f = farmerOf(s, v.farmer); f.status = 'Active'; f.delivered = new Date().toISOString(); }
      return { log: `${v.kind} for ${v.who} done`, event: `visit:done:${v.kind === 'Delivery' ? 'delivery' : 'other'}` };
    },
    'pay:prompt': (s, { id }) => {
      const i = s.instalments.find((x) => x.id === id);
      i.prompted = new Date().toISOString();
      return { log: `Payment prompt for ${kes(i.amount)} sent to ${i.name} (simulated)`, event: 'pay:prompt' };
    },
    'pay:received': (s, { id }) => {
      const i = s.instalments.find((x) => x.id === id);
      i.status = 'Paid'; i.paidAt = new Date().toISOString(); i.ref = `MM${Math.floor(1000 + (i.amount * 7) % 9000)}X`;
      const f = farmerOf(s, i.farmer); f.paid = Math.max(f.paid, i.n + 1);
      if (!balance(s, f.id)) f.status = 'Repaid';
      return { log: `${kes(i.amount)} received from ${i.name}, ${i.label.toLowerCase()} (simulated)`, event: 'pay:received' };
    },
  },
});
