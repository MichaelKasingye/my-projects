// Murmuration app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { segments, campaigns, analytics } from './views/config.js';

bootApp({
  slug: 'murmuration',
  store,
  views: {
    flows: { load: () => import('./views/flows.js') },
    segments: { module: 'records-workspace', options: segments },
    campaigns: { module: 'records-workspace', options: campaigns },
    analytics: { module: 'analytics', options: analytics },
  },
  tourEvents: { 0: 'flow:open', 1: 'flow:sms' },
});
