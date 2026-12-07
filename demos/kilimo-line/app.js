// Kilimo Line app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { aside } from './views/aside.js';
import { store } from './store.js';
import { prices, loans, advice } from './views/config.js';

bootApp({
  slug: 'kilimo-line',
  store,
  aside,
  views: {
    menu: { load: () => import('./views/menu.js') },
    prices: { module: 'records-workspace', options: prices },
    loans: { module: 'ledger', options: loans },
    advice: { module: 'feed', options: advice },
  },
  tourEvents: { 0: 'ussd:dial', 1: 'ussd:price:maize:eldoret', 2: 'loan:apply' },
});
