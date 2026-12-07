// Gablework app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { html } from '../../assets/js/core/utils.js';
import { store } from './store.js';
import { jobs, selections, changes } from './views/config.js';

bootApp({
  slug: 'gablework',
  store,
  views: {
    jobs: { module: 'records-workspace', options: jobs },
    schedule: { load: () => import('./views/schedule.js') },
    selections: { module: 'catalogue', options: selections, note: () => html`Finishes for the Okafor residence. Prices are compared with the allowance in the contract; a difference becomes a change order for the client to sign.` },
    changes: { module: 'records-workspace', options: changes },
  },
  tourEvents: { 0: 'job:open', 1: 'selection:choose', 2: 'co:approve' },
});
