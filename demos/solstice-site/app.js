// Solstice Site app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { options, report } from './views/config.js';

bootApp({
  slug: 'solstice-site',
  store,
  views: {
    massing: { load: () => import('./views/massing.js') },
    sun: { load: () => import('./views/sun.js') },
    options: { module: 'records-workspace', options },
    report: { module: 'analytics', options: report },
  },
  tourEvents: { 0: 'massing:edit', 1: 'sun:run', 2: 'option:save' },
});
