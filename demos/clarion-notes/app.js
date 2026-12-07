// Clarion Notes app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { encounters, insights } from './views/config.js';

bootApp({
  slug: 'clarion-notes',
  store,
  views: {
    encounters: { module: 'records-workspace', options: encounters },
    scribe: { load: () => import('./views/scribe.js') },
    review: { load: () => import('./views/review.js') },
    insights: { module: 'analytics', options: insights },
  },
  tourEvents: { 0: 'encounter:open:E-1030', 1: 'note:generate', 2: 'note:sign' },
});
