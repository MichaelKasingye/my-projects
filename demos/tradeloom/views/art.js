// Tradeloom brand marks: the brand's initials on its own colour, standing in for a logo.
import { html } from '../../../assets/js/core/utils.js';

export function brandMark(b, size = 64) {
  const initials = b.name.replace(/&|\./g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('');
  return html`<svg class="tl-mark" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${b.name} mark">
    <rect width="64" height="64" fill="${b.mark}"/><text x="32" y="40" text-anchor="middle" fill="#FFFFFF" style="font-size:22px;font-weight:700;letter-spacing:1px">${initials}</text></svg>`;
}
