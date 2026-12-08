// Relay Kitchen app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { orders, channels, report } from './views/config.js';

bootApp({
  slug: 'relay-kitchen',
  store,
  views: {
    orders: { module: 'pipeline', options: orders },
    menu: { load: () => import('./views/menu.js') },
    channels: { module: 'records-workspace', options: channels },
    report: { module: 'analytics', options: report },
  },
  tourEvents: { 0: 'order:accept', 1: 'menu:snooze', 2: 'channel:open' },
});
