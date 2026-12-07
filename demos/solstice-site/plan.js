// Site plan drawing shared by Massing, Sun analysis, Options and Report: road, canal, site boundary, the neighbouring
// warehouse, blocks with storey counts, and optional shadows or a sun-hours or wind-comfort grid.
import { html } from '../../assets/js/core/utils.js';
import { SITE, ROAD, NEIGHBOURS, WIND_CLASSES } from './analysis.js';

export const VB = { x: -14, y: -22, w: 148, h: 110 };
export const sunBucket = (h) => (h <= 0 ? 0 : h < 1 ? 1 : h < 2 ? 2 : h < 4 ? 3 : 4);
export const SUN_LEGEND = ['No sun', 'Under 1 h', '1 to 2 h', '2 to 4 h', '4 h or more'];

/**
 * @param {{blocks: object[], title: string, shadows?: object[], heat?: {points: object[], grid: number, kind: 'sun'|'wind'},
 *   interactive?: boolean, compact?: boolean, selected?: string}} o
 */
export function plan(o) {
  const g = o.heat?.grid || 4;
  return html`<svg class="ss-plan ${o.compact ? 'ss-plan-sm' : ''}" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="${o.interactive ? 'group' : 'img'}" aria-label="${o.title}">
    <rect class="ss-road" x="${VB.x}" y="${ROAD.y - 6}" width="${VB.w}" height="12"/>
    <text class="ss-tag" x="${VB.x + 3}" y="${ROAD.y + 1.4}">${ROAD.name}</text>
    <rect class="ss-canal" x="${VB.x}" y="${SITE.h + 4}" width="${VB.w}" height="${VB.y + VB.h - SITE.h - 4}"/>
    <text class="ss-tag ss-tag-canal" x="${VB.x + 3}" y="${SITE.h + 10}">Canal</text>
    <rect class="ss-site" x="0" y="0" width="${SITE.w}" height="${SITE.h}"/>
    ${o.heat ? o.heat.points.map((p) => html`<rect class="${o.heat.kind === 'sun' ? `ss-h${sunBucket(p.h)}` : `ss-w${p.c}`}" x="${p.x - g / 2}" y="${p.y - g / 2}" width="${g}" height="${g}"/>`) : ''}
    ${o.shadows?.length ? html`<g class="ss-shadows">${o.shadows.map((s) => html`<polygon points="${s.poly.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`)}</g>` : ''}
    ${NEIGHBOURS.map((b) => html`<rect class="ss-neighbour" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.d}"/>
      <text class="ss-tag" x="${b.x + b.w / 2}" y="${b.y + b.d / 2}" text-anchor="middle"><tspan x="${b.x + b.w / 2}">Warehouse</tspan><tspan x="${b.x + b.w / 2}" dy="4.4">${b.storeys} storeys</tspan></text>`)}
    ${o.blocks.map((b) => html`<g class="ss-block" data-block="${b.id}" data-sel="${o.selected === b.id}" ${o.interactive ? html`tabindex="0" role="button" aria-label="${b.name}, ${b.storeys} storeys, at ${b.x}, ${b.y} m. Drag, or use the arrow keys to move 2 m."` : ''}>
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.d}"/>
      <text x="${b.x + b.w / 2}" y="${b.y + b.d / 2 + 1.6}" text-anchor="middle">${b.id} · ${b.storeys}</text></g>`)}
    <g class="ss-north" transform="translate(${SITE.w + 26} ${SITE.h - 4})"><path d="M0,-7 L3,2 L0,0 L-3,2 Z"/><text y="8" text-anchor="middle">N</text></g>
    <text class="ss-tag" x="${SITE.w / 2}" y="${SITE.h + 3.2}" text-anchor="middle">${SITE.w} × ${SITE.h} m</text>
  </svg>`;
}

export function legend(kind) {
  const items = kind === 'sun' ? SUN_LEGEND.map((l, i) => [`ss-h${i}`, l]) : kind === 'wind' ? WIND_CLASSES.map((l, i) => [`ss-w${i}`, l]) : [['ss-shadow', 'Shadow'], ['ss-neighbour', 'Existing building']];
  return html`<ul class="ss-legend" aria-label="Legend">${items.map(([c, l]) => html`<li><svg viewBox="0 0 10 10" aria-hidden="true"><rect class="${c}" width="10" height="10"/></svg>${l}</li>`)}</ul>`;
}
