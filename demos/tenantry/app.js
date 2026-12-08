// Tenantry app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { portfolio, rent, maintenance } from './views/config.js';

bootApp({
  slug: 'tenantry',
  store,
  views: {
    portfolio: { module: 'analytics', options: portfolio },
    units: { load: () => import('./views/units.js') },
    rent: { module: 'ledger', options: rent },
    maintenance: { module: 'pipeline', options: maintenance },
  },
  tourEvents: { 1: 'wo:assign', 2: 'wo:close' },
});
