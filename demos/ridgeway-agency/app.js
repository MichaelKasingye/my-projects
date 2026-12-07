// Ridgeway Agency app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { dashboard, clients, renewals } from './views/config.js';

bootApp({
  slug: 'ridgeway-agency',
  store,
  views: {
    dashboard: { module: 'analytics', options: dashboard },
    clients: { module: 'records-workspace', options: clients },
    renewals: { module: 'pipeline', options: renewals },
    commissions: { load: () => import('./views/commissions.js') },
  },
  tourEvents: { 1: 'renewal:bound', 3: 'client:open' },
});
