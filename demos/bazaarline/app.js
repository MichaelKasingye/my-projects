// Bazaarline app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { overview, listings } from './views/config.js';

bootApp({
  slug: 'bazaarline',
  store,
  views: {
    overview: { module: 'analytics', options: overview },
    listings: { module: 'records-workspace', options: listings },
    inventory: { load: () => import('./views/inventory.js') },
    pricing: { load: () => import('./views/pricing.js') },
  },
  tourEvents: { 1: 'buybox:won', 3: 'restock:plan' },
});
