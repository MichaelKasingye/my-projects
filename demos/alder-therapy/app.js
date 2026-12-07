// Alder Therapy app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { therapists, messages, sessions } from './views/config.js';

bootApp({
  slug: 'alder-therapy',
  store,
  views: {
    match: { load: () => import('./views/match.js') },
    therapists: { module: 'records-workspace', options: therapists },
    messages: { module: 'inbox', options: messages },
    sessions: { module: 'scheduler', options: sessions },
  },
  tourEvents: { 0: 'match:complete', 1: 'match:choose', 2: 'session:book', 3: 'inbox:reply' },
});
