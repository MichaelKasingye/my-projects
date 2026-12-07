// Snaglist app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { plan, snags } from './views/config.js';

bootApp({
  slug: 'snaglist',
  store,
  views: {
    plan: { module: 'inspection', options: plan },
    snags: { module: 'records-workspace', options: snags },
    trades: { load: () => import('./views/trades.js') },
    report: { load: () => import('./views/report.js') },
  },
  tourEvents: { 0: 'create:snags', 1: 'snag:assign' },
});
