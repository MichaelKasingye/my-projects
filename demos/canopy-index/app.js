// Canopy Index app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { scouting, forecast } from './views/config.js';

bootApp({
  slug: 'canopy-index',
  store,
  views: {
    plots: { load: () => import('./views/plots.js') },
    trend: { load: () => import('./views/trend.js') },
    scouting: { module: 'records-workspace', options: scouting },
    forecast: { module: 'analytics', options: forecast },
  },
  tourEvents: { 0: 'plot:open:stressed', 2: 'forecast:update' },
});
