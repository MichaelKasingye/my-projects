// Hand-written SVG charts. All return SafeHTML. Colours come from CSS classes (product tokens).
import { html, raw } from './utils.js';

/** Linear scale helper (exported for unit tests). */
export function scale(d0, d1, r0, r1) {
  const span = d1 - d0 || 1;
  return (v) => r0 + ((v - d0) / span) * (r1 - r0);
}

/** "Nice" tick values between min and max. */
export function ticks(min, max, count = 4) {
  if (min === max) return [min];
  const step0 = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0) || step0;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

function path(points) {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
}

/**
 * Line chart.
 * @param {{series: {values: number[], label?: string, cls?: string}[], labels?: string[], width?: number, height?: number,
 *   min?: number, max?: number, threshold?: number, thresholdLabel?: string, unit?: string, title: string, markers?: {index:number,label:string}[]}} o
 */
export function lineChart(o) {
  const W = o.width || 640; const H = o.height || 220; const P = { l: 40, r: 12, t: 12, b: 26 };
  const all = o.series.flatMap((s) => s.values).concat(o.threshold ?? []);
  const min = o.min ?? Math.min(...all); const max = o.max ?? Math.max(...all);
  const n = Math.max(...o.series.map((s) => s.values.length));
  const x = scale(0, Math.max(1, n - 1), P.l, W - P.r);
  const y = scale(min, max, H - P.b, P.t);
  const yt = ticks(min, max, 4);
  const step = Math.max(1, Math.ceil(n / 7));
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.title}">
    ${yt.map((v) => html`<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/>
      <text class="tick" x="${P.l - 6}" y="${y(v) + 3}" text-anchor="end">${fmtTick(v)}</text>`)}
    <line class="axis" x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}"/>
    ${(o.labels || []).map((l, i) => (i % step === 0 || i === n - 1 ? html`<text class="tick" x="${x(i)}" y="${H - 8}" text-anchor="middle">${l}</text>` : ''))}
    ${o.threshold !== undefined ? html`<line class="threshold" x1="${P.l}" x2="${W - P.r}" y1="${y(o.threshold)}" y2="${y(o.threshold)}"/>
      <text class="tick" x="${W - P.r}" y="${y(o.threshold) - 4}" text-anchor="end">${o.thresholdLabel || ''}</text>` : ''}
    ${o.series.map((s, si) => html`<path class="${s.cls || (si === 0 ? 'series' : si === 1 ? 'series-2' : 'series-3')}" d="${path(s.values.map((v, i) => [x(i), y(v)]))}"/>`)}
    ${(o.markers || []).map((m) => html`<circle class="dot" r="4" cx="${x(m.index)}" cy="${y(o.series[0].values[m.index])}"/>
      <text class="tick" x="${x(m.index)}" y="${y(o.series[0].values[m.index]) - 9}" text-anchor="middle">${m.label}</text>`)}
  </svg>`;
}

/** Vertical bar chart. values: [{label, value, cls?}] */
export function barChart(o) {
  const W = o.width || 640; const H = o.height || 220; const P = { l: 40, r: 8, t: 12, b: 28 };
  const max = o.max ?? (Math.max(...o.values.map((v) => v.value), 0) * 1.1 || 1);
  const y = scale(0, max, H - P.b, P.t);
  const bw = (W - P.l - P.r) / o.values.length;
  const yt = ticks(0, max, 4);
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.title}">
    ${yt.map((v) => html`<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/>
      <text class="tick" x="${P.l - 6}" y="${y(v) + 3}" text-anchor="end">${fmtTick(v)}</text>`)}
    ${o.values.map((v, i) => html`<rect class="${v.cls || 'bar'}" x="${P.l + i * bw + bw * 0.18}" y="${y(v.value)}" width="${bw * 0.64}" height="${Math.max(0, H - P.b - y(v.value))}"><title>${v.label}: ${v.value}</title></rect>
      <text class="tick" x="${P.l + i * bw + bw / 2}" y="${H - 10}" text-anchor="middle">${v.label}</text>`)}
    <line class="axis" x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}"/>
  </svg>`;
}

/** Horizontal bars, good for ranked categories. */
export function hBarChart(o) {
  const W = o.width || 520; const row = 26; const H = o.values.length * row + 8; const L = o.labelWidth || 140;
  const max = o.max ?? (Math.max(...o.values.map((v) => v.value), 0) || 1);
  const x = scale(0, max, 0, W - L - 56);
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.title}">
    ${o.values.map((v, i) => html`<text class="tick" x="${L - 8}" y="${i * row + 17}" text-anchor="end">${v.label}</text>
      <rect class="${v.cls || 'bar'}" x="${L}" y="${i * row + 6}" height="14" width="${Math.max(1, x(v.value))}"/>
      <text class="tick" x="${L + x(v.value) + 6}" y="${i * row + 17}">${v.display ?? v.value}</text>`)}
  </svg>`;
}

/** Sparkline (no axes, no area fill). */
export function sparkline(values, { width = 120, height = 32, title = 'Trend' } = {}) {
  const min = Math.min(...values); const max = Math.max(...values);
  const x = scale(0, values.length - 1, 2, width - 2); const y = scale(min, max, height - 3, 3);
  return html`<svg class="chart" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
    <path class="series" d="${path(values.map((v, i) => [x(i), y(v)]))}"/></svg>`;
}

/** Semicircle gauge 0..max */
export function gauge(value, { max = 100, label = '', title = 'Gauge', size = 160, tone = '' } = {}) {
  const r = size / 2 - 10; const cx = size / 2; const cy = size / 2;
  const frac = Math.max(0, Math.min(1, value / max));
  const a0 = Math.PI; const a1 = Math.PI + frac * Math.PI;
  const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [sx, sy] = p(a0); const [ex, ey] = p(a1); const [fx, fy] = p(2 * Math.PI);
  const color = tone ? `var(--status-${tone})` : 'var(--brand-primary)';
  return html`<svg class="chart" viewBox="0 0 ${size} ${size / 2 + 22}" role="img" aria-label="${title}: ${value} of ${max}">
    <path d="M${sx},${sy} A${r},${r} 0 0 1 ${fx},${fy}" fill="none" stroke="var(--brand-border)" stroke-width="12"/>
    <path d="M${sx},${sy} A${r},${r} 0 0 1 ${ex},${ey}" fill="none" stroke="${raw(color)}" stroke-width="12"/>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" style="font-size:${size / 5}px;font-weight:700;fill:var(--brand-text)">${value}</text>
    <text class="tick" x="${cx}" y="${cy + 14}" text-anchor="middle">${label}</text>
  </svg>`;
}

function fmtTick(v) {
  const a = Math.abs(v);
  if (a >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (a >= 1e4) return `${Math.round(v / 1e3)}k`;
  if (a >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, '')}k`;
  return String(Math.round(v * 100) / 100);
}
