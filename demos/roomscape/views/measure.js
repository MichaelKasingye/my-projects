// Measure (custom): pick a room and a wall, then click two points on the wall drawing for a distance. Points snap to the
// wall's corners, floor and ceiling and to fixture edges within 12 cm. Quick buttons measure the full width or height
// without a pointer. Saved measurements are listed; a simulated estimate of the floor area sits beside the plan figure.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { ROOMS, WALLS, WALL_NAME, PEOPLE, roomOf, area, m2, mm, wallLen, wallItems, estimate, isAgent } from '../store.js';
import { elevation } from './draw.js';

const SNAP = 0.12;

export function render(el, ctx) {
  const { store } = ctx;
  let room = ctx.params?.[0] && roomOf(ctx.params[0]) ? ctx.params[0] : store.state.here;
  let wall = store.state.facing[room] || 'N';
  let pts = [];
  let labelText = ''; // kept across redraws so a point click does not wipe what was typed (Batch 3 review)

  const dist = () => (pts.length === 2 ? Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) : null);
  function snap(x, y) {
    const r = roomOf(room); const len = wallLen(r, wall);
    const xs = [0, len]; const ys = [0, r.ceiling];
    wallItems(room, wall).forEach((i) => { xs.push(i.x, i.x + i.w); ys.push(i.y0, i.y0 + i.h); });
    const near = (v, list) => list.reduce((b, c) => (Math.abs(c - v) < Math.abs(b - v) ? c : b));
    const sx = near(x, xs); const sy = near(y, ys);
    return { x: Math.abs(sx - x) <= SNAP ? sx : Math.round(x * 20) / 20, y: Math.abs(sy - y) <= SNAP ? sy : Math.round(y * 20) / 20 };
  }

  function draw() {
    const s = store.state; const r = roomOf(room); const d = dist(); const est = estimate(r);
    const saved = s.measures.filter((m) => m.room === room);
    setHTML(el, html`<div class="rs-measure">
      <section class="panel" aria-labelledby="rs-m-h">
        <div class="panel-head" style="flex-wrap:wrap;gap:.75rem"><h2 class="h4" id="rs-m-h">Measure a wall</h2>
          <div class="field" style="min-width:12rem"><label class="label" for="rs-m-room">Room</label>
            <select class="select" id="rs-m-room">${ROOMS.map((x) => html`<option value="${x.id}" ${x.id === room ? html`selected` : ''}>${x.name}</option>`)}</select></div></div>
        <div class="panel-body">
          <div class="rs-faces" role="group" aria-label="Wall">${WALLS.map((w) => html`<button type="button" class="btn btn-sm" data-wall="${w}" aria-pressed="${w === wall}">${WALL_NAME[w]}</button>`)}</div>
          <p class="t-sm muted" style="margin-bottom:.5rem" id="rs-m-help">Click two points on the wall. Points snap to corners and fixture edges.</p>
          <div class="rs-mcanvas" data-mcanvas>${elevation({ room, wall, interactive: true, measure: true, line: pts, title: `${r.name}, ${WALL_NAME[wall].toLowerCase()}, for measuring` })}</div>
          <div class="rs-mbar">
            <output class="rs-readout num" data-readout aria-live="polite">${d !== null ? mm(d) : pts.length === 1 ? 'Click the second point' : 'No measurement'}</output>
            <button type="button" class="btn btn-sm" data-quick="width">Full width</button>
            <button type="button" class="btn btn-sm" data-quick="height">Ceiling height</button>
            <button type="button" class="btn btn-sm btn-quiet" data-reset ${pts.length ? '' : html`disabled`}>Clear</button>
          </div>
          <form class="rs-msave" id="rs-m-form" novalidate>
            <div class="field" style="flex:1 1 14rem"><label class="label" for="rs-m-label">Label</label>
              <input class="input" id="rs-m-label" maxlength="60" value="${labelText}" placeholder="For example, Sofa wall" aria-describedby="rs-m-label-err"><p class="field-error" id="rs-m-label-err" hidden></p></div>
            <button type="submit" class="btn btn-primary" data-save-m>Save measurement</button>
          </form>
        </div>
      </section>
      <aside class="rs-mside">
        <section class="panel" aria-labelledby="rs-e-h" data-estimate>
          <div class="panel-head"><h2 class="h4" id="rs-e-h">${r.name}</h2></div>
          <div class="panel-body t-sm" style="display:grid;gap:.5rem">
            <div data-kpi="Floor area"><span class="label">Floor area, from the plan</span><span class="kpi-value num" style="display:block">${m2(area(r))}</span><div class="t-xs muted">${mm(r.w)} × ${mm(r.h)}, ceiling ${mm(r.ceiling)}</div></div>
            <p><strong>Estimated from the room views (simulated):</strong> ${mm(est.w)} × ${mm(est.h)}, about <span class="num">${m2(est.area)}</span>, within ${Math.abs(((est.area - area(r)) / area(r)) * 100).toFixed(1)}% of the plan.</p>
            <p class="t-xs muted">Estimates help before a visit; check with a tape before ordering furniture or flooring.</p>
          </div>
        </section>
        <section class="panel" aria-labelledby="rs-s-h">
          <div class="panel-head"><h2 class="h4" id="rs-s-h">Saved here</h2><span class="t-xs muted">${s.measures.length} in all</span></div>
          ${saved.length ? html`<ul class="rs-mlist" data-saved>${saved.map((m) => html`<li data-measure="${m.id}"><div><strong>${m.label}</strong> <span class="num">${mm(m.m)}</span><br><span class="t-xs muted">${WALL_NAME[m.wall]} · ${m.by} · ${fmt.dateShort(m.at)}</span></div>
            ${isAgent(ctx) || m.by === PEOPLE[ctx.persona] ? html`<button type="button" class="btn btn-sm btn-quiet" data-del="${m.id}" aria-label="Remove ${m.label}">Remove</button>` : ''}</li>`)}</ul>`
            : html`<div class="panel-body t-sm muted" data-saved>Nothing saved in this room yet.</div>`}
        </section>
      </aside></div>`);
  }

  const svgPoint = (e) => { const svg = $('[data-mcanvas] svg', el); const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const reset = () => { pts = []; draw(); };
  const offs = [
    on(el, 'click', '[data-mcanvas] svg', (e) => {
      const r = roomOf(room); const p = svgPoint(e); const len = wallLen(r, wall);
      const x = Math.min(len, Math.max(0, p.x)); const y = Math.min(r.ceiling, Math.max(0, r.ceiling - p.y));
      pts = pts.length === 2 ? [snap(x, y)] : [...pts, snap(x, y)];
      draw();
    }),
    on(el, 'change', '#rs-m-room', (e) => { room = e.target.value; wall = store.state.facing[room] || 'N'; pts = []; draw(); $('#rs-m-room', el).focus(); }),
    on(el, 'click', '[data-wall]', (_e, b) => { wall = b.dataset.wall; pts = []; draw(); $(`[data-wall="${wall}"]`, el).focus(); }),
    on(el, 'click', '[data-quick]', (_e, b) => {
      const r = roomOf(room); const len = wallLen(r, wall);
      pts = b.dataset.quick === 'width' ? [{ x: 0, y: 1 }, { x: len, y: 1 }] : [{ x: len / 2, y: 0 }, { x: len / 2, y: r.ceiling }];
      draw(); $(`[data-quick="${b.dataset.quick}"]`, el).focus();
    }),
    on(el, 'input', '#rs-m-label', (e) => { labelText = e.target.value; }),
    on(el, 'click', '[data-reset]', reset),
    on(el, 'submit', '#rs-m-form', (e) => {
      e.preventDefault();
      const input = $('#rs-m-label', el); const err = $('#rs-m-label-err', el); const label = input.value.trim(); const d = dist();
      const msg = d === null ? 'Measure first: click two points or use Full width.' : !label ? 'Enter a label for the measurement.' : '';
      err.textContent = msg; err.hidden = !msg; input.setAttribute('aria-invalid', String(!!msg));
      if (msg) { input.focus(); return; }
      store.dispatch('measure:save', { room, wall, label, m: Math.round(d * 100) / 100, by: PEOPLE[ctx.persona] || PEOPLE.Viewer });
      ctx.toast(`${label}: ${mm(d)} saved`);
      pts = []; labelText = ''; draw();
    }),
    on(el, 'click', '[data-del]', (_e, b) => store.dispatch('measure:remove', { id: b.dataset.del })),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
