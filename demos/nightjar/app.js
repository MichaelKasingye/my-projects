// Nightjar app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { aside } from './views/aside.js';
import { store } from './store.js';
import { stories } from './views/config.js';

bootApp({
  slug: 'nightjar',
  store,
  aside,
  views: {
    tonight: { load: () => import('./views/tonight.js') },
    stories: { module: 'catalogue', options: stories },
    mixer: { load: () => import('./views/mixer.js') },
    checkins: { load: () => import('./views/checkins.js') },
  },
  tourEvents: { 0: 'checkin:log', 1: 'mix:layer:rain', 2: 'play:story' },
});
