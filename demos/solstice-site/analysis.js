// Solstice Site analysis: fast approximations for early design. Sun position from latitude and date, box shadows,
// sun hours on the open space, facade noise from the road, and ground-level wind comfort. Pure functions, cached.
// Coordinates are metres from the north-west site corner: x runs east, y runs south.

export const LAT = 55.68;
export const STOREY = 3.2;
export const SITE = { w: 96, h: 72, name: 'Canal Wharf', area: 96 * 72 };
export const ROAD = { y: -10, name: 'Harbour Road', db: 70 };
export const NEIGHBOURS = [{ id: 'N1', name: 'Existing warehouse', x: 102, y: 8, w: 24, d: 40, storeys: 5 }];
export const DATES = [
  { key: 'mar', label: '21 March', decl: 0 },
  { key: 'jun', label: '21 June', decl: 23.44 },
  { key: 'dec', label: '21 December', decl: -23.44 },
];
export const MONTH_DECL = [-20.9, -13.0, -2.4, 9.4, 18.8, 23.1, 21.2, 13.5, 2.2, -9.6, -18.9, -23.0];
export const TARGET = { hours: 2, share: 50 };
const R = Math.PI / 180;
const STEP_H = 0.25;
const GRID = 4;

export const heightOf = (b) => b.storeys * STOREY;
export const gfaOf = (b) => b.w * b.d * b.storeys;
export const gfa = (blocks) => blocks.reduce((a, b) => a + gfaOf(b), 0);
export const sig = (blocks) => blocks.map((b) => [b.x, b.y, b.w, b.d, b.storeys].join(',')).join(';');
export const fmtHour = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

/** Sun altitude and azimuth (degrees from north, clockwise) at local solar time. */
export function sunAt(decl, hour) {
  const H = (hour - 12) * 15 * R; const p = LAT * R; const d = decl * R;
  const alt = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(d) * Math.cos(p)) + Math.PI;
  return { alt: alt / R, az: az / R };
}

/** Times (solar hours) the sun is above 3 degrees, every 15 minutes. */
export function sunTimes(decl) {
  const out = [];
  for (let h = 3; h <= 21; h += STEP_H) if (sunAt(decl, h).alt > 3) out.push(h);
  return out;
}

function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = []; const up = [];
  for (const q of p) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

/** Shadow polygon of each box for a sun position: hull of the footprint and the footprint moved along the shadow. */
export function shadows(blocks, sun) {
  if (sun.alt <= 0) return [];
  const t = Math.tan(sun.alt * R);
  return blocks.map((b) => {
    const L = Math.min(400, heightOf(b) / t);
    const dx = -Math.sin(sun.az * R) * L; const dy = Math.cos(sun.az * R) * L;
    const c = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.d], [b.x, b.y + b.d]];
    const poly = hull(c.concat(c.map(([x, y]) => [x + dx, y + dy])));
    const xs = poly.map((q) => q[0]); const ys = poly.map((q) => q[1]);
    return { id: b.id, poly, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  });
}

function inside(s, x, y) {
  if (x < s.box[0] || x > s.box[2] || y < s.box[1] || y > s.box[3]) return false;
  const p = s.poly;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]; const b = p[(i + 1) % p.length];
    if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) return false;
  }
  return true;
}

const inFoot = (b, x, y) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.d;

/** Open-space sample points: the site on a 4 m grid, minus building footprints. */
export function openPoints(blocks) {
  const pts = [];
  for (let y = GRID / 2; y < SITE.h; y += GRID) for (let x = GRID / 2; x < SITE.w; x += GRID) if (!blocks.some((b) => inFoot(b, x, y))) pts.push({ x, y });
  return pts;
}

const cache = new Map();
const memo = (k, fn) => { if (!cache.has(k)) { if (cache.size > 80) cache.clear(); cache.set(k, fn()); } return cache.get(k); };

/** Hours of direct sun at each open-space point on a day; average and share meeting the 2-hour target. */
export function sunHours(blocks, decl) {
  return memo(`sun|${decl}|${sig(blocks)}`, () => {
    const all = blocks.concat(NEIGHBOURS);
    const pts = openPoints(blocks).map((p) => ({ ...p, h: 0 }));
    for (const t of sunTimes(decl)) {
      const sh = shadows(all, sunAt(decl, t));
      for (const p of pts) if (!sh.some((s) => inside(s, p.x, p.y))) p.h += STEP_H;
    }
    const avg = pts.reduce((a, p) => a + p.h, 0) / (pts.length || 1);
    const share = (pts.filter((p) => p.h >= TARGET.hours).length / (pts.length || 1)) * 100;
    return { points: pts, avg, share, grid: GRID };
  });
}

