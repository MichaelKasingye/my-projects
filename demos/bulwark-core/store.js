// Bulwark Core state and actions: endorsements re-rate the policy and bill the pro-rata difference;
// claims are checked against the policy term and lapse status before any payment.
import { createStore } from '../../assets/js/core/store.js';
import { seed, VEHICLE_TYPES, RADIUS, vehiclePremium, policyPremium } from './seed.js';

export { VEHICLE_TYPES, RADIUS, vehiclePremium, policyPremium };

const midnight = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const daysBetween = (a, b) => Math.round((midnight(b) - midnight(a)) / 864e5);

/** Re-rate an auto policy with an extra vehicle and price the endorsement for the rest of the term. */
export function quoteEndorsement(policy, vehicle, now = new Date()) {
  const before = policyPremium(policy);
  const after = policyPremium({ ...policy, vehicles: [...policy.vehicles, vehicle] });
  const days = Math.max(0, daysBetween(now, policy.expires));
  const term = daysBetween(policy.effective, policy.expires);
  return { before, after, annualChange: after - before, days, term, charge: Math.round(((after - before) * days) / term) };
}

/** Coverage check: the loss must fall inside the policy term and before any lapse. */
export function coverageCheck(claim, policy) {
  const loss = new Date(claim.lossDate);
  if (loss < new Date(policy.effective)) return { ok: false, reason: `Loss on ${short(claim.lossDate)} is before the policy started on ${short(policy.effective)}.` };
  if (loss > new Date(policy.expires)) return { ok: false, reason: `Loss is after the policy expired on ${short(policy.expires)}.` };
  if (policy.lapsedOn && loss >= new Date(policy.lapsedOn)) return { ok: false, reason: `Policy lapsed for non-payment on ${short(policy.lapsedOn)}, ${daysBetween(policy.lapsedOn, claim.lossDate)} days before the loss.` };
  return { ok: true, reason: `${policy.line} ${policy.id} was in force on ${short(claim.lossDate)} and premium is paid.` };
}
const short = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const policyOf = (s, id) => s.policies.find((p) => p.id === id);
export const accountOf = (s, id) => s.accounts.find((a) => a.id === id);

export const store = createStore({
  key: 'demo:bulwark-core',
  seed,
  actions: {
    'account:open': (_s, { id }) => ({ log: false, event: 'account:open', id }),
    'policy:endorse': (s, { policyId, vehicle }, api) => {
      const p = policyOf(s, policyId);
      const q = quoteEndorsement(p, vehicle);
      p.vehicles.push(vehicle);
      const id = `${p.id}-E${p.endorsements.length + 1}`;
      p.endorsements.unshift({ id, at: new Date().toISOString(), text: `Vehicle added: ${vehicle.year} ${vehicle.make} (${vehicle.type})`, change: q.annualChange, charge: q.charge });
      const inv = { id: api.nextId('INV-89'), account: p.account, policy: p.id, kind: `Endorsement ${id}`, due: new Date(Date.now() + 30 * 864e5).toISOString(), amount: q.charge, status: 'Due' };
      s.invoices.unshift(inv);
      s.lastEndorsement = { id, invoice: inv.id };
      return { log: `Endorsed ${p.id}: added ${vehicle.year} ${vehicle.make}, premium $${q.before.toLocaleString('en-US')} → $${q.after.toLocaleString('en-US')}, billed $${q.charge.toLocaleString('en-US')} (${inv.id})`, event: 'policy:endorse' };
    },
    'claim:check': (s, { id }) => {
      const c = s.claims.find((x) => x.id === id);
      const r = coverageCheck(c, policyOf(s, c.policy));
      c.checked = { ok: r.ok, at: new Date().toISOString() };
      return { log: `Coverage check on ${id}: ${r.ok ? 'covered' : 'no coverage'}`, event: 'claim:check' };
    },
    'claim:pay': (s, { id, amount }) => {
      const c = s.claims.find((x) => x.id === id);
      if (!coverageCheck(c, policyOf(s, c.policy)).ok) return { log: false, event: 'claim:pay-blocked' };
      c.paid += amount;
      c.reserve = Math.max(0, c.reserve - amount);
      if (!c.reserve) c.status = 'Closed';
      return { log: `Paid $${amount.toLocaleString('en-US')} on ${id} (simulated)`, event: 'claim:pay' };
    },
    'claim:deny': (s, { id }) => {
      const c = s.claims.find((x) => x.id === id);
      c.status = 'Denied'; c.reserve = 0;
      return { log: `Denied ${id}: no coverage on the loss date`, event: 'claim:deny' };
    },
    'invoice:pay': (s, { id }) => {
      const inv = s.invoices.find((x) => x.id === id);
      inv.status = 'Paid';
      return { log: `Payment recorded on ${id} (simulated)`, event: 'invoice:pay' };
    },
    'invoice:remind': (s, { id }) => {
      const inv = s.invoices.find((x) => x.id === id);
      inv.notices = (inv.notices || 0) + 1;
      return { log: `Reminder ${inv.notices} sent for ${id} (simulated)` };
    },
  },
});
