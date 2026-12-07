// Module gallery: open a real product view live, inside the entry. Starts that product's demo session first.
import { startSession } from '../assets/js/core/demo-auth.js';

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-live]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const box = a.closest('section').querySelector('[data-frame]');
  startSession(a.dataset.live, { name: a.dataset.user, via: 'gallery' });
  box.replaceChildren();
  const f = document.createElement('iframe');
  f.title = `${a.textContent} (live)`;
  f.src = a.getAttribute('href');
  f.loading = 'lazy';
  box.append(f);
  box.hidden = false;
});
document.body.dataset.ready = 'true';
