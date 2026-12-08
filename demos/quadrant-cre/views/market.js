// Market (custom): one submarket's vacancy and asking rent over twelve quarters with a four-quarter forecast, its current
// statistics, the active comp set against it, and every submarket side by side.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { lineChart } from '../../../assets/js/core/chart.js';
import { SUBMARKETS, marketOf, psf, sfm, setOf, compsOf, averages } from '../store.js';

const QUARTERS = (() => { const d = new Date(); let y = d.getFullYear(); let q = Math.floor(d.getMonth() / 3) + 1; const out = []; for (let i = 0; i < 16; i += 1) { out.unshift(`Q${q} ${String(y).slice(2)}`); q -= 1; if (!q) { q = 4; y -= 1; } } return out; })();
/** Twelve quarters of history ending at today's figures, then four forecast quarters (simulated) following the trend. */
export function series(m) {
  const vac = []; const rent = [];
  for (let i = 0; i < 12; i += 1) {
    const back = 11 - i;
    vac.push(Number((m.vacancy - m.trend * back + Math.sin(i * 1.3 + m.rent) * 0.35).toFixed(1)));
    rent.push(Number((m.rent / (1 + 0.006 * back * (m.trend < 0 ? 1.6 : 0.6)) + Math.cos(i + m.vacancy) * 0.2).toFixed(2)));
  }
  vac[11] = m.vacancy; rent[11] = m.rent;
  const fv = [1, 2, 3, 4].map((k) => Number((m.vacancy + m.trend * k * 0.8).toFixed(1)));
  const fr = [1, 2, 3, 4].map((k) => Number((m.rent * (1 + (m.trend < 0 ? 0.009 : 0.002) * k)).toFixed(2)));
  return { vac, rent, fv, fr };
}

export function render(el, ctx) {
  const { store } = ctx;
  let name = ctx.params?.[0] ? decodeURIComponent(ctx.params[0]) : (store.state.active && compsOf(store.state, setOf(store.state, store.state.active))[0]?.submarket) || 'Riverside';
  if (!marketOf(name)) name = 'Riverside';
  function draw() {
    const s = store.state;
    const m = marketOf(name); const sr = series(m);
    const set = s.active && setOf(s, s.active); const sc = set ? compsOf(s, set) : [];
    const av = sc.length ? averages(sc) : null;
    setHTML(el, html`<div class="qc-market">
      <div class="qc-tabs" role="group" aria-label="Submarket">${SUBMARKETS.map((x) => html`<button type="button" class="btn btn-sm" data-sm="${x.name}" aria-pressed="${x.name === name}">${x.name}</button>`)}</div>
      <div class="kpis" data-stats>
        <div class="kpi" data-kpi="Vacancy"><span class="label">Vacancy</span><span class="kpi-value num">${m.vacancy.toFixed(1)}%</span><div class="t-xs muted">${m.trend > 0 ? 'rising' : m.trend < 0 ? 'falling' : 'flat'} over the year</div></div>
        <div class="kpi" data-kpi="Asking rent"><span class="label">Asking rent</span><span class="kpi-value num">${psf(m.rent)}</span><div class="t-xs muted">per sf per year, full service</div></div>
        <div class="kpi"><span class="label">Net absorption, last quarter</span><span class="kpi-value num">${m.absorption > 0 ? '+' : '−'}${sfm(Math.abs(m.absorption))}</span></div>
        <div class="kpi"><span class="label">Under construction</span><span class="kpi-value num">${m.building ? sfm(m.building) : 'none'}</span></div>
      </div>
      ${av ? html`<p class="qc-vs" data-vs>Your set <strong>${set.name}</strong>: ${psf(av.rent)} average signed rent, <strong>${Math.abs(((av.rent - m.rent) / m.rent) * 100).toFixed(1)}% ${av.rent >= m.rent ? 'above' : 'below'}</strong> the ${name} asking average. Net effective ${psf(av.ner)}.</p>` : ''}
      <div class="qc-charts">
        <section class="panel"><div class="panel-head"><strong class="t-sm">Vacancy, %</strong><span class="t-xs muted">last 4 quarters are a simulated forecast</span></div><div class="panel-body">
          ${lineChart({ series: [{ values: [...sr.vac, ...sr.fv], label: 'Forecast', cls: 'series-2 qc-dash' }, { values: sr.vac, label: 'Vacancy', cls: 'series' }], labels: QUARTERS, height: 200, title: `${name} vacancy by quarter: ${sr.vac.map((v, i) => `${QUARTERS[i]} ${v}%`).join(', ')}. Forecast: ${sr.fv.map((v, i) => `${QUARTERS[12 + i]} ${v}%`).join(', ')}.` })}</div></section>
        <section class="panel"><div class="panel-head"><strong class="t-sm">Asking rent, $/sf/yr</strong><span class="t-xs muted">last 4 quarters are a simulated forecast</span></div><div class="panel-body">
          ${lineChart({ series: [{ values: [...sr.rent, ...sr.fr], label: 'Forecast', cls: 'series-2 qc-dash' }, { values: sr.rent, label: 'Asking rent', cls: 'series' }], labels: QUARTERS, height: 200, title: `${name} asking rent by quarter: ${sr.rent.map((v, i) => `${QUARTERS[i]} $${v}`).join(', ')}. Forecast: ${sr.fr.map((v, i) => `${QUARTERS[12 + i]} $${v}`).join(', ')}.` })}</div></section>
      </div>
      <div class="table-wrap"><table class="table cards" data-all><caption class="t-sm" style="text-align:left;font-weight:700;padding-bottom:.4rem">All submarkets this quarter</caption>
        <thead><tr><th scope="col">Submarket</th><th scope="col" class="r">Vacancy</th><th scope="col" class="r">Asking rent</th><th scope="col" class="r">Net absorption</th><th scope="col" class="r">Under construction</th><th scope="col" class="r">Lease comps, 12 months</th></tr></thead>
        <tbody>${SUBMARKETS.map((x) => html`<tr data-sub="${x.name}" data-on="${x.name === name}"><th scope="row" data-label="Submarket">${x.name}</th><td class="r num" data-label="Vacancy">${x.vacancy.toFixed(1)}%</td><td class="r num" data-label="Asking rent">${psf(x.rent)}</td>
          <td class="r num" data-label="Net absorption">${x.absorption > 0 ? '+' : '−'}${sfm(Math.abs(x.absorption))}</td><td class="r num" data-label="Under construction">${x.building ? sfm(x.building) : '—'}</td>
          <td class="r num" data-label="Lease comps, 12 months">${s.comps.filter((c) => c.submarket === x.name && Date.now() - new Date(c.signed) < 365 * 864e5).length}</td></tr>`)}</tbody></table></div>
      <p class="t-xs muted">Fictional market. Forecasts are simulated from the recent trend and are not advice.</p>
    </div>`);
  }
  const offs = [
    on(el, 'click', '[data-sm]', (_e, b) => { name = b.dataset.sm; draw(); $(`[data-sm="${name}"]`, el)?.focus(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
