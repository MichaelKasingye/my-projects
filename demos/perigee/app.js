// Perigee app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { tracks, schedule, satellites } from './views/config.js';

bootApp({
  slug: 'perigee',
  store,
  views: {
    tracks: { module: 'orbit-view', options: tracks },
    passes: { load: () => import('./views/passes.js') },
    sky: { load: () => import('./views/sky.js') },
    schedule: { module: 'records-workspace', options: schedule },
    satellites: { module: 'records-workspace', options: satellites },
  },
  tourEvents: { 0: 'select:AUR2', 1: 'pass:focus:AUR2', 3: 'pass:schedule' },
});
