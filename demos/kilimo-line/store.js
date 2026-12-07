// Kilimo Line state and actions: loans applied for from the phone menu, the operator's approve/decline and repayments,
// and the texts each step sends. Every money step is simulated.
import { createStore } from '../../assets/js/core/store.js';
import { seed, CROPS, MARKETS, INPUTS, FEE, LIMIT, SHORT_CODE, PIN } from './seed.js';

export { CROPS, MARKETS, INPUTS, FEE, LIMIT, SHORT_CODE, PIN };
export const cropOf = (id) => CROPS.find((c) => c.id === id);
export const inputOf = (id) => INPUTS.find((i) => i.id === id);
export const kes = (v) => `KES ${Math.round(v).toLocaleString('en-US')}`;
export const change = (p) => Math.round(((p.price - p.last) / p.last) * 100);
/** What the farmer already owes on open loans, which counts against the limit. */
export const owed = (s, name) => s.loans.filter((l) => l.farmer === name && !['Repaid', 'Declined'].includes(l.status)).reduce((a, l) => a + l.amount + l.fee - l.repaid, 0);
export const available = (s) => Math.max(0, s.me.limit - owed(s, s.me.name));
export const quote = (item, qty) => { const amount = inputOf(item).price * qty; return { amount, fee: Math.round(amount * FEE), total: Math.round(amount * (1 + FEE)) }; };

const text = (s, t) => s.texts.unshift({ id: `t${Date.now()}${s.texts.length}`, author: 'Kilimo Line', at: new Date().toISOString(), reactions: 0, comments: [], ...t });

export const store = createStore({
  key: 'demo:kilimo-line',
  seed,
  actions: {
    'ussd:dial': () => ({ log: false, event: 'ussd:dial' }),
    'ussd:price': (s, { crop, market }) => ({ log: false, event: `ussd:price:${crop}:${market.toLowerCase()}` }),
    'price:sms': (s, { id }) => {
      const p = s.prices.find((x) => x.id === id);
      text(s, { tag: 'Prices', to: s.me.name, text: `${cropOf(p.crop).name} ${kes(p.price)}/${cropOf(p.crop).unit} at ${p.market} today, ${change(p) >= 0 ? 'up' : 'down'} ${Math.abs(change(p))}% on last week.` });
      return { log: `Price text sent to ${s.me.name}`, event: 'price:sms' };
    },
    'loan:apply': (s, { item, qty }, api) => {
      const id = api.nextId('KL');
      const q = quote(item, qty);
      const due = new Date(Date.now() + 90 * 864e5).toISOString();
      s.loans.unshift({ id, farmer: s.me.name, phone: s.me.phone, item, qty, amount: q.amount, fee: q.fee, applied: new Date().toISOString(), due, status: 'Pending', repaid: 0, channel: 'USSD' });
      text(s, { tag: 'Loan', to: s.me.name, text: `Kilimo Line: we received your request ${id} for ${qty} x ${inputOf(item).short}, ${kes(q.total)} to repay by ${new Date(due).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}. You will get a text when it is approved.` });
      return { log: `Loan ${id} applied for by ${s.me.name} on *384#: ${qty} x ${inputOf(item).short}, ${kes(q.amount)}`, event: 'loan:apply' };
    },
    'loan:approve': (s, { id }) => {
      const l = s.loans.find((x) => x.id === id);
      l.status = 'Disbursed';
      l.code = String(4000 + (Number(id.slice(3)) * 37) % 6000);
      text(s, { tag: 'Loan', to: l.farmer, text: `Kilimo Line: loan ${id} approved. Collect ${l.qty} x ${inputOf(l.item).short} at Moi’s Bridge Agrovet with code ${l.code}. Repay ${kes(l.amount + l.fee)} by ${new Date(l.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.` });
      return { log: `Loan ${id} approved; voucher sent to ${l.farmer} (simulated)`, event: 'loan:approve' };
    },
    'loan:decline': (s, { id }) => {
      const l = s.loans.find((x) => x.id === id);
      l.status = 'Declined';
      text(s, { tag: 'Loan', to: l.farmer, text: `Kilimo Line: we cannot approve loan ${id} this time. Call 0800 384 384 free to talk to us.` });
      return { log: `Loan ${id} declined`, event: 'loan:decline' };
    },
    'loan:repay': (s, { id, amount }) => {
      const l = s.loans.find((x) => x.id === id);
      l.repaid = Math.min(l.amount + l.fee, l.repaid + amount);
      if (l.repaid >= l.amount + l.fee) l.status = 'Repaid';
      return { log: `${kes(amount)} repaid on ${id} (simulated)`, event: 'loan:repay' };
    },
  },
});
