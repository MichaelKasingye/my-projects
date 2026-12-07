// Ondra Visit app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { visits } from './views/config.js';

bootApp({
  slug: 'ondra-visit',
  store,
  views: {
    book: { load: () => import('./views/book.js') },
    waiting: { load: () => import('./views/waiting.js') },
    consult: { load: () => import('./views/consult.js') },
    visits: { module: 'records-workspace', options: visits },
  },
  tourEvents: { 0: 'visit:book', 1: 'queue:ready', 2: 'consult:end' },
});
