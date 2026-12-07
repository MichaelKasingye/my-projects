// Plot trend (custom): a plot's index readings against its crop curve, the simulated stress explanation, and its scouting history.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { lineChart } from '../../../assets/js/core/chart.js';
import { DAYS, plotOf, expected, latest, deviation, health, explain, region } from '../store.js';
import { raiseTask } from './scout-dialog.js';

export function render(el, ctx) {
  const { store } = ctx;
  let id = ctx.params?.[0] && plotOf(store.state, ctx.params[0]) ? ctx.params[0] : 'NK-0412';
  if (ctx.params?.[0]) store.dispatch('plot:trend', { id });

  function draw() {
    const s = store.state;
    const p = plotOf(s, id);
    const flagged = s.plots.filter((x) => health(x) !== 'Healthy').sort((a, b) => deviation(a) - deviation(b));
    const tasks = s.tasks.filter((t) => t.plot === id);
    const exp = expected(p);
    setHTML(el, html`<div class="ci-trend">
      <div class="field" style="max-width:26rem"><label class="label" for="ci-plot">Plot</label>
        <select class="select" id="ci-plot" data-plot-pick>${(flagged.some((x) => x.id === id) ? flagged : [p, ...flagged]).map((x) => html`<option value="${x.id}" ${x.id === id ? html`selected` : ''}>${x.id} · ${region(x.region).name} · ${health(x)} ${deviation(x).toFixed(2)}</option>`)}</select>
        <span class="field-hint">Flagged plots first. Open any plot from the grid.</span></div>
      <div class="ci-trend-grid">
        <section class="panel" aria-labelledby="ci-ch-h">
          <div class="panel-head"><h2 class="h4" id="ci-ch-h">${p.id} against the ${p.crop.toLowerCase()} curve</h2><span class="t-xs muted">Index, days after sowing</span></div>
          <div class="panel-body"><div class="chart">${lineChart({ title: `${p.id} index readings and the expected ${p.crop.toLowerCase()} curve`, labels: DAYS.map((d) => `${d}`), min: 0, max: 1,
            series: [{ values: p.readings, label: p.id, cls: 'series' }, { values: exp, label: 'Crop curve', cls: 'ci-curve' }], markers: health(p) !== 'Healthy' ? [{ index: DAYS.length - 1, label: deviation(p).toFixed(2) }] : [], width: 560, height: 260 })}</div>
            <p class="ci-key t-xs"><span class="ci-k ci-k-curve"></span> Expected crop curve <span class="ci-k"></span> ${p.id} readings</p></div>
        </section>
        <aside class="ci-side">
          <div class="panel" data-explain><div class="panel-head"><strong class="t-sm">Stress check</strong><span class="chip" data-tone="${health(p) === 'Stressed' ? 'danger' : health(p) === 'Watch' ? 'warn' : 'ok'}">${health(p)}</span></div>
            <div class="panel-body"><p class="ci-big num">${latest(p).toFixed(2)} <span class="t-sm muted">vs ${exp[exp.length - 1].toFixed(2)}</span></p><p class="t-sm">${explain(p)}</p>
              <p class="sim-label" style="margin-top:.5rem">${icon('info', 'icon-sm')} Simulated AI output</p>
              ${health(p) !== 'Healthy' && !tasks.some((t) => t.status === 'Open') && !p.finding ? html`<button type="button" class="btn btn-primary" style="margin-top:.75rem" data-raise>Raise scouting task</button>` : ''}</div></div>
          <section aria-labelledby="ci-hist-h"><h2 class="label" id="ci-hist-h">Scouting</h2>
            ${tasks.length ? html`<ul class="ci-flagged" data-plot-tasks>${tasks.map((t) => html`<li><a href="#/scouting/${t.id}">${t.id}</a><span class="t-sm">${t.status === 'Done' ? `${t.finding}${t.severity && t.finding !== 'No issue found' ? `, ${t.severity.toLowerCase()}` : ''}` : `${t.officer}, by ${fmt.dateShort(t.due)}`}</span>
              <span class="chip" data-tone="${t.status === 'Done' ? 'ok' : 'info'}">${t.status}</span></li>`)}</ul>` : html`<p class="t-sm muted">No visits yet.</p>`}</section>
        </aside>
      </div>
    </div>`);
  }

  const offs = [
    on(el, 'change', '[data-plot-pick]', (_e, s) => { id = s.value; history.replaceState(null, '', `#/trend/${id}`); store.dispatch('plot:trend', { id }); $('#ci-plot', el).focus(); }),
    on(el, 'click', '[data-raise]', () => raiseTask(ctx, id)),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
