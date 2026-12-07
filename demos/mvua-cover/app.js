// Mvua Cover app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { rainfall, payouts, farmers } from './views/config.js';

bootApp({
  slug: 'mvua-cover',
  store,
  views: {
    areas: { load: () => import('./views/areas.js') },
    rainfall: { module: 'telemetry', options: rainfall },
    payouts: { module: 'ledger', options: payouts },
    farmers: { module: 'records-workspace', options: farmers },
  },
  tourEvents: { 1: 'area:triggered', 2: 'run:approve' },
});
