// Trestle app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { home, rfis, submittals, logs } from './views/config.js';

bootApp({
  slug: 'trestle',
  store,
  views: {
    home: { module: 'analytics', options: home },
    rfis: { module: 'records-workspace', options: rfis },
    submittals: { module: 'pipeline', options: submittals },
    logs: { module: 'records-workspace', options: logs },
    budget: { load: () => import('./views/budget.js') },
  },
  tourEvents: { 0: 'rfi:open:overdue', 1: 'rfi:answer:cost', 3: 'submittal:approve' },
});
