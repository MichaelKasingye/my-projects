// orbit-view: 2D ground tracks from simple circular orbital elements, live positions and pass predictions.
import { html, setHTML, $, on, fmt } from '../core/utils.js';

const R_E = 6371; const MU = 398600.4418; const OMEGA_E = 7.2921159e-5;
const rad = (d) => (d * Math.PI) / 180; const deg = (r) => (r * 180) / Math.PI;

/** Sub-satellite point for a circular orbit at time t (seconds from epoch). Returns {lat, lon} in degrees. */
export function subPoint(sat, t) {
  const a = R_E + sat.altitudeKm;
  const n = Math.sqrt(MU / a ** 3);
  const u = rad(sat.phaseDeg || 0) + n * t;
  const i = rad(sat.inclinationDeg);
  const lat = Math.asin(Math.sin(i) * Math.sin(u));
  const lonInertial = Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) + rad(sat.raanDeg || 0);
  let lon = deg(lonInertial - OMEGA_E * t);
  lon = ((lon + 540) % 360) - 180;
  return { lat: deg(lat), lon };
}

export function periodMinutes(sat) {
  const a = R_E + sat.altitudeKm;
  return (2 * Math.PI * Math.sqrt(a ** 3 / MU)) / 60;
}

/** Elevation (deg) and azimuth (deg) of the satellite from a ground station. */
export function lookAngles(sat, t, st) {
  const p = subPoint(sat, t);
  const r = R_E + sat.altitudeKm;
  const toXYZ = (lat, lon, rr) => [rr * Math.cos(rad(lat)) * Math.cos(rad(lon)), rr * Math.cos(rad(lat)) * Math.sin(rad(lon)), rr * Math.sin(rad(lat))];
  const S = toXYZ(st.lat, st.lon, R_E); const P = toXYZ(p.lat, p.lon, r);
  const d = [P[0] - S[0], P[1] - S[1], P[2] - S[2]];
  const la = rad(st.lat); const lo = rad(st.lon);
  const east = -Math.sin(lo) * d[0] + Math.cos(lo) * d[1];
  const north = -Math.sin(la) * Math.cos(lo) * d[0] - Math.sin(la) * Math.sin(lo) * d[1] + Math.cos(la) * d[2];
  const up = Math.cos(la) * Math.cos(lo) * d[0] + Math.cos(la) * Math.sin(lo) * d[1] + Math.sin(la) * d[2];
  const range = Math.hypot(east, north, up);
  return { el: deg(Math.asin(up / range)), az: (deg(Math.atan2(east, north)) + 360) % 360, range };
}

/** Predict passes above minEl over a window (seconds). Step 20 s. */
export function predictPasses(sat, station, t0, windowS = 86400, minEl = 5) {
  const passes = [];
  let cur = null;
  for (let t = t0; t <= t0 + windowS; t += 20) {
    const { el, az } = lookAngles(sat, t, station);
    if (el >= minEl) {
      if (!cur) cur = { aos: t, maxEl: el, maxAt: t, track: [] };
      if (el > cur.maxEl) { cur.maxEl = el; cur.maxAt = t; }
      cur.track.push({ el, az });
    } else if (cur) {
      cur.los = t; passes.push(cur); cur = null;
    }
  }
  return passes;
}

export const project = (lat, lon, W, H) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

/** Outline continents as rough polygons (original simplified drawing). */
export function worldOutline(W, H) {
  const shapes = [
    [[-168, 66], [-140, 70], [-95, 72], [-62, 60], [-55, 50], [-80, 25], [-97, 18], [-110, 23], [-125, 40], [-150, 58]],
    [[-80, 10], [-60, 8], [-35, -6], [-40, -22], [-58, -38], [-72, -52], [-75, -15]],
    [[-10, 36], [0, 50], [10, 58], [30, 70], [60, 70], [100, 75], [140, 72], [170, 66], [140, 50], [120, 30], [105, 10], [80, 8], [60, 25], [35, 30], [10, 38]],
    [[-17, 15], [-5, 35], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [30, -34], [18, -34], [12, -5], [8, 4]],
    [[113, -22], [130, -12], [143, -12], [153, -28], [146, -39], [130, -32], [115, -34]],
  ];
  return html`${shapes.map((s) => html`<polygon points="${s.map(([lo, la]) => project(la, lo, W, H).map((v) => v.toFixed(1)).join(',')).join(' ')}"
    fill="var(--brand-surface)" stroke="var(--brand-border)" stroke-width="1"/>`)}`;
}

