// Plot grid (custom): every plot in a region as one tile coloured by its index against the crop curve. Arrow keys move
// across the grid; the panel shows the selected plot and the flagged list.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { REGIONS, plotOf, region, latest, deviation, health, change10 } from '../store.js';
import { raiseTask } from './scout-dialog.js';

const shade = (d) => (d < -0.12 ? 's4' : d < -0.08 ? 's3' : d < -0.04 ? 's2' : d < 0 ? 's1' : 's0');

export function render(el, ctx) {
  const { store } = ctx;
  let reg = (ctx.query?.get?.('r')) || 'NK';
  // open on the region's worst plot so the panel is never empty on arrival
  const worst = (r) => store.state.plots.filter((p) => p.region === r).sort((a, b) => deviation(a) - deviation(b))[0].id;
  let sel = worst(reg);

  function draw() {
    const s = store.state;
    const g = region(reg);
    const plots = s.plots.filter((p) => p.region === reg);
    const flagged = plots.filter((p) => health(p) !== 'Healthy').sort((a, b) => deviation(a) - deviation(b));
    const p = plotOf(s, sel);
    setHTML(el, html`<div class="ci-plots">
      <div class="ci-regions" role="tablist" aria-label="Region">${REGIONS.map((x) => html`<button type="button" role="tab" aria-selected="${x.id === reg}" data-region="${x.id}">${x.name}<span class="t-xs">${x.crop}</span></button>`)}</div>
      <div class="ci-body">
        <figure class="ci-gridwrap">
          <div class="ci-grid" style="grid-template-columns:repeat(${g.cols}, 1fr)" data-grid aria-label="${g.name} plots, ${plots.length}; use arrow keys to move">
            ${plots.map((x, i) => html`<button type="button" class="ci-cell" data-plot="${x.id}" data-shade="${shade(deviation(x))}" aria-pressed="${x.id === sel}" tabindex="${(sel ? x.id === sel : i === 0) ? 0 : -1}"
              aria-label="${x.id}, index ${latest(x).toFixed(2)}, ${deviation(x) >= 0 ? '+' : ''}${deviation(x).toFixed(2)} against the curve, ${health(x)}${x.finding ? `, scouted: ${x.finding.name}` : ''}">${x.finding ? icon('check', 'icon-sm') : ''}</button>`)}
          </div>
          <figcaption class="ci-legend"><span>Against the ${g.crop.toLowerCase()} curve:</span>
            <span><i data-shade="s0"></i>on or above</span><span><i data-shade="s1"></i>0 to −0.04</span><span><i data-shade="s2"></i>to −0.08</span><span><i data-shade="s3"></i>to −0.12</span><span><i data-shade="s4"></i>below −0.12</span>
            <span>${icon('check', 'icon-sm')} scouted</span></figcaption>
        </figure>
        <aside class="ci-side">
          ${p ? html`<section class="panel" data-selected aria-labelledby="ci-sel-h"><div class="panel-head"><h2 class="h4" id="ci-sel-h">${p.id}</h2><span class="chip" data-tone="${health(p) === 'Stressed' ? 'danger' : health(p) === 'Watch' ? 'warn' : 'ok'}">${health(p)}</span></div>
            <div class="panel-body"><p class="ci-big num">${latest(p).toFixed(2)}</p>
              <dl class="kv"><dt>Against the curve</dt><dd class="num">${deviation(p) >= 0 ? '+' : ''}${deviation(p).toFixed(2)}</dd><dt>Last 10 days</dt><dd class="num">${change10(p) >= 0 ? '+' : ''}${change10(p).toFixed(2)}</dd>
                <dt>Crop</dt><dd>${p.crop}, ${p.ha} ha</dd><dt>Farmer</dt><dd>${p.farmer}</dd>${p.finding ? html`<dt>Scouted</dt><dd>${p.finding.name}, ${p.finding.severity.toLowerCase()}</dd>` : ''}</dl>
              <div class="flex flex-wrap gap-2" style="margin-top:1rem"><a class="btn btn-sm btn-primary" href="#/trend/${p.id}">${icon('chart-line', 'icon-sm')} Trend</a>
                ${health(p) !== 'Healthy' && !p.finding ? html`<button type="button" class="btn btn-sm" data-raise="${p.id}">Raise scouting task</button>` : ''}</div></div></section>`
          : html`<p class="t-sm muted">Choose a plot to see its index.</p>`}
          <section aria-labelledby="ci-flag-h"><h2 class="label" id="ci-flag-h">Flagged in ${g.name} (${flagged.length})</h2>
            <ul class="ci-flagged" data-flagged>${flagged.map((x) => html`<li><button type="button" class="link-btn" data-go="${x.id}">${x.id}</button><span class="num">${deviation(x).toFixed(2)}</span>
              <span class="chip" data-tone="${health(x) === 'Stressed' ? 'danger' : 'warn'}">${x.finding ? 'Scouted' : health(x)}</span></li>`)}</ul></section>
          <p class="sim-label">${icon('info', 'icon-sm')} Index readings are simulated, every 5 days</p>
        </aside>
      </div>
    </div>`);
  }

  function pick(id, focus = true) {
    sel = id;
    store.dispatch('plot:open', { id });
    if (focus) $(`[data-plot="${id}"]`, el)?.focus();
  }

  const offs = [
    on(el, 'click', '[data-region]', (_e, b) => { reg = b.dataset.region; sel = worst(reg); draw(); $(`[data-region="${reg}"]`, el).focus(); }),
    on(el, 'click', '[data-plot]', (_e, b) => pick(b.dataset.plot)),
    on(el, 'click', '[data-go]', (_e, b) => pick(b.dataset.go)),
    on(el, 'click', '[data-raise]', (_e, b) => raiseTask(ctx, b.dataset.raise)),
    on(el, 'keydown', '[data-plot]', (e, b) => {
      const cells = [...el.querySelectorAll('[data-plot]')];
      const cols = region(reg).cols;
      const i = cells.indexOf(b);
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
      if (step === undefined) return;
      e.preventDefault();
      const n = cells[i + step];
      if (!n) return;
      cells.forEach((c) => { c.tabIndex = -1; });
      n.tabIndex = 0; n.focus();
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
