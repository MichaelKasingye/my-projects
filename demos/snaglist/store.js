// Snaglist state and actions: assigning a snag to a trade, the Open -> Fixed -> Verified cycle (a rejected fix goes back
// to Open with a reason), and sending a trade its open list.
import { createStore } from '../../assets/js/core/store.js';
import { seed, PROJECT, LEVELS, TRADES, MY_TRADE, ROOMS, locate, levelNo } from './seed.js';

export { PROJECT, LEVELS, TRADES, MY_TRADE, ROOMS, locate, levelNo };
export const STATUSES = ['Open', 'Fixed', 'Verified'];
export const TONES = { Open: 'danger', Fixed: 'warn', Verified: 'ok' };
export const isSub = (ctx) => ctx.persona === 'Subcontractor';
export const visible = (s, ctx) => s.snags.filter((x) => !isSub(ctx) || x.trade === MY_TRADE);
export const tradeOf = (name) => TRADES.find((t) => t.name === name);
export const ageDays = (x) => Math.max(0, Math.floor((Date.now() - new Date(x.at)) / 864e5));
export const daysToHandover = () => Math.max(0, Math.ceil((new Date(PROJECT.handover) - Date.now()) / 864e5));
const find = (s, id) => s.snags.find((x) => x.id === id);

export const store = createStore({
  key: 'demo:snaglist',
  seed,
  actions: {
    'snag:assign': (s, { id, trade }) => {
      const x = find(s, id);
      const was = x.trade;
      x.trade = trade;
      return { log: `${id} ${was ? `moved from ${was} to` : 'assigned to'} ${trade} (${tradeOf(trade).company})`, event: 'snag:assign' };
    },
    'snag:status': (s, { id, status, reason }) => {
      const x = find(s, id);
      const from = x.status;
      x.status = status;
      if (status === 'Fixed') x.fixedAt = new Date().toISOString();
      if (status === 'Verified') x.verifiedAt = new Date().toISOString();
      if (status === 'Open') { x.fixedAt = ''; x.verifiedAt = ''; x.rejected = reason || ''; }
      const what = status === 'Open' && from !== 'Open' ? `fix rejected${reason ? `: ${reason}` : ''}` : `marked ${status.toLowerCase()}`;
      return { log: `${id} ${what}`, event: status === 'Open' ? 'snag:reopen' : `snag:${status.toLowerCase()}` };
    },
    'trade:send': (s, { trade, count }) => {
      s.sent[trade] = new Date().toISOString();
      return { log: `Open list sent to ${tradeOf(trade).company}: ${count} ${count === 1 ? 'snag' : 'snags'}`, event: 'trade:send' };
    },
  },
});
