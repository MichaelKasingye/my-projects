// Quadrant CRE app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { comps, availability } from './views/config.js';

bootApp({
  slug: 'quadrant-cre',
  store,
  views: {
    comps: { module: 'records-workspace', options: comps },
    market: { load: () => import('./views/market.js') },
    availability: { module: 'records-workspace', options: availability },
    sets: { load: () => import('./views/sets.js') },
  },
  tourEvents: { 1: 'set:three' },
});
