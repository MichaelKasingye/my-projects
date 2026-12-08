// Gablework state and actions: opening a job, a client choosing a finish (a price difference from the allowance becomes a
// change order to sign), change orders created, signed, declined or withdrawn, and the schedule they move.
import { createStore } from '../../assets/js/core/store.js';
import { seed, BUILDER, PHASES, CATEGORIES, OPTIONS } from './seed.js';

export { BUILDER, PHASES, CATEGORIES, OPTIONS };
export const usd = (v) => `${v < 0 ? '−' : ''}$${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
export const signed = (v) => (v > 0 ? `+${usd(v)}` : v < 0 ? usd(v) : '$0');
export const isClient = (ctx) => ctx.persona === 'Client';
export const CLIENT_JOB = 'J-104';
export const jobOf = (s, id) => s.jobs.find((j) => j.id === id);
export const currentJob = (s, ctx) => jobOf(s, isClient(ctx) ? CLIENT_JOB : s.job);
export const optOf = (id) => OPTIONS.find((o) => o.id === id);
export const catOf = (key) => CATEGORIES.find((c) => c.key === key);
const DAY = 864e5;

export const contract = (s, jobId) => jobOf(s, jobId).base + s.changes.filter((c) => c.job === jobId && c.status === 'Approved').reduce((a, c) => a + c.amount, 0);
export const pendingCO = (s, cat) => s.changes.find((c) => c.job === CLIENT_JOB && c.cat === cat && c.status === 'Awaiting client');

/** A selection is decided when it is chosen and any change order it raised is signed. */
export function selectionState(s, cat) {
  const id = s.chosen[cat];
  if (!id) return 'Not chosen';
  return pendingCO(s, cat) ? 'Awaiting signature' : 'Decided';
}

/** Phases with dates: approved change-order days lengthen their phase and push every later phase. */
export function phasesOf(s, jobId) {
  const job = jobOf(s, jobId);
  const t0 = new Date(job.start).getTime();
  const now = Date.now();
  let shift = 0;
  return PHASES.map((p) => {
    const extra = s.changes.filter((c) => c.job === jobId && c.status === 'Approved' && c.phase === p.key).reduce((a, c) => a + c.days, 0);
    const start = t0 + (p.at + shift) * DAY;
    const end = start + (p.len + extra) * DAY;
    shift += extra;
    const sels = jobId === CLIENT_JOB ? CATEGORIES.filter((c) => c.phase === p.key).map((c) => ({ ...c, due: start - c.lead * DAY, state: selectionState(s, c.key) })) : [];
    const blocking = sels.filter((x) => x.state !== 'Decided' && x.due - now < 7 * DAY);
    let status = end < now ? 'Done' : start <= now ? 'In progress' : 'Scheduled';
    if (status !== 'Done' && blocking.length) status = blocking.some((x) => x.state === 'Not chosen') ? 'Waiting on client' : 'Waiting on signature';
    return { ...p, start, end, extra, sels, blocking, status };
  });
}
export const finishOf = (s, jobId) => phasesOf(s, jobId).at(-1).end;

/** Change-order numbers are zero-padded to three digits: CO-014, then CO-100 (not CO-0100). */
const coId = (api) => `CO-${api.nextId('CO').slice(3).padStart(3, '0')}`;

export const store = createStore({
  key: 'demo:gablework',
  seed,
  actions: {
    'job:open': (s, { id }) => { s.job = id; return { log: false, event: 'job:open' }; },
    'selection:choose': (s, { id }, api) => {
      const o = optOf(id); const c = catOf(o.cat);
      const old = pendingCO(s, o.cat);
      if (old) old.status = 'Withdrawn';
      s.chosen[o.cat] = id;
      const diff = o.price - c.allowance;
      let co = null;
      if (diff !== 0) {
        co = coId(api);
        s.changes.unshift({ id: co, job: CLIENT_JOB, title: `${c.name} ${diff > 0 ? 'upgrade' : 'credit'}: ${o.name}`, amount: diff, days: o.extraDays, phase: c.phase, cat: o.cat, source: 'Selection', status: 'Awaiting client', at: new Date().toISOString() });
      }
      return { log: `${c.name} chosen: ${o.name}${co ? `, ${signed(diff)} against the allowance as ${co}` : ', within the allowance'}`, event: 'selection:choose' };
    },
    'co:create': (s, { title, amount, days, phase, job }, api) => {
      const id = coId(api);
      s.changes.unshift({ id, job, title, amount, days, phase, source: 'Builder', status: 'Awaiting client', at: new Date().toISOString() });
      return { log: `${id} sent to the client: ${title}, ${signed(amount)}${days ? `, ${days} days` : ''}`, event: 'co:create' };
    },
    'co:approve': (s, { id }) => {
      const c = s.changes.find((x) => x.id === id);
      Object.assign(c, { status: 'Approved', signedAt: new Date().toISOString() });
      return { log: `${id} approved and signed by the client: ${signed(c.amount)}${c.days ? `, ${c.days} days` : ''}`, event: 'co:approve' };
    },
    'co:decline': (s, { id }) => {
      const c = s.changes.find((x) => x.id === id);
      c.status = 'Declined';
      if (c.cat) delete s.chosen[c.cat];
      return { log: `${id} declined by the client${c.cat ? `; ${catOf(c.cat).name} is open again` : ''}`, event: 'co:decline' };
    },
    'co:withdraw': (s, { id }) => { s.changes.find((x) => x.id === id).status = 'Withdrawn'; return { log: `${id} withdrawn`, event: 'co:withdraw' }; },
  },
});
