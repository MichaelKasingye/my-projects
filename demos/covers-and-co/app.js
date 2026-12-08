// Covers & Co app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { book, guests, insights } from './views/config.js';

bootApp({
  slug: 'covers-and-co',
  store,
  views: {
    book: { module: 'records-workspace', options: book },
    floor: { load: () => import('./views/floor.js') },
    guests: { module: 'records-workspace', options: guests },
    insights: { module: 'analytics', options: insights },
  },
  tourEvents: { 0: 'res:open', 1: 'guest:open', 2: 'res:seat' },
});
