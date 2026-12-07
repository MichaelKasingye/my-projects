// Corvid Risk state and actions: graph neighbourhoods, cases built from a ring of alerts, and outcomes that flow back to alerts.
import { createStore } from '../../assets/js/core/store.js';
import { seed, ENTITIES, KINDS } from './seed.js';

export { ENTITIES, KINDS };
export const STAGES = ['Open', 'Investigating', 'Referred', 'Closed – confirmed', 'Closed – cleared'];
export const entity = (id) => ENTITIES.find((e) => e.id === id);
export const alertOf = (s, id) => s.alerts.find((x) => x.id === id);
/** Alerts linked to an entity. */
export const claimsFor = (s, entityId) => s.alerts.filter((x) => x.links.includes(entityId));
/** Entities shared by at least two alerts, strongest first. */
export const sharedEntities = (s) => ENTITIES.map((e) => ({ ...e, n: claimsFor(s, e.id).length })).filter((e) => e.n > 1).sort((x, y) => y.n - x.n);

export const store = createStore({
  key: 'demo:corvid-risk',
  seed,
  actions: {
    'alert:open': () => ({ log: false }),
    'graph:focus': (_s, { id }) => ({ log: false, event: id.startsWith('ph') ? 'graph:focus:phone' : 'graph:focus' }),
    'alert:clear': (s, { id }) => {
      const x = alertOf(s, id);
      x.status = 'Cleared';
      return { log: `Cleared ${id} as a false positive; feedback sent to the model (simulated)` };
    },
    'case:create': (s, { ids, title, focus }, api) => {
      const id = api.nextId('CS');
      const exposure = ids.reduce((t, i) => t + alertOf(s, i).amount, 0);
      s.cases.unshift({ id, title, stage: 'Open', alerts: ids, exposure, opened: new Date().toISOString(), focus, notes: [`Opened from the link graph: ${ids.length} claims sharing ${entity(focus).label}.`] });
      ids.forEach((i) => { const x = alertOf(s, i); x.status = 'In case'; x.caseId = id; });
      s.lastCase = id;
      return { log: `Opened ${id} "${title}" with ${ids.length} claims, $${exposure.toLocaleString('en-US')} exposure`, event: 'case:create' };
    },
    'case:move': (s, { id, to }) => {
      const c = s.cases.find((x) => x.id === id);
      const from = c.stage;
      c.stage = to;
      const outcome = to === 'Closed – confirmed' ? 'Confirmed fraud' : to === 'Closed – cleared' ? 'Cleared' : 'In case';
      c.alerts.forEach((i) => { alertOf(s, i).status = outcome; });
      return { log: `${id}: ${from} → ${to}`, event: `case:move:${to}` };
    },
  },
});
