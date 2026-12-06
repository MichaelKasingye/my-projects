// Shared by every portfolio page: mobile menu and interest-form dialogs.
import { wireInterestTriggers } from '../core/interest-form.js';

const nav = document.querySelector('[data-site-nav]');
const toggle = nav?.querySelector('[data-menu-toggle]');
if (nav && toggle) {
  const set = (open) => {
    nav.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => set(nav.dataset.open !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.dataset.open === 'true') { set(false); toggle.focus(); }
  });
  matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}
wireInterestTriggers(document);
// Pages without their own page script are ready now; the others set this when they finish rendering.
if (!document.querySelector('[data-directory], [data-interest-page], [data-industry-view]')) document.body.dataset.ready = 'true';
