// map-ops: schematic SVG map (no tiles, no API keys) with assets moving on a simulated clock, selection and a side panel.
import { html, setHTML, $, on, icon } from '../core/utils.js';

/** Point at fraction f (0..1) along a polyline. Exported for products and tests. */
export function along(points, f) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    segs.push(d); total += d;
  }
  let target = Math.max(0, Math.min(1, f)) * total;
  for (let i = 0; i < segs.length; i += 1) {
    if (target <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? target / segs[i] : 0;
      const [x0, y0] = points[i]; const [x1, y1] = points[i + 1];
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0) * 57.2958];
    }
    target -= segs[i];
  }
  return [...points[points.length - 1], 0];
}

export function polyline(points) { return points.map((p) => p.join(',')).join(' '); }

export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const W = o.width || 800; const H = o.height || 480;
  let t = o.startTime || 0;
  let playing = true;
  let selected = (ctx.params?.[0]) || o.initialSelection || null;
  const clockStart = o.clockStart || 8 * 3600;

  setHTML(el, html`
    <div class="grid gap-4" style="grid-template-columns:minmax(0,1fr);align-items:start" data-map-layout>
      <div class="panel" style="overflow:hidden">
        <div class="panel-head">
          ${o.clock === false ? html`<strong class="t-sm">${o.mapTitle || ''}</strong>` : html`<div class="flex items-center gap-2">
            <button class="btn btn-sm" type="button" data-play aria-pressed="true">${icon('pause', 'icon-sm')} <span>Pause</span></button>
            <span class="t-xs muted">Simulated clock <strong class="num" data-clock></strong></span>
          </div>`}
          ${o.legend ? html`<div class="t-xs muted flex flex-wrap gap-3">${o.legend}</div>` : ''}
        </div>
        <svg class="map-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${o.ariaLabel || 'Map'}" data-svg>
          <g data-bg>${o.background ? o.background(ctx) : ''}</g>
          <g data-routes></g>
          <g data-assets></g>
        </svg>
      </div>
      <aside class="grid gap-4" data-side>
        <div class="panel"><div class="panel-head"><strong class="t-sm">${o.listTitle || 'On the map'}</strong><span class="t-xs muted" data-count></span></div>
          <ul class="t-sm" style="list-style:none;margin:0;padding:0;max-height:16rem;overflow:auto" data-list></ul></div>
        <div class="panel" data-panel aria-live="polite"></div>
      </aside>
    </div>`);

  const layout = $('[data-map-layout]', el);
  const mq = window.matchMedia('(min-width: 1100px)');
  const applyLayout = () => { layout.style.gridTemplateColumns = mq.matches ? 'minmax(0,1fr) 20rem' : 'minmax(0,1fr)'; };
  applyLayout();
  mq.addEventListener('change', applyLayout);

  function assets() { return o.assets(store.state, t, ctx); }

  function drawAssets() {
    const list = assets();
    const focusAsset = document.activeElement?.closest?.('[data-asset]')?.dataset.asset;
    const focusPick = document.activeElement?.closest?.('[data-pick]')?.dataset.pick;
    const secs = Math.floor(clockStart + t * (o.speed || 60));
    if ($('[data-clock]', el)) $('[data-clock]', el).textContent = `${String(Math.floor(secs / 3600) % 24).padStart(2, '0')}:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}`;
    if (o.routes) setHTML($('[data-routes]', el), html`${o.routes(store.state, t, ctx, selected).map((r) => html`<polyline points="${polyline(r.points)}" fill="none"
      stroke="${r.stroke || 'var(--brand-secondary)'}" stroke-width="${r.width || 2}" ${r.dash ? html`stroke-dasharray="${r.dash}"` : ''} opacity="${r.opacity ?? 0.8}"/>`)}`);
    setHTML($('[data-assets]', el), html`${list.map((a) => html`<g class="map-asset" data-asset="${a.id}" tabindex="0" role="button"
      aria-pressed="${a.id === selected}" aria-label="${a.label}" transform="translate(${a.x.toFixed(1)},${a.y.toFixed(1)})">
      <circle r="${a.r || 7}" fill="${a.fill || (a.tone ? `var(--status-${a.tone})` : 'var(--brand-primary)')}" stroke="var(--brand-surface)" stroke-width="2"/>
      ${a.heading !== undefined ? html`<path d="M0,-12 L4,-6 L-4,-6 Z" fill="var(--brand-text)" transform="rotate(${(a.heading + 90).toFixed(0)})"/>` : ''}
      ${a.id === selected || o.alwaysLabel ? html`<text x="11" y="4" style="font-size:12px;font-weight:700;fill:var(--brand-text);paint-order:stroke;stroke:var(--brand-surface);stroke-width:3px">${a.short || a.label}</text>` : ''}
    </g>`)}`);
    $('[data-count]', el).textContent = `${list.length}`;
    setHTML($('[data-list]', el), html`${list.map((a) => html`<li style="border-top:1px solid var(--brand-border)">
      <button type="button" class="nav-link" style="width:100%;border-radius:0;font-weight:${a.id === selected ? 700 : 400}" data-pick="${a.id}" aria-pressed="${a.id === selected}">
        <span style="width:.6rem;height:.6rem;border-radius:9999px;flex:none;background:${a.fill || (a.tone ? `var(--status-${a.tone})` : 'var(--brand-primary)')}"></span>
        <span style="flex:1;text-align:left">${a.label}</span><span class="t-xs muted">${a.status || ''}</span></button></li>`)}`);
    drawPanel(list);
    if (focusAsset) el.querySelector(`[data-asset="${CSS.escape(focusAsset)}"]`)?.focus();
    if (focusPick) el.querySelector(`[data-pick="${CSS.escape(focusPick)}"]`)?.focus();
  }

  function drawPanel(list = assets()) {
    const a = list.find((x) => x.id === selected);
    const focusAct = document.activeElement?.closest?.('[data-panel-act]')?.dataset.panelAct;
    if (document.activeElement?.closest?.('[data-panel] input, [data-panel] select, [data-panel] textarea')) return;
    const panel = $('[data-panel]', el);
    if (!a) { setHTML(panel, html`<div class="panel-body t-sm muted">${o.emptyPanel || 'Select an item on the map or in the list to see details.'}</div>`); return; }
    const acts = o.panelActions ? o.panelActions(a, ctx) : [];
    setHTML(panel, html`<div class="panel-head"><strong>${a.label}</strong>${a.status ? html`<span class="chip" data-tone="${a.tone || 'brand'}">${a.status}</span>` : ''}</div>
      <div class="panel-body">${o.panel ? o.panel(a, ctx, store.state) : ''}
      ${acts.length ? html`<div class="flex flex-wrap gap-2" style="margin-top:1rem">${acts.map((x, i) => html`<button type="button" class="btn btn-sm ${x.primary ? 'btn-primary' : ''}" data-panel-act="${i}">${x.label}</button>`)}</div>` : ''}</div>`);
    panel._acts = acts;
    if (focusAct !== undefined) panel.querySelector(`[data-panel-act="${focusAct}"]`)?.focus();
  }

  function select(id) {
    selected = id;
    o.onSelect?.(id, ctx);
    drawAssets();
  }

  // clock: false for maps that do not move (listings, sites): no clock, no timer.
  const timer = o.clock === false ? null : setInterval(() => { if (playing) { t += 1; o.onTick?.(t, ctx); drawAssets(); } }, o.tickMs || 1000);
  const offs = [
    on(el, 'click', '[data-asset]', (e, g) => select(g.dataset.asset)),
    on(el, 'keydown', '[data-asset]', (e, g) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.dataset.asset); } }),
    on(el, 'click', '[data-pick]', (e, b) => select(b.dataset.pick)),
    on(el, 'click', '[data-play]', (e, b) => {
      playing = !playing;
      b.setAttribute('aria-pressed', String(playing));
      setHTML(b, html`${icon(playing ? 'pause' : 'play', 'icon-sm')} <span>${playing ? 'Pause' : 'Play'}</span>`);
    }),
    on(el, 'click', '[data-panel-act]', async (e, b) => {
      const panel = $('[data-panel]', el);
      const act = panel._acts[Number(b.dataset.panelAct)];
      await act.run(assets().find((x) => x.id === selected), ctx);
      drawAssets();
    }),
    store.subscribe(() => drawAssets()),
    () => timer && clearInterval(timer),
    () => mq.removeEventListener('change', applyLayout),
  ];
  drawAssets();
  return () => offs.forEach((f) => f());
}
