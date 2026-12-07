// Panelwise app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { queue, performance } from './views/config.js';

bootApp({
  slug: 'panelwise',
  store,
  views: {
    queue: { module: 'records-workspace', options: queue },
    assess: { load: () => import('./views/assess.js') },
    estimate: { load: () => import('./views/estimate.js') },
    performance: { module: 'analytics', options: performance },
  },
  tourEvents: { 0: 'claim:open:MC-2087', 1: 'assess:run', 2: 'estimate:action', 3: 'estimate:approve' },
});
