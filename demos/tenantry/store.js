// Tenantry state and actions: recording payments and reminders on the rent roll, and maintenance requests assigned to a
// vendor, worked and closed with a resolution and cost. Unit badges combine rent and repairs.
import { createStore } from '../../assets/js/core/store.js';
import { seed, BUILDINGS, VENDORS } from './seed.js';

export { BUILDINGS, VENDORS };
export const STAGES = ['New', 'Assigned', 'In progress', 'Closed'];
export const usd = (v) => `${v < 0 ? '−' : ''}$${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
export const bName = (id) => BUILDINGS.find((b) => b.id === id).name;
export const unitLabel = (u) => `${bName(u.building)} ${u.unit}`;
export const unitOf = (s, id) => s.units.find((u) => u.id === id);
export const openOrders = (s, unitId) => s.orders.filter((o) => o.stage !== 'Closed' && (!unitId || o.unitId === unitId));
export const balanceOf = (s, unitId) => { const r = s.rent.find((x) => x.id === unitId); return r ? r.rent - r.paid : 0; };
/** Rent is due on the 1st; it is late after the 5th. */
export const daysLate = () => Math.max(0, new Date().getDate() - 5);

/** Badge: red for an urgent open repair, amber for a balance or any other open repair, green when clear, grey when vacant. */
export function badge(s, u) {
  if (!u.tenant) return 'vacant';
  const open = openOrders(s, u.id);
  if (open.some((o) => o.priority === 'Urgent')) return 'red';
  if (open.length || balanceOf(s, u.id) > 0) return 'amber';
  return 'green';
}
export const BADGE_TEXT = { red: 'Urgent repair', amber: 'Needs attention', green: 'All clear', vacant: 'Vacant' };

export const store = createStore({
  key: 'demo:tenantry',
  seed,
  actions: {
    'rent:pay': (s, { id }) => {
      const r = s.rent.find((x) => x.id === id);
      const amt = r.rent - r.paid;
      Object.assign(r, { paid: r.rent, status: 'Paid', paidAt: new Date().toISOString() });
      return { log: `Payment of ${usd(amt)} recorded for ${bName(r.building)} ${r.unit}`, event: 'rent:pay' };
    },
    'rent:remind': (s, { ids }) => {
      ids.forEach((id) => { s.rent.find((x) => x.id === id).reminded = new Date().toISOString(); });
      return { log: `Rent reminder sent to ${ids.length} ${ids.length === 1 ? 'tenant' : 'tenants'}`, event: 'rent:remind' };
    },
    'wo:move': (s, { id, to, vendor, resolution, cost }) => {
      const o = s.orders.find((x) => x.id === id);
      const from = o.stage;
      o.stage = to;
      if (vendor) o.vendor = vendor;
      if (to === 'Closed') Object.assign(o, { closedAt: new Date().toISOString(), resolution, cost });
      const u = unitOf(s, o.unitId);
      const what = to === 'Assigned' && vendor ? `assigned to ${vendor}` : to === 'Closed' ? `closed: ${resolution} (${usd(cost)})` : `moved from ${from} to ${to}`;
      return { log: `${id} ${unitLabel(u)} ${what}`, event: to === 'Assigned' ? 'wo:assign' : to === 'Closed' ? 'wo:close' : 'wo:move' };
    },
    'wo:create': (s, { unitId, title, priority, trade, note }, api) => {
      const id = api.nextId('WO');
      s.orders.unshift({ id, unitId, title, priority, trade, note, stage: 'New', vendor: '', reported: new Date().toISOString() });
      return { log: `${id} logged for ${unitLabel(unitOf(s, unitId))}: ${title}`, event: 'wo:create' };
    },
  },
});
