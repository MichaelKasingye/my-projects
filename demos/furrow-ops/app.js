// Furrow Ops app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store, startJobClock } from './store.js';
import { map, log } from './views/config.js';

startJobClock();

bootApp({
  slug: 'furrow-ops',
  store,
  views: {
    map: { module: 'map-ops', options: map },
    machines: { load: () => import('./views/machines.js') },
    log: { module: 'records-workspace', options: log },
    plans: { load: () => import('./views/plans.js') },
  },
  tourEvents: { 0: 'machine:select:moving', 2: 'job:send', 3: 'job:complete' },
});
