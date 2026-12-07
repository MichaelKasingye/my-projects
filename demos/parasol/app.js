// Parasol app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { claims } from './views/config.js';

bootApp({
  slug: 'parasol',
  store,
  views: {
    quote: { load: () => import('./views/quote.js') },
    policy: { load: () => import('./views/policy.js') },
    claim: { load: () => import('./views/claim.js') },
    claims: { module: 'records-workspace', options: claims },
  },
  tourEvents: { 0: 'quote:saved', 1: 'policy:explain', 2: 'claim:settled', 3: 'claim:open' },
});
