// Murmuration state, actions and the models behind the numbers: segment size from a rule, and a flow funnel where each
// message converts a share of the contacts still in the flow (emails fade with each send; an SMS converts better but
// only reaches contacts with SMS consent). Edits to a live flow wait in a draft until they are put live.
import { createStore } from '../../assets/js/core/store.js';
import { seed, SHOP } from './seed.js';

export { SHOP };
export const CONTACTS = 12400;
export const BUYERS = 7160;
export const SMS_REACH = 0.38;
export const SMS_LIFT = 1.4;
export const RULES = [
  { kind: 'lastOrder', label: 'Last order more than N days ago', unit: 'days' },
  { kind: 'orders', label: 'Orders at least N', unit: 'orders' },
  { kind: 'spent', label: 'Spent at least $N', unit: 'dollars' },
  { kind: 'checkout', label: 'Started checkout in the last N days, no order', unit: 'days' },
];
export const SPECIAL = { never: 'Subscribed, never ordered', sms: 'Gave SMS consent' };
const SMS_SHARE = { lastOrder: 0.31, orders: 0.41, spent: 0.43, checkout: 0.37, never: 0, sms: 1 };

export const ruleText = (r) => (SPECIAL[r.kind] ? SPECIAL[r.kind] : ({
  lastOrder: `Last order more than ${r.n} days ago`, orders: `${r.n} or more orders`, spent: `Spent $${r.n.toLocaleString('en-US')} or more`, checkout: `Started checkout in the last ${r.n} days, no order`,
})[r.kind]);
export function segmentSize(r) {
  switch (r.kind) {
    case 'lastOrder': return Math.round(BUYERS * Math.exp(-r.n / 140));
    case 'orders': return Math.round(BUYERS * 0.42 ** Math.max(0, r.n - 1));
    case 'spent': return Math.round(BUYERS * Math.exp(-r.n / 190));
    case 'checkout': return Math.min(CONTACTS, Math.round(70 * r.n));
    case 'never': return 5240;
    case 'sms': return 2960;
    default: return 0;
  }
}
export const smsReach = (r) => Math.round(segmentSize(r) * SMS_SHARE[r.kind]);
export const segOf = (s, id) => s.segments.find((x) => x.id === id);
export const audienceOf = (s, c) => { const g = segOf(s, c.segment); if (!g) return 0; return c.channel === 'SMS' ? smsReach(g.rule) : segmentSize(g.rule); };

/** Funnel for a list of steps: per step {reached, converted}; totals. */
export function simulate(flow, steps) {
  let remaining = flow.entrants; let emails = 0; let converted = 0;
  const per = steps.map((st) => {
    if (st.kind === 'email') {
      const r = flow.rate * 0.5 ** emails; emails += 1;
      const c = remaining * r; const out = { reached: remaining, converted: c }; remaining -= c; converted += c; return out;
    }
    if (st.kind === 'sms') {
      const reached = remaining * SMS_REACH; const c = reached * flow.rate * SMS_LIFT;
      const out = { reached, converted: c }; remaining -= c; converted += c; return out;
    }
    return null;
  });
  return { per, converted, revenue: converted * flow.aov, rate: converted / flow.entrants };
}
export const stepsOf = (f) => f.draft || f.steps;
export const liveRevenue = (f) => (f.status === 'Live' ? simulate(f, f.steps).revenue : 0);
export const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
export const num = (v) => Math.round(v).toLocaleString('en-US');
export const hoursText = (h) => (h % 24 === 0 ? `${h / 24} day${h === 24 ? '' : 's'}` : `${h} hour${h === 1 ? '' : 's'}`);
export const stepText = (st) => ({
  wait: () => `Wait ${hoursText(st.hours)}`, email: () => `Email: ${st.subject}`, sms: () => `SMS: ${st.text}`, condition: () => `If ${st.test.toLowerCase()}, leave the flow`,
})[st.kind]();

/** Why a step list cannot go live, or null. */
export function publishProblem(steps) {
  if (!steps.some((st) => st.kind === 'email' || st.kind === 'sms')) return 'A flow needs at least one email or SMS.';
  const last = steps[steps.length - 1];
  if (last.kind === 'wait' || last.kind === 'condition') return `A flow can't end with a ${last.kind}. Add a message after it or remove it.`;
  return null;
}

const ensureDraft = (f) => { if (!f.draft) f.draft = f.steps.map((x) => ({ ...x })); return f.draft; };

export const store = createStore({
  key: 'demo:murmuration',
  seed,
  actions: {
    'flow:open': (s, { id }) => { s.openFlow = id; return { log: false, event: 'flow:open' }; },
    'flow:insert': (s, { id, at, steps }) => {
      const f = s.flows.find((x) => x.id === id);
      const list = f.status === 'Live' ? ensureDraft(f) : f.steps;
      list.splice(at, 0, ...steps);
      const msg = steps.find((x) => x.kind !== 'wait') || steps[0];
      return { log: `${f.name}: added ${steps.map((x) => stepText(x).split(':')[0].toLowerCase()).join(' then ')}${f.status === 'Live' ? ' (not live yet)' : ''}`, event: msg.kind === 'sms' ? 'flow:sms' : 'flow:step' };
    },
    'flow:remove': (s, { id, at }) => {
      const f = s.flows.find((x) => x.id === id);
      const list = f.status === 'Live' ? ensureDraft(f) : f.steps;
      const [gone] = list.splice(at, 1);
      return { log: `${f.name}: removed ${stepText(gone).split(':')[0].toLowerCase()}${f.status === 'Live' ? ' (not live yet)' : ''}`, event: 'flow:step' };
    },
    'flow:publish': (s, { id }) => {
      const f = s.flows.find((x) => x.id === id);
      const before = liveRevenue(f);
      if (f.draft) { f.steps = f.draft; f.draft = null; }
      const was = f.status; f.status = 'Live';
      return { log: `${f.name}: ${was === 'Live' ? 'changes put live' : 'turned live'}; projected ${usd(liveRevenue(f))} over 30 days (was ${usd(before)})`, event: 'flow:publish' };
    },
    'flow:discard': (s, { id }) => { const f = s.flows.find((x) => x.id === id); f.draft = null; return { log: `${f.name}: draft changes discarded`, event: 'flow:discard' }; },
    'flow:pause': (s, { id }) => { const f = s.flows.find((x) => x.id === id); f.status = 'Paused'; return { log: `${f.name}: paused`, event: 'flow:pause' }; },
    'segment:create': (s, rec, api) => {
      const id = api.nextId('SG');
      s.segments.push({ id, name: rec.name, rule: { kind: rec.kind, n: rec.n } });
      return { log: `${id}: segment ${rec.name}, ${num(segmentSize({ kind: rec.kind, n: rec.n }))} contacts`, event: 'segment:create' };
    },
    'segment:remove': (s, { id }) => { const g = segOf(s, id); s.segments = s.segments.filter((x) => x.id !== id); return { log: `Removed segment ${g.name}`, event: 'segment:remove' }; },
    'campaign:create': (s, rec, api) => {
      const id = api.nextId('C');
      s.campaigns.unshift({ id, name: rec.name, channel: rec.channel, segment: rec.segment, content: rec.content, status: 'Draft', sendAt: rec.sendAt || '', sent: 0, opens: 0, clicks: 0, revenue: 0, unsubs: 0 });
      return { log: `${id}: ${rec.channel} campaign ${rec.name} drafted`, event: 'campaign:create' };
    },
    'campaign:set': (s, { id, patch, log }) => { Object.assign(s.campaigns.find((x) => x.id === id), patch); return { log, event: 'campaign:set' }; },
  },
});
