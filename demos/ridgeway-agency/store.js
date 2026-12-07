// Ridgeway state and actions: binding a renewal renews the policy with the best quote and books the expected commission;
// a scripted risk score explains which renewals might be lost.
import { createStore } from '../../assets/js/core/store.js';
import { seed, STAGES, CARRIERS } from './seed.js';

export { STAGES, CARRIERS };
export const carrier = (id) => CARRIERS.find((c) => c.id === id);
export const policyOf = (s, id) => s.policies.find((p) => p.id === id);
export const clientOf = (s, id) => s.clients.find((c) => c.id === id);
export const daysTo = (d) => { const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); };
export const bestQuote = (r) => [...r.quotes].sort((a, b) => a.premium - b.premium)[0] || null;

/** Renewal risk (scripted): price rise, claims, short tenure and silence all raise it. Returns {score, level, reasons}. */
export function risk(s, r) {
  const p = policyOf(s, r.policy);
  const cl = clientOf(s, p.client);
  const reasons = [];
  let score = 15;
  const q = bestQuote(r);
  if (q) {
    const change = (q.premium - p.premium) / p.premium;
    if (change > 0.1) { score += 35; reasons.push(`best quote is ${Math.round(change * 100)}% above current premium`); } else if (change > 0.04) { score += 15; reasons.push(`price up ${Math.round(change * 100)}%`); }
  }
  if (cl.claims >= 2) { score += 20; reasons.push(`${cl.claims} claims this term`); } else if (cl.claims === 1) { score += 8; reasons.push('1 claim this term'); }
  const years = Math.floor(-daysTo(cl.since) / 365);
  if (years < 2) { score += 15; reasons.push(`client for ${years < 1 ? 'under a year' : '1 year'}`); }
  const silent = -daysTo(r.touched);
  if (silent > 21 && daysTo(p.expires) < 75) { score += 20; reasons.push(`no contact for ${silent} days`); }
  if (!reasons.length) reasons.push('long-standing client, stable price, no claims');
  score = Math.min(95, score);
  return { score, level: score >= 60 ? 'High' : score >= 35 ? 'Medium' : 'Low', reasons };
}

export const store = createStore({
  key: 'demo:ridgeway-agency',
  seed,
  actions: {
    'renewal:move': (s, { id, to }, api) => {
      const r = s.renewals.find((x) => x.id === id);
      const p = policyOf(s, r.policy);
      const cl = clientOf(s, p.client);
      const from = r.stage;
      r.stage = to;
      r.touched = new Date().toISOString();
      if (to === 'Bound') {
        const q = bestQuote(r);
        const prevCarrier = p.carrier;
        p.carrier = q.carrier;
        p.premium = q.premium;
        const exp = new Date(p.expires); exp.setFullYear(exp.getFullYear() + 1);
        p.expires = exp.toISOString();
        p.status = 'Active';
        const cm = { id: api.nextId('CM'), policy: p.id, carrier: q.carrier, premium: q.premium, kind: prevCarrier === q.carrier ? 'Renewal' : 'New business', period: 'Next month',
          expected: Math.round(q.premium * carrier(q.carrier).rate), statement: Math.round(q.premium * carrier(q.carrier).rate), received: 0, status: 'Expected', fresh: true };
        s.commissions.unshift(cm);
        r.nextStep = `Bound with ${carrier(q.carrier).name}; send documents`;
        cl.activity.unshift({ at: new Date().toISOString(), kind: 'Bound', text: `${p.line} ${p.id} renewed with ${carrier(q.carrier).name} at $${q.premium.toLocaleString('en-US')}.` });
        return { log: `Bound ${cl.name} ${p.line} with ${carrier(q.carrier).name}, $${q.premium.toLocaleString('en-US')}; commission $${cm.expected} expected`, event: 'renewal:bound' };
      }
      if (to === 'Lost') { p.status = 'Lost'; cl.activity.unshift({ at: new Date().toISOString(), kind: 'Lost', text: `${p.line} ${p.id} marked lost.` }); }
      if (from === 'Lost' && to !== 'Lost') p.status = 'Renewing';
      return { log: `${cl.name} ${p.line}: ${from} → ${to}`, event: 'renewal:move' };
    },
    'client:open': () => ({ log: false }),
    'client:note': (s, { id, kind, text }) => {
      clientOf(s, id).activity.unshift({ at: new Date().toISOString(), kind, text });
      return { log: `${kind} logged for ${clientOf(s, id).name}` };
    },
    'commission:match': (s, { carrierId }) => {
      let n = 0;
      s.commissions.filter((c) => c.carrier === carrierId && c.status === 'Expected' && c.statement && !c.fresh).forEach((c) => {
        c.received = c.statement;
        c.status = c.statement < c.expected ? 'Short paid' : 'Received';
        n += 1;
      });
      return { log: `Matched ${n} lines from the ${carrier(carrierId).name} statement (simulated)`, event: 'commission:match' };
    },
  },
});
