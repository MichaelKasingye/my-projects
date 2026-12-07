// Rounds app entry.
import { bootApp } from '../../assets/js/core/app.js';
import { store } from './store.js';
import { feed, directory, messages } from './views/config.js';

// The specialist "reads" a new referral a few seconds after it is sent (scripted).
store.onEvent((event) => {
  if (event !== 'referral:send') return;
  const id = store.state.lastReferral;
  setTimeout(() => store.dispatch('referral:accept', { id }), 3000);
});

bootApp({
  slug: 'rounds',
  store,
  views: {
    feed: { module: 'feed', options: feed },
    directory: { module: 'records-workspace', options: directory },
    messages: { module: 'inbox', options: messages },
    referral: { load: () => import('./views/referral.js') },
  },
  tourEvents: { 0: 'feed:react', 2: 'referral:send', 3: ['referral:accept', 'inbox:read'] },
});
