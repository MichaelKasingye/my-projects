// Roomscape app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { tags, spaces } from './views/config.js';

bootApp({
  slug: 'roomscape',
  store,
  views: {
    tour: { load: () => import('./views/tour.js') },
    measure: { load: () => import('./views/measure.js') },
    tags: { module: 'records-workspace', options: tags },
    spaces: { module: 'catalogue', options: spaces },
  },
  tourEvents: { 0: 'tour:kitchen', 1: 'tag:add', 2: 'measure:save' },
});
