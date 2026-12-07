// Bulwark Core app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { accounts, billing, claims, desk } from './views/config.js';

bootApp({
  slug: 'bulwark-core',
  store,
  views: {
    accounts: { module: 'records-workspace', options: accounts },
    policy: { load: () => import('./views/policy.js') },
    billing: { module: 'ledger', options: billing },
    claims: { module: 'records-workspace', options: claims },
    desk: { module: 'analytics', options: desk },
  },
  tourEvents: { 0: 'account:open', 1: 'policy:endorse', 3: 'claim:check' },
});
