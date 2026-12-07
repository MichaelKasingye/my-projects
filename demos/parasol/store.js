// Parasol state and actions: a scripted quote priced as you answer, and an instant claim decision against the policy.
import { createStore } from '../../assets/js/core/store.js';
import { seed, COVERAGES, HOLDER, ACCOUNT } from './seed.js';

export { COVERAGES, HOLDER, ACCOUNT };
export const coverage = (key) => COVERAGES.find((c) => c.key === key);

/** Quote questions in order. Each answer changes the monthly price. */
export const QUESTIONS = [
  { key: 'home', ask: 'What kind of place do you rent?', options: ['Apartment', 'House', 'Room in a shared home'] },
  { key: 'zip', ask: 'What is the 5-digit ZIP code of the place you rent?', input: 'zip' },
  { key: 'belongings', ask: 'Roughly what would it cost to replace everything you own?', options: ['$15,000', '$25,000', '$40,000'] },
  { key: 'bike', ask: 'Do you own a bicycle worth more than $500?', options: ['Yes, add bicycle cover', 'No'] },
  { key: 'deductible', ask: 'How much would you pay towards each claim yourself? A higher deductible lowers the price.', options: ['$250', '$500', '$1,000'] },
];

const HOME = { Apartment: 9.5, House: 14, 'Room in a shared home': 7 };
const DEDUCTIBLE = { $250: 2.4, $500: 0, '$1,000': -2.6 };
/** ZIPs starting 1 or 9 are priced as dense cities in this demo. */
const zipLoad = (zip) => (/^[19]/.test(zip || '') ? 1.8 : 0);

/** Monthly price from the answers so far, with the lines that make it up. */
export function price(a = {}) {
  const lines = [];
  if (a.home) lines.push({ label: `${a.home}`, amount: HOME[a.home] });
  if (a.zip) lines.push({ label: `Area ${a.zip}`, amount: zipLoad(a.zip) });
  if (a.belongings) lines.push({ label: `Belongings ${a.belongings}`, amount: (Number(a.belongings.replace(/\D/g, '')) / 10000) * 2.6 });
  if (a.bike) lines.push({ label: a.bike.startsWith('Yes') ? 'Bicycle cover up to $1,500' : 'No bicycle cover', amount: a.bike.startsWith('Yes') ? 3.1 : 0 });
  if (a.deductible) lines.push({ label: `${a.deductible} deductible`, amount: DEDUCTIBLE[a.deductible] });
  const total = Math.max(0, lines.reduce((s, l) => s + l.amount, 0));
  return { lines, total: Math.round(total * 100) / 100 };
}

/** Bicycle claim decision. Instant only when the facts fit the policy wording; otherwise a person reviews it. */
export function decide(f, policy) {
  const cov = coverage('bike');
  const left = cov.limit - (policy.used.bike || 0);
  const reasons = [];
  if (f.where === 'Unlocked') {
    return { status: 'In review', payout: 0, reasons: ['Bicycle cover needs the bike to have been locked. A claims handler will call you within one working day.'] };
  }
  if (!f.police) {
    return { status: 'Waiting on you', payout: 0, reasons: ['Theft claims need a police report number. Add it and the claim is decided straight away.'] };
  }
  // deductible first, then the limit left this year
  const payout = Math.max(0, Math.min(f.value - cov.deductible, left));
  reasons.push(`Covered under Bicycle rider: stolen while locked ${f.where === 'Locked outside home' ? 'outside your home' : 'in a public place'}.`);
  reasons.push(`Claimed ${money(f.value)}, minus the ${money(cov.deductible)} deductible.`);
  if (f.value - cov.deductible > left) reasons.push(`The rider pays up to ${money(left)} more this year.`);
  return { status: 'Paid', payout, reasons };
}
const money = (v) => `$${Number(v).toLocaleString('en-US')}`;

export const store = createStore({
  key: 'demo:parasol',
  seed,
  actions: {
    'quote:answer': (s, { key, value }) => {
      s.quote.answers[key] = value;
      const next = QUESTIONS.findIndex((q) => !(q.key in s.quote.answers));
      s.quote.stage = next === -1 ? 'done' : QUESTIONS[next].key;
      return { log: false };
    },
    'quote:restart': (s) => { s.quote = { stage: 'start', answers: {} }; return { log: false }; },
    'quote:save': (s, _p, api) => {
      const p = price(s.quote.answers);
      const q = { id: api.nextId('Q'), at: new Date().toISOString(), answers: { ...s.quote.answers }, monthly: p.total };
      s.quotes.unshift(q);
      return { log: `Saved quote ${q.id}: $${p.total.toFixed(2)} a month`, event: 'quote:saved' };
    },
    'policy:explain': () => ({ log: false, event: 'policy:explain' }),
    'claim:step': (s, patch) => { s.claimFlow = { ...(s.claimFlow || {}), ...patch }; return { log: false }; },
    'claim:reset': (s) => { s.claimFlow = null; return { log: false }; },
    'claim:file': (s, _p, api) => {
      const f = s.claimFlow;
      const d = decide(f, s.policy);
      const id = api.nextId('CLM');
      s.claims.unshift({ id, type: 'Bicycle theft', item: f.bike, coverage: 'bike', reported: new Date().toISOString(), stolenOn: f.when, where: f.where, police: f.police,
        status: d.status, claimed: f.value, payout: d.payout, decision: d.reasons.join(' '), handledBy: d.status === 'Paid' ? 'Instant review' : 'Claims team' });
      if (d.status === 'Paid') s.policy.used.bike += d.payout;
      s.claimFlow = { ...f, filed: id };
      s.lastClaim = id;
      return { log: `Claim ${id}: ${d.status}${d.payout ? `, $${d.payout} paid to account ending ${ACCOUNT}` : ''}`, event: d.status === 'Paid' ? 'claim:settled' : 'claim:filed' };
    },
    'claim:open': () => ({ log: false }),
  },
});

export { HOLDER as ME };
