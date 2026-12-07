// Mavuno Agent app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { aside } from './views/aside.js';
import { store } from './store.js';
import { farmers, repayments } from './views/config.js';

bootApp({
  slug: 'mavuno-agent',
  store,
  aside,
  views: {
    today: { load: () => import('./views/today.js') },
    enrol: { load: () => import('./views/enrol.js') },
    farmers: { module: 'records-workspace', options: farmers },
    repayments: { module: 'ledger', options: repayments },
  },
  tourEvents: { 1: 'enrol:step:1', 2: 'farmer:enrol' },
});
