// Medrow app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { bookings, alerts } from './views/config.js';

bootApp({
  slug: 'medrow',
  store,
  views: {
    search: { load: () => import('./views/search.js') },
    doctor: { load: () => import('./views/doctor.js') },
    bookings: { module: 'records-workspace', options: bookings },
    alerts: { module: 'feed', options: alerts },
  },
  tourEvents: { 0: 'search:derm-in-network', 2: 'booking:create' },
});
