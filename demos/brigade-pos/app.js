// Brigade POS app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { sales } from './views/config.js';

bootApp({
  slug: 'brigade-pos',
  store,
  views: {
    floor: { load: () => import('./views/floor.js') },
    order: { load: () => import('./views/order.js') },
    kitchen: { load: () => import('./views/kitchen.js') },
    sales: { module: 'analytics', options: sales },
  },
  tourEvents: { 0: ['table:seat', 'table:open'], 1: 'course:fire', 2: 'ticket:bump' },
});
