// Counterpart app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { home, products, orders } from './views/config.js';

bootApp({
  slug: 'counterpart',
  store,
  views: {
    home: { module: 'analytics', options: home },
    products: { module: 'records-workspace', options: products },
    orders: { module: 'records-workspace', options: orders },
    storefront: { load: () => import('./views/storefront.js') },
  },
  tourEvents: { 0: 'product:price', 2: 'order:fulfil' },
});
