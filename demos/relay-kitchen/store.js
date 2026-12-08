// Relay Kitchen state and actions. Channel prices carry each channel's markup. Snoozing an item marks it pending on
// every connected channel; a small scheduler here (outside any view, so it finishes if you change view) completes each
// channel's sync after its latency. A channel that needs reconnecting fails the sync until it is reconnected.
import { createStore } from '../../assets/js/core/store.js';
import { seed, KITCHEN, CHANNELS, MENU } from './seed.js';

export { KITCHEN, CHANNELS, MENU };
export const STAGES = ['New', 'Accepted', 'Preparing', 'Ready', 'Picked up'];
const LATENCY = { A: 700, B: 1100, C: 900, W: 300 };
export const channelOf = (s, id) => s.channels.find((c) => c.id === id);
export const itemOf = (s, id) => s.menu.find((m) => m.id === id);
export const priceOn = (s, item, ch) => Math.round(itemOf(s, item).price * (1 + channelOf(s, ch).markup / 100) * 100) / 100;
export const orderTotal = (s, o) => Math.round(o.items.reduce((a, l) => a + l.qty * priceOn(s, l.item, o.channel), 0) * 100) / 100;
export const feeOf = (s, o) => Math.round(orderTotal(s, o) * channelOf(s, o.channel).commission) / 100;
export const money = (v) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const outOfSync = (s) => s.menu.flatMap((m) => CHANNELS.filter((c) => m.sync[c] === 'failed').map((c) => ({ m, c })));

export const store = createStore({
  key: 'demo:relay-kitchen',
  seed,
  actions: {
    'order:move': (s, { id, to }) => { const o = s.orders.find((x) => x.id === id); const from = o.stage; o.stage = to; if (to === 'Accepted') o.acceptedAt = new Date().toISOString(); return { log: `${id}: ${from} → ${to}`, event: to === 'Accepted' ? 'order:accept' : `order:${to.toLowerCase().replace(' ', '-')}` }; },
    'order:accept-without': (s, { id, items }) => {
      const o = s.orders.find((x) => x.id === id);
      o.removed = o.items.filter((l) => items.includes(l.item)); o.items = o.items.filter((l) => !items.includes(l.item));
      o.stage = 'Accepted'; o.acceptedAt = new Date().toISOString();
      return { log: `${id}: accepted without ${o.removed.map((l) => itemOf(s, l.item).name).join(', ')} (refunded on ${channelOf(s, o.channel).name}, simulated)`, event: 'order:accept' };
    },
    'order:reject': (s, { id, reason }) => { const o = s.orders.find((x) => x.id === id); o.stage = 'Rejected'; o.reason = reason; return { log: `${id}: rejected, ${reason.toLowerCase()}`, event: 'order:reject' }; },
    'menu:snooze': (s, { id, until }) => {
      const m = itemOf(s, id); m.snoozed = { until, at: new Date().toISOString() };
      CHANNELS.forEach((c) => { m.sync[c] = channelOf(s, c).status === 'Connected' ? 'pending' : 'failed'; });
      return { log: `${m.name} snoozed (${until.toLowerCase()}); pushing to ${CHANNELS.length} channels`, event: 'menu:snooze' };
    },
    'menu:unsnooze': (s, { id }) => {
      const m = itemOf(s, id); m.snoozed = null;
      CHANNELS.forEach((c) => { m.sync[c] = channelOf(s, c).status === 'Connected' ? 'pending' : 'failed'; });
      return { log: `${m.name} back on; pushing to ${CHANNELS.length} channels`, event: 'menu:unsnooze' };
    },
    'sync:done': (s, { id, channel }) => {
      const m = itemOf(s, id); if (m.sync[channel] !== 'pending') return { log: false };
      m.sync[channel] = 'synced'; channelOf(s, channel).lastSync = new Date().toISOString();
      return { log: false, event: 'sync:done' };
    },
    'channel:open': () => ({ log: false, event: 'channel:open' }),
    'channel:reconnect': (s, { id }) => {
      const c = channelOf(s, id); c.status = 'Connected';
      const retry = s.menu.filter((m) => m.sync[id] === 'failed'); retry.forEach((m) => { m.sync[id] = 'pending'; });
      return { log: `${c.name} reconnected (simulated); retrying ${retry.length} item${retry.length === 1 ? '' : 's'}`, event: 'channel:reconnect' };
    },
    'channel:pause': (s, { id }) => { const c = channelOf(s, id); c.paused = !c.paused; return { log: `${c.name} ${c.paused ? 'paused: no new orders' : 'taking orders again'}`, event: 'channel:pause' }; },
    'channel:markup': (s, { id, markup }) => { const c = channelOf(s, id); c.markup = markup; return { log: `${c.name} markup set to ${markup}%`, event: 'channel:markup' }; },
  },
});

/** Complete pending syncs after each channel's latency. Runs on every state change, so a reload resumes them. */
const scheduled = new Set();
function schedule() {
  store.state.menu.forEach((m) => CHANNELS.forEach((c) => {
    const key = `${m.id}:${c}`;
    if (m.sync[c] !== 'pending' || scheduled.has(key)) return;
    scheduled.add(key);
    setTimeout(() => { scheduled.delete(key); store.dispatch('sync:done', { id: m.id, channel: c }); }, LATENCY[c]);
  }));
}
store.subscribe(schedule);
schedule();
