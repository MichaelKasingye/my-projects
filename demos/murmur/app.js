// Murmur app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { aside } from './views/aside.js';
import { store } from './store.js';
import { chat, saved } from './views/config.js';

bootApp({
  slug: 'murmur',
  store,
  aside,
  views: {
    chat: { module: 'assistant', options: chat },
    exercises: { load: () => import('./views/exercises.js') },
    journal: { load: () => import('./views/journal.js') },
    saved: { module: 'records-workspace', options: saved },
  },
  tourEvents: { 0: 'chat:message', 1: 'exercise:complete:478', 2: 'mood:log' },
});
