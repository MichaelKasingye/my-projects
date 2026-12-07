// Corvid Risk app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { alerts, cases, impact } from './views/config.js';

bootApp({
  slug: 'corvid-risk',
  store,
  views: {
    alerts: { module: 'records-workspace', options: alerts },
    graph: { load: () => import('./views/graph.js') },
    cases: { module: 'pipeline', options: cases },
    impact: { module: 'analytics', options: impact },
  },
  tourEvents: { 0: 'alert:open', 1: 'graph:focus:phone', 2: 'case:create', 3: 'case:move:Investigating' },
});
