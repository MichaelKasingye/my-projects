// Replyroom app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { macros, customers } from './views/config.js';

bootApp({
  slug: 'replyroom',
  store,
  views: {
    inbox: { load: () => import('./views/inbox.js') },
    macros: { module: 'records-workspace', options: macros },
    customers: { module: 'records-workspace', options: customers },
    stats: { load: () => import('./views/stats.js') },
  },
  tourEvents: { 0: 'inbox:read', 1: 'inbox:macro-reply', 2: 'inbox:closed' },
});