export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const W = 720; const H = 360;
  const epoch = o.epoch || Math.floor(Date.now() / 1000);
  // satellite time is measured from the elements' epoch; the map clock starts at wall time and runs at x60
  const elementsEpoch = o.elementsEpoch ?? epoch;
  let t = 0;
  let selected = ctx.params?.[0] || o.initialSelection || (store.state[o.collection] || [])[0]?.id;
  const sats = () => store.state[o.collection] || [];
  const station = () => (typeof o.station === 'function' ? o.station(store.state) : o.station);

  setHTML(el, html`
    <div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));align-items:start">
      <section class="panel" style="grid-column:1/-1">
        <div class="panel-head"><strong class="t-sm">Ground tracks</strong><span class="t-xs muted">Sim time <strong class="num" data-clock></strong> UTC · ×60</span></div>
        <svg class="map-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="World map with satellite ground tracks" data-svg>
          ${[-60, -30, 0, 30, 60].map((la) => html`<line x1="0" x2="${W}" y1="${project(la, 0, W, H)[1]}" y2="${project(la, 0, W, H)[1]}" stroke="var(--brand-border)" stroke-dasharray="2 4"/>`)}
          ${[-120, -60, 0, 60, 120].map((lo) => html`<line y1="0" y2="${H}" x1="${project(0, lo, W, H)[0]}" x2="${project(0, lo, W, H)[0]}" stroke="var(--brand-border)" stroke-dasharray="2 4"/>`)}
          ${worldOutline(W, H)}
          <g data-tracks></g><g data-sats></g><g data-station></g>
        </svg>
      </section>
      <section class="panel"><div class="panel-head"><strong class="t-sm">Satellites</strong></div><ul data-list style="list-style:none;margin:0;padding:0"></ul></section>
      <section class="panel" data-detail aria-live="polite"></section>
    </div>`);

  function draw() {
    const now = epoch + t * 60;
    const d = new Date(now * 1000);
    $('[data-clock]', el).textContent = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
    const tracks = [];
    sats().forEach((s) => {
      if (s.id !== selected) return;
      const per = periodMinutes(s) * 60;
      let seg = [];
      let prevX = null;
      for (let k = -per * 0.5; k <= per * 1.2; k += 60) {
        const p = subPoint(s, now - elementsEpoch + k + (s.epochOffset || 0));
        const [x, y] = project(p.lat, p.lon, W, H);
        if (prevX !== null && Math.abs(x - prevX) > W / 2) { tracks.push(seg); seg = []; }
        seg.push([x, y]); prevX = x;
      }
      tracks.push(seg);
    });
    setHTML($('[data-tracks]', el), html`${tracks.map((sg) => html`<polyline fill="none" stroke="var(--brand-primary)" stroke-width="1.5" opacity=".8" points="${sg.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`)}`);
    const focusSat = document.activeElement?.closest?.('[data-sat]')?.dataset.sat;
    setHTML($('[data-sats]', el), html`${sats().map((s) => {
      const p = subPoint(s, now - elementsEpoch + (s.epochOffset || 0));
      const [x, y] = project(p.lat, p.lon, W, H);
      return html`<g class="map-asset" data-sat="${s.id}" tabindex="0" role="button" aria-pressed="${s.id === selected}" aria-label="${s.name}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
        <circle r="${s.id === selected ? 6 : 4}" fill="${s.id === selected ? 'var(--brand-primary)' : 'var(--brand-secondary)'}" stroke="var(--brand-bg)" stroke-width="1.5"/>
        <text x="8" y="4" style="font-size:11px;fill:var(--brand-text)">${s.name}</text></g>`;
    })}`);
    if (focusSat) el.querySelector(`[data-sat="${CSS.escape(focusSat)}"]`)?.focus();
    const st = station();
    if (st) {
      const [sx, sy] = project(st.lat, st.lon, W, H);
      setHTML($('[data-station]', el), html`<g transform="translate(${sx},${sy})"><rect x="-5" y="-5" width="10" height="10" fill="none" stroke="var(--brand-text)" stroke-width="2"/>
        <text x="9" y="14" style="font-size:11px;font-weight:700;fill:var(--brand-text)">${st.name}</text></g>`);
    }
  }

  function drawSide() {
    const focusPick = document.activeElement?.closest?.('[data-pick]')?.dataset.pick;
    setHTML($('[data-list]', el), html`${sats().map((s) => html`<li style="border-top:1px solid var(--brand-border)"><button type="button" class="nav-link" style="width:100%;border-radius:0" data-pick="${s.id}" aria-pressed="${s.id === selected}">
      <span style="flex:1;text-align:left">${s.name}</span><span class="t-xs muted num">${s.altitudeKm} km · ${s.inclinationDeg}°</span></button></li>`)}`);
    if (focusPick) el.querySelector(`[data-pick="${CSS.escape(focusPick)}"]`)?.focus();
    const s = sats().find((x) => x.id === selected);
    if (!s) return;
    const now = epoch + t * 60;
    const p = subPoint(s, now - elementsEpoch + (s.epochOffset || 0));
    setHTML($('[data-detail]', el), html`<div class="panel-head"><strong>${s.name}</strong><span class="t-xs muted">${s.norad || ''}</span></div>
      <div class="panel-body"><dl class="kv num">
        <dt>Latitude</dt><dd>${fmt.num(p.lat, 2)}°</dd><dt>Longitude</dt><dd>${fmt.num(p.lon, 2)}°</dd>
        <dt>Altitude</dt><dd>${s.altitudeKm} km</dd><dt>Inclination</dt><dd>${s.inclinationDeg}°</dd>
        <dt>Period</dt><dd>${fmt.num(periodMinutes(s), 1)} min</dd></dl>
        ${o.detailExtra ? o.detailExtra(s, ctx) : ''}</div>`);
  }

  function select(id) { selected = id; o.onSelect?.(id, ctx); draw(); drawSide(); }

  const timer = setInterval(() => { t += 1; draw(); if (t % 5 === 0) drawSide(); }, 1000);
  const offs = [
    on(el, 'click', '[data-sat]', (e, g) => select(g.dataset.sat)),
    on(el, 'keydown', '[data-sat]', (e, g) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.dataset.sat); } }),
    on(el, 'click', '[data-pick]', (e, b) => select(b.dataset.pick)),
    store.subscribe(() => { draw(); drawSide(); }),
    () => clearInterval(timer),
  ];
  draw(); drawSide();
  return () => offs.forEach((f) => f());
}
