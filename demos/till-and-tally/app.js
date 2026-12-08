// Till & Tally app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { stock, transfers, sales } from './views/config.js';

bootApp({
  slug: 'till-and-tally',
  store,
  views: {
    register: { load: () => import('./views/register.js') },
    stock: { module: 'records-workspace', options: stock },
    transfers: { module: 'pipeline', options: transfers },
    sales: { module: 'analytics', options: sales },
  },
  tourEvents: { 0: 'basket:remote', 2: 'sale:transfer' },
});
