import { html, setHTML, icon } from './utils.js';

let region;

/** Show a short, polite status message. */
export function toast(message, { tone = 'info', timeout = 3800 } = {}) {
  if (!region) {
    region = document.createElement('div');
    region.className = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.dataset.tone = tone;
  setHTML(el, html`${icon(tone === 'danger' ? 'triangle-alert' : 'circle-check', 'icon-sm')}<span>${message}</span>`);
  region.append(el);
  setTimeout(() => el.remove(), timeout);
  return el;
}
