// Sorrel app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { history } from './views/config.js';

bootApp({
  slug: 'sorrel',
  store,
  views: {
    assess: { load: () => import('./views/assess.js') },
    result: { load: () => import('./views/result.js') },
    history: { module: 'records-workspace', options: history },
    profile: { load: () => import('./views/profile.js') },
  },
  tourEvents: { 0: 'assess:start:headache', 1: 'assess:finish' },
});
