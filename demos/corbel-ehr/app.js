// Corbel EHR app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { day, billing, intake, practice } from './views/config.js';

bootApp({
  slug: 'corbel-ehr',
  store,
  views: {
    day: { module: 'scheduler', options: day },
    chart: { load: () => import('./views/chart.js') },
    billing: { module: 'ledger', options: billing },
    intake: { module: 'records-workspace', options: intake },
    practice: { module: 'analytics', options: practice },
  },
  tourEvents: { 0: 'chart:open:E-1020', 1: 'chart:sign' },
});
