// Trestle state and actions: RFI answers, change events from RFIs, approving changes against the owner or the contingency,
// submittal review, daily logs, and the budget roll-up every view reads.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PROJECT, CODES, CONTINGENCY, COURT, TRADES } from './seed.js';

export { PROJECT, CODES, CONTINGENCY, COURT, TRADES };
export const usd = (v) => `${v < 0 ? '−' : ''}$${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
export const usdK = (v) => (v === 0 ? '$0' : `${v < 0 ? '−' : ''}$${(Math.abs(v) / 1000).toFixed(Math.abs(v) >= 100000 ? 0 : 1)}k`);
export const usdM = (v) => `${v < 0 ? '−' : ''}$${(Math.abs(v) / 1e6).toFixed(2)}M`;
export const codeOf = (id) => CODES.find((c) => c.id === id);
export const rfiOf = (s, id) => s.rfis.find((r) => r.id === id);
export const overdue = (r) => r.status === 'Open' && new Date(r.due) < Date.now();
export const daysLate = (r) => Math.max(0, Math.floor((Date.now() - new Date(r.due)) / 864e5));

/** Budget roll-up per code: revised = original + approved owner changes; forecast = revised + contingency draws + pending + risk. */
export function budget(s) {
  const rows = CODES.map((c) => {
    const ch = s.changes.filter((x) => x.code === c.id);
    const owner = ch.filter((x) => x.status === 'Approved' && x.funding === 'Owner change order').reduce((a, x) => a + x.amount, 0);
    const cont = ch.filter((x) => x.status === 'Approved' && x.funding === 'Contingency').reduce((a, x) => a + x.amount, 0);
    const pending = ch.filter((x) => x.status === 'Pending').reduce((a, x) => a + x.amount, 0);
    const revised = c.budget + owner + cont;
    const forecast = revised + pending + c.risk;
    return { ...c, owner, cont, approved: owner + cont, pending, revised, forecast, variance: revised - forecast };
  });
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const contUsed = sum('cont');
  return { rows, original: sum('budget'), approved: sum('approved'), revised: sum('revised'), pending: sum('pending'), forecast: sum('forecast'), variance: sum('variance'), toDate: sum('toDate'), contingency: CONTINGENCY - contUsed, contUsed, contract: PROJECT.contract + sum('owner') };
}
const nextCE = (s) => `CE-0${Math.max(...s.changes.map((c) => Number(c.id.slice(3)))) + 1}`;

/** Days behind: the seeded slip plus schedule impacts from RFIs answered in the demo (Batch 3 review). */
export const behind = (s) => PROJECT.behind + s.rfis.reduce((a, r) => a + (r.addedDays || 0), 0);

export const store = createStore({
  key: 'demo:trestle',
  seed,
  actions: {
    'rfi:open': (s, { id }) => ({ log: false, event: overdue(rfiOf(s, id)) ? 'rfi:open:overdue' : 'rfi:open' }),
    'rfi:answer': (s, { id, answer, cost, days, code }) => {
      const r = rfiOf(s, id);
      Object.assign(r, { answer, cost, days, addedDays: days || 0, code, status: 'Answered', court: 'Trestle (GC)', answeredAt: new Date().toISOString() });
      return { log: `${id} answered${cost ? `: cost impact ${usd(cost)}` : ''}${days ? `, ${days} ${days === 1 ? 'day' : 'days'}` : ''}`, event: cost ? 'rfi:answer:cost' : 'rfi:answer' };
    },
    'rfi:convert': (s, { id }) => {
      const r = rfiOf(s, id);
      const ce = nextCE(s);
      s.changes.unshift({ id: ce, title: r.subject.replace(/ at .*$/, ''), code: r.code, amount: r.cost, source: r.id, status: 'Pending', funding: '', at: new Date().toISOString() });
      r.ce = ce;
      return { log: `${id} converted to change event ${ce}, ${usd(r.cost)} on ${r.code} ${codeOf(r.code).name}`, event: 'ce:create' };
    },
    'rfi:close': (s, { id }) => { rfiOf(s, id).status = 'Closed'; return { log: `${id} closed` }; },
    'ce:approve': (s, { id, funding }) => {
      const c = s.changes.find((x) => x.id === id);
      Object.assign(c, { status: 'Approved', funding, approvedAt: new Date().toISOString() });
      return { log: `${id} approved as ${funding.toLowerCase()}: ${usd(c.amount)}`, event: 'ce:approve' };
    },
    'ce:void': (s, { id }) => { const c = s.changes.find((x) => x.id === id); c.status = 'Void'; return { log: `${id} voided` }; },
  },
});
