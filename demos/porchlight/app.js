// Porchlight app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { saved } from './views/config.js';

bootApp({
  slug: 'porchlight',
  store,
  views: {
    search: { load: () => import('./views/search.js') },
    listing: { load: () => import('./views/listing.js') },
    saved: { module: 'records-workspace', options: saved },
    estimate: { load: () => import('./views/estimate.js') },
  },
  tourEvents: { 0: 'listing:select', 2: 'viewing:book' },
});
