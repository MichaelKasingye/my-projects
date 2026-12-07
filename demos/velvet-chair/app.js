// Velvet Chair app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { discover, calendar, appointments } from './views/config.js';

bootApp({
  slug: 'velvet-chair',
  store,
  views: {
    discover: { module: 'catalogue', options: discover },
    book: { load: () => import('./views/book.js') },
    calendar: { module: 'scheduler', options: calendar },
    checkout: { load: () => import('./views/checkout.js') },
    appointments: { module: 'records-workspace', options: appointments },
  },
  tourEvents: { 0: 'salon:open:atelier-nouveau', 1: 'booking:create', 3: 'checkout:paid' },
});
