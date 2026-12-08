// Dinewell app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { bookings, favourites } from './views/config.js';

bootApp({
  slug: 'dinewell',
  store,
  views: {
    search: { load: () => import('./views/search.js') },
    restaurant: { load: () => import('./views/restaurant.js') },
    bookings: { module: 'records-workspace', options: bookings },
    favourites: { module: 'catalogue', options: favourites },
  },
  tourEvents: { 0: 'search:run', 1: 'restaurant:open', 2: 'booking:create' },
});
