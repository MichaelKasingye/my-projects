// Replyroom state and helpers: macros filled from the ticket's customer and order (an unknown value stays as its
// {placeholder} so the reply can't go out half-written), refunds within the persona's limit, and the response-time
// figures Statistics shows.
import { createStore } from '../../assets/js/core/store.js';
import { seed, SHOP, AGENTS } from './seed.js';

export { SHOP, AGENTS };
export const INTENTS = ['Shipping', 'Exchange', 'Return', 'Promo', 'Product'];
export const PLACEHOLDERS = ['first_name', 'order_id', 'carrier', 'tracking_number', 'eta', 'agent'];
export const isLead = (ctx) => ctx.persona === 'Team lead';
export const refundLimit = (ctx) => (isLead(ctx) ? 500 : 50);
export const usd = (v) => `$${Number(v).toFixed(2)}`;
export const customerOf = (s, id) => s.customers.find((c) => c.id === id);
export const orderOf = (s, id) => s.orders.find((o) => o.id === id);
const shortDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** Fill a macro body for a ticket. Values that don't exist for this order are left as {placeholder}. */
export function fillMacro(body, t, s, me) {
  const c = customerOf(s, t.customer); const o = orderOf(s, t.order);
  const v = {
    first_name: c?.name.split(' ')[0], order_id: o?.id, carrier: o?.carrier || null, tracking_number: o?.tracking || null, eta: o?.eta ? shortDate(o.eta) : null, agent: `${me.split(' ')[0]}, ${SHOP}`,
  };
  return body.replace(/\{([a-z_]+)\}/g, (m, k) => (v[k] ? v[k] : m));
}
export const unfilled = (text) => [...new Set((text.match(/\{[a-z_]+\}/g) || []))];

export const minsBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 60000);
export const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')} min` : ''}` : `${m} min`);
export const waiting = (s) => s.tickets.filter((t) => t.status !== 'Solved' && !t.firstResponseAt);
export const firstResponses = (s) => s.tickets.filter((t) => t.firstResponseAt).map((t) => minsBetween(t.createdAt, t.firstResponseAt));
export const median = (xs) => { if (!xs.length) return 0; const a = [...xs].sort((x, y) => x - y); const m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2); };

export const store = createStore({
  key: 'demo:replyroom',
  seed,
  actions: {
    'inbox:read': () => ({ log: false, event: 'inbox:read' }),
    'inbox:macro': (s, { macro }) => { s.pendingMacro = macro; return { log: false, event: 'inbox:macro' }; },
    'inbox:reply': (s, { id, log }) => {
      const t = s.tickets.find((x) => x.id === id);
      const me = t.messages[t.messages.length - 1].from;
      if (!t.assignee) t.assignee = me;
      if (s.pendingMacro) { t.macro = s.pendingMacro; const m = s.macros.find((x) => x.name === s.pendingMacro); if (m) m.uses += 1; }
      s.pendingMacro = '';
      return { log: `${t.id}: ${log}${t.macro ? ` (macro: ${t.macro})` : ''}`, event: t.macro ? 'inbox:macro-reply' : 'inbox:reply' };
    },
    'inbox:closed': (s, { id }) => { const t = s.tickets.find((x) => x.id === id); t.status = 'Solved'; return { log: false, event: 'inbox:closed' }; },
    'order:refund': (s, { id, amount, reason, ticket }) => {
      const o = orderOf(s, id); o.refunded = Math.round((o.refunded + amount) * 100) / 100;
      const t = s.tickets.find((x) => x.id === ticket);
      if (t) t.messages.push({ from: 'Note', text: `Refund of ${usd(amount)} on ${id} (${reason.toLowerCase()}). Simulated, no money moved.`, at: new Date().toISOString(), me: true });
      return { log: `${id}: refund ${usd(amount)}, ${reason.toLowerCase()}`, event: 'order:refund' };
    },
    'macro:create': (s, rec, api) => { const id = api.nextId('M'); s.macros.push({ id, ...rec, uses: 0 }); return { log: `${id}: macro ${rec.name} added`, event: 'macro:create' }; },
    'macro:update': (s, { id, body }) => { const m = s.macros.find((x) => x.id === id); m.body = body; return { log: `${id}: macro ${m.name} edited`, event: 'macro:update' }; },
    'sla:set': (s, { mins }) => { s.sla = mins; return { log: `First-response target set to ${dur(mins)}`, event: 'sla:set' }; },
  },
});
