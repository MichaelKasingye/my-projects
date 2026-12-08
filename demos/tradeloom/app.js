// Tradeloom app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { discover, orders } from './views/config.js';

bootApp({
  slug: 'tradeloom',
  store,
  views: {
    discover: { module: 'catalogue', options: discover },
    brand: { load: () => import('./views/brand.js') },
    orders: { module: 'records-workspace', options: orders },
    reorder: { load: () => import('./views/reorder.js') },
  },
  tourEvents: { 2: 'order:place' },
});
