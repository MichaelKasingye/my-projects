// Stillroom app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { library } from './views/config.js';

bootApp({
  slug: 'stillroom',
  store,
  views: {
    today: { load: () => import('./views/today.js') },
    library: { module: 'catalogue', options: library },
    courses: { load: () => import('./views/courses.js') },
    player: { load: () => import('./views/player.js') },
  },
  tourEvents: { 1: 'course:open:stress', 2: 'session:complete' },
});
