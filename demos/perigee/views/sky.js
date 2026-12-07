// Sky view (custom): polar plot of the selected pass as seen from the station, plus its elevation over time.
import { html, setHTML, on } from '../../../assets/js/core/utils.js';
import { lineChart } from '../../../assets/js/core/chart.js';
import { upcomingPasses, passStatus, utc, utcDay, compass, STATUS_TONES } from '../orbit.js';
import { openSchedule } from './schedule-dialog.js';

const R = 130; const C = 150;
const pt = (az, el) => {
  const r = ((90 - el) / 90) * R;
  const a = (az * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};

export function polarPlot(p) {
  const pts = p.track.map((x) => pt(x.az, x.el));
  const max = p.track.reduce((m, x) => (x.el > m.el ? x : m), p.track[0]);
  const [mx, my] = pt(max.az, max.el);
  const [ax, ay] = pts[0]; const [lx, ly] = pts[pts.length - 1];
  return html`<svg viewBox="0 0 300 300" class="pg-polar" role="img" aria-label="Sky track of ${p.satName}: rises ${compass(p.riseAz)}, peaks at ${p.maxEl} degrees, sets ${compass(p.setAz)}">
    ${[0, 30, 60].map((e) => html`<circle cx="${C}" cy="${C}" r="${((90 - e) / 90) * R}" fill="none" stroke="var(--brand-border)"/>
      <text x="${C - ((90 - e) / 90) * R + 3}" y="${C - 4}" class="pg-tick">${e}°</text>`)}
    <line x1="${C - R}" x2="${C + R}" y1="${C}" y2="${C}" stroke="var(--brand-border)" stroke-dasharray="2 4"/>
    <line y1="${C - R}" y2="${C + R}" x1="${C}" x2="${C}" stroke="var(--brand-border)" stroke-dasharray="2 4"/>
    ${[['N', C, C - R - 6], ['E', C + R + 10, C + 4], ['S', C, C + R + 16], ['W', C - R - 10, C + 4]].map(([t, x, y]) => html`<text x="${x}" y="${y}" text-anchor="middle" class="pg-card">${t}</text>`)}
    <polyline points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--brand-primary)" stroke-width="2.5"/>
    <circle cx="${ax}" cy="${ay}" r="4" fill="var(--brand-primary)"/><text x="${ax + 7}" y="${ay - 6}" class="pg-lab">AOS ${utc(p.aos).slice(0, 5)}</text>
    <circle cx="${lx}" cy="${ly}" r="4" fill="none" stroke="var(--brand-primary)" stroke-width="2"/><text x="${lx + 7}" y="${ly + 14}" class="pg-lab">LOS ${utc(p.los).slice(0, 5)}</text>
    <circle cx="${mx}" cy="${my}" r="5" fill="var(--brand-secondary)"/><text x="${mx + 8}" y="${my + 4}" class="pg-lab pg-max">${p.maxEl}°</text>
  </svg>`;
}

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const every = upcomingPasses(s);
    const all = every.filter((x) => x.maxEl >= 10 || x.id === s.focusPassId);
    const p = every.find((x) => x.id === s.focusPassId) || all[0];
    if (!p) { setHTML(el, html`<div class="empty"><strong>No pass to show</strong>Select a pass on the Passes view.</div>`); return; }
    const st = passStatus(s, p);
    const step = Math.max(1, Math.round(p.track.length / 12));
    const labels = p.track.map((_, i) => (i % step === 0 ? utc(p.aos + i * 20).slice(0, 5) : ''));
    setHTML(el, html`
      <div class="pg-sky">
        <section class="panel pg-plot" aria-labelledby="pg-sky-h">
          <div class="panel-head"><h2 class="h4" id="pg-sky-h">${p.satName} · ${utcDay(p.aos)} ${utc(p.aos)} UTC</h2><span class="chip" data-tone="${STATUS_TONES[st]}">${st}</span></div>
          <div class="panel-body" data-sky-plot>${polarPlot(p)}</div>
        </section>
        <section class="pg-facts">
          <div class="field"><label class="label" for="pg-pick">Pass</label>
            <select class="select" id="pg-pick" data-pick>${all.slice(0, 40).map((x) => html`<option value="${x.id}" ${x.id === p.id ? html`selected` : ''}>${x.satName} · ${utc(x.aos).slice(0, 5)} · ${x.maxEl}°</option>`)}</select></div>
          <dl class="pg-stats">
            <div><dt>AOS</dt><dd class="num">${utc(p.aos)}</dd></div><div><dt>LOS</dt><dd class="num">${utc(p.los)}</dd></div>
            <div><dt>Max elevation</dt><dd class="num">${p.maxEl}°</dd></div><div><dt>Duration</dt><dd class="num">${p.durationMin} min</dd></div>
            <div><dt>Rise azimuth</dt><dd class="num">${p.riseAz}° ${compass(p.riseAz)}</dd></div><div><dt>Set azimuth</dt><dd class="num">${p.setAz}° ${compass(p.setAz)}</dd></div>
          </dl>
          <div class="chart">${lineChart({ series: [{ values: p.track.map((x) => Math.round(x.el)) }], labels, min: 0, max: 90, threshold: s.station.minEl,
            thresholdLabel: `mask ${s.station.minEl}°`, width: 760, height: 230, title: 'Elevation over time' })}</div>
          ${st === 'Scheduled' ? html`<a class="btn" href="#/schedule">View in schedule</a>` : html`<button class="btn btn-primary" type="button" data-schedule>Schedule this pass</button>`}
        </section>
      </div>`);
  }
  const offs = [
    on(el, 'change', '[data-pick]', (e, sel) => store.dispatch('pass:focus', { passId: sel.value })),
    on(el, 'click', '[data-schedule]', () => {
      const s = store.state;
      const every = upcomingPasses(s);
      openSchedule(ctx, every.find((x) => x.id === s.focusPassId) || every.find((x) => x.maxEl >= 10));
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
