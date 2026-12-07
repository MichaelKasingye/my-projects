// Top-down vehicle outline with damaged panels shaded by severity. Used by Assessment and Estimate.
import { html, raw } from '../../../assets/js/core/utils.js';
import { PANELS } from '../store.js';

const SEV = { 1: 'sev1', 2: 'sev2', 3: 'sev3' };

/** found: detections; selected: panel key; actions: panel -> 'Repair' | 'Replace' (optional, adds R/P badges). */
export function carSvg({ found = [], selected = '', actions = null, label = 'Vehicle outline' }) {
  const byPanel = Object.fromEntries(found.map((d) => [d.panel, d]));
  const desc = found.length ? `${label}: ${found.map((d) => `${PANELS[d.panel].label} ${d.damage.toLowerCase()}${actions ? `, ${actions[d.panel]}` : ''}`).join('; ')}` : `${label}: no damage marked`;
  return html`<svg class="pw-car" viewBox="0 0 260 500" role="img" aria-label="${desc}">
    <rect x="30" y="20" width="200" height="460" rx="64" class="pw-body"/>
    <rect x="72" y="158" width="116" height="46" rx="8" class="pw-glass"/>
    <rect x="72" y="328" width="116" height="38" rx="8" class="pw-glass"/>
    ${Object.entries(PANELS).map(([k, p]) => {
      const d = byPanel[k];
      const s = p.shape;
      return html`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r}" class="pw-panel ${d ? SEV[d.severity] : ''}" data-panel="${d ? k : ''}" data-selected="${selected === k}"><title>${p.label}${d ? `: ${d.damage}` : ''}</title></rect>
        ${d && actions ? raw(`<text x="${s.x + s.w / 2}" y="${s.y + s.h / 2 + 4}" text-anchor="middle" class="pw-badge">${actions[k] === 'Replace' ? 'P' : 'R'}</text>`) : ''}`;
    })}
    <text x="130" y="14" text-anchor="middle" class="pw-nose">FRONT</text>
  </svg>`;
}

export function legend(withActions = false) {
  return html`<ul class="pw-legend" aria-label="Legend">
    <li><span class="pw-sw sev1"></span>Minor</li><li><span class="pw-sw sev2"></span>Moderate</li><li><span class="pw-sw sev3"></span>Severe</li>
    ${withActions ? html`<li><strong>R</strong> repair</li><li><strong>P</strong> new part</li>` : ''}</ul>`;
}