/** Facade noise from the road: line source, 3 dB per doubling of distance, self-screening on side and rear faces, screening by blocks in between. */
export function noise(blocks) {
  return memo(`noise|${sig(blocks)}`, () => {
    const all = blocks.concat(NEIGHBOURS);
    let total = 0; let loud = 0;
    const per = blocks.map((b) => {
      let area = 0; let over = 0; let max = 0;
      const faces = [
        { dir: 'N', pts: steps(b.x, b.w).map((x) => [x, b.y - 0.5]), pen: 0 },
        { dir: 'S', pts: steps(b.x, b.w).map((x) => [x, b.y + b.d + 0.5]), pen: 10 },
        { dir: 'W', pts: steps(b.y, b.d).map((y) => [b.x - 0.5, y]), pen: 3 },
        { dir: 'E', pts: steps(b.y, b.d).map((y) => [b.x + b.w + 0.5, y]), pen: 3 },
      ];
      for (const f of faces) for (const [x, y] of f.pts) {
        if (all.some((o) => o !== b && inFoot(o, x, y))) continue;
        const screened = all.some((o) => o !== b && x > o.x && x < o.x + o.w && o.y + o.d <= y && o.y + o.d > ROAD.y);
        const dist = Math.max(1, y - ROAD.y);
        const L = ROAD.db - 10 * Math.log10(dist / 10) - f.pen - (screened ? 8 : 0);
        const a = 2 * heightOf(b);
        area += a; if (L > 65) over += a; max = Math.max(max, L);
      }
      total += area; loud += over;
      return { id: b.id, name: b.name, share: area ? (over / area) * 100 : 0, max };
    });
    return { share: total ? (loud / total) * 100 : 0, per, area: total };
  });
}
function steps(from, len) { const out = []; for (let v = from + 1; v < from + len; v += 2) out.push(v); return out; }

export const WIND_CLASSES = ['Sitting', 'Standing', 'Walking', 'Uncomfortable'];
/** Ground-level wind comfort: blocks over 16 m bring faster wind down to street level, falling off with distance. */
export function wind(blocks) {
  return memo(`wind|${sig(blocks)}`, () => {
    const all = blocks.concat(NEIGHBOURS);
    const pts = openPoints(blocks).map((p) => {
      let v = p.y > SITE.h - 10 ? 0.45 : 0.3;
      for (const b of all) {
        const h = heightOf(b);
        if (h <= 16) continue;
        const dx = Math.max(b.x - p.x, 0, p.x - (b.x + b.w)); const dy = Math.max(b.y - p.y, 0, p.y - (b.y + b.d));
        v += ((h - 16) / 24) * Math.exp(-Math.hypot(dx, dy) / (0.4 * h));
      }
      const c = v < 0.5 ? 0 : v < 0.8 ? 1 : v < 1.1 ? 2 : 3;
      return { ...p, v, c };
    });
    const counts = WIND_CLASSES.map((_, i) => pts.filter((p) => p.c === i).length);
    return { points: pts, counts, sitting: (counts[0] / (pts.length || 1)) * 100, grid: GRID };
  });
}

/** Everything the Options table and the Report need for one massing. */
export function metrics(blocks) {
  const s = sunHours(blocks, 0);
  const n = noise(blocks);
  const w = wind(blocks);
  const foot = blocks.reduce((a, b) => a + b.w * b.d, 0);
  return { gfa: gfa(blocks), sunAvg: s.avg, sunShare: s.share, noise: n.share, sitting: w.sitting, coverage: (foot / SITE.area) * 100, plotRatio: gfa(blocks) / SITE.area, tallest: Math.max(...blocks.map((b) => b.storeys)) };
}

/** Problems a planner would see straight away: blocks past the boundary or overlapping. */
export function issues(blocks) {
  const out = [];
  for (const b of blocks) if (b.x < 0 || b.y < 0 || b.x + b.w > SITE.w || b.y + b.d > SITE.h) out.push(`${b.name} extends past the site boundary.`);
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
    const a = blocks[i]; const c = blocks[j];
    if (a.x < c.x + c.w && c.x < a.x + a.w && a.y < c.y + c.d && c.y < a.y + a.d) out.push(`${a.name} and ${c.name} overlap.`);
  }
  return out;
}
