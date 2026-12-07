// Halden Care app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { results, messages, appointments, HEALTH_NOTE } from './views/config.js';

bootApp({
  slug: 'halden-care',
  store,
  views: {
    overview: { load: () => import('./views/overview.js') },
    results: { module: 'records-workspace', options: results, note: HEALTH_NOTE },
    medications: { load: () => import('./views/medications.js') },
    messages: { module: 'inbox', options: messages, note: HEALTH_NOTE },
    appointments: { module: 'scheduler', options: appointments },
  },
  tourEvents: { 0: 'result:open', 1: 'refill:request', 2: 'overview:refill-seen', 3: 'create:appointments' },
});
