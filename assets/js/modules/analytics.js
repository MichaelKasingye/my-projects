// analytics: KPI tiles and charts computed from the product's live demo state.
import { html, setHTML } from '../core/utils.js';

/**
 * o.kpis(state, ctx) -> [{label, value, delta?, deltaDir?: 'up'|'down', good?: boolean (colours the delta; defaults to deltaDir up), note?, tone?}]
 * o.charts(state, ctx) -> [{title, svg: SafeHTML, wide?: boolean, note?}]
 * o.below?(state, ctx) -> SafeHTML
 */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  function draw() {
    const s = store.state;
    const kpis = o.kpis ? o.kpis(s, ctx) : [];
    const charts = o.charts ? o.charts(s, ctx) : [];
    setHTML(el, html`
      ${o.above ? o.above(s, ctx) : ''}
      ${kpis.length ? html`<div class="kpis" style="margin-bottom:var(--gap)" data-kpis>${kpis.map((k) => html`<div class="kpi" data-kpi="${k.label}">
        <span class="label">${k.label}</span><span class="kpi-value" style="${k.tone ? `color:var(--status-${k.tone})` : ''}">${k.value}</span>
        ${k.delta ? html`<div class="${(k.good ?? k.deltaDir !== 'down') ? 'delta-up' : 'delta-down'}">${k.delta}</div>` : ''}
        ${k.note ? html`<div class="t-xs muted">${k.note}</div>` : ''}</div>`)}</div>` : ''}
      <div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))">
        ${charts.map((c) => html`<section class="panel" style="${c.wide ? 'grid-column:1/-1' : ''}">
          <div class="panel-head"><strong class="t-sm">${c.title}</strong>${c.note ? html`<span class="t-xs muted">${c.note}</span>` : ''}</div>
          <div class="panel-body">${c.svg}</div></section>`)}
      </div>
      ${o.below ? html`<div style="margin-top:var(--gap)">${o.below(s, ctx)}</div>` : ''}
      ${o.illustrative !== false ? html`<p class="t-xs muted" style="margin-top:var(--gap)">Figures are computed from the demo's fictional data and are illustrative.</p>` : ''}`);
    o.afterDraw?.(el, ctx);
  }
  const off = store.subscribe(draw);
  draw();
  return () => off();
}
