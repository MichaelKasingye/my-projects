// Plumbline app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { captures, delays, trades } from './views/config.js';

bootApp({
  slug: 'plumbline',
  store,
  views: {
    floors: { load: () => import('./views/floors.js') },
    captures: { module: 'records-workspace', options: captures },
    delays: { module: 'pipeline', options: delays },
    trades: { module: 'analytics', options: trades },
  },
  tourEvents: { 0: 'capture:process', 2: 'delay:recovery' },
});
