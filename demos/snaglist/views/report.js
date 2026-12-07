// Report (custom): the handover report for one level or the whole building: totals, closed share, the level plan with
// pins, and each flat or common area with its snags and whether it is ready to hand over.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { PROJECT, LEVELS, ROOMS, TONES, visible, levelNo, isSub, MY_TRADE, daysToHandover } from '../store.js';
import { planDrawing } from './shared.js';

const ORDER = (lv) => [...ROOMS.map((r) => `Apt ${levelNo(lv)}.${r.n}`), `Level ${levelNo(lv)} corridor`, 'Stair core'];

export function render(el, ctx) {
  const { store } = ctx;
  let level = ctx.query?.get('level') || 'Level 2';

  function draw() {
    const all = visible(store.state, ctx);
    const list = level === 'All levels' ? all : all.filter((x) => x.level === level);
    const levels = level === 'All levels' ? LEVELS : [level];
    const count = (st) => list.filter((x) => x.status === st).length;
    const closed = list.length ? Math.round((count('Verified') / list.length) * 100) : 100;
    const areas = levels.flatMap((lv) => ORDER(lv).map((loc) => ({ lv, loc, items: list.filter((x) => x.level === lv && x.location === loc) }))).filter((a) => a.items.length);
    const ready = areas.filter((a) => a.items.every((x) => x.status === 'Verified')).length;
    setHTML(el, html`<div class="sn-report">
      <div class="flex flex-wrap items-end gap-3 sn-report-bar">
        <div class="field"><label class="label" for="sn-rlevel">Report for</label>
          <select class="select" id="sn-rlevel" data-rlevel style="width:auto">${['All levels', ...LEVELS].map((l) => html`<option ${l === level ? html`selected` : ''}>${l}</option>`)}</select></div>
        <button type="button" class="btn" data-print style="margin-left:auto">Print or save as PDF</button>
      </div>
      <article class="panel sn-doc" aria-labelledby="sn-doc-h">
        <header class="sn-doc-head"><div><p class="label">Handover snagging report</p><h2 id="sn-doc-h" class="h3">${PROJECT.name}, ${level === 'All levels' ? 'all levels' : level}</h2>
          <p class="t-sm muted">${PROJECT.contractor} for ${PROJECT.client} · issued ${fmt.date(new Date())} · handover ${fmt.date(PROJECT.handover)}, in ${daysToHandover()} days${isSub(ctx) ? ` · ${MY_TRADE} only` : ''}</p></div></header>
        <dl class="sn-sum" data-summary>
          <div><dt>Snags</dt><dd class="num">${list.length}</dd></div>
          <div><dt>Open</dt><dd class="num" data-open>${count('Open')}</dd></div>
          <div><dt>Fixed, to check</dt><dd class="num">${count('Fixed')}</dd></div>
          <div><dt>Verified</dt><dd class="num">${count('Verified')}</dd></div>
          <div><dt>Closed</dt><dd class="num" data-closed>${closed}%</dd></div>
          <div><dt>Areas ready</dt><dd class="num">${ready} of ${areas.length}</dd></div>
        </dl>
        ${levels.length === 1 ? html`<svg class="sn-report-plan" viewBox="0 0 800 500" role="img" aria-label="${level} plan with ${list.length} snag pins">${planDrawing(level)}
          ${list.map((x) => html`<g transform="translate(${x.x},${x.y})"><circle r="7" class="sn-dot" data-tone="${TONES[x.status]}"/></g>`)}</svg>` : ''}
        ${areas.map((a) => html`<section class="sn-area" data-area="${a.loc}"><h3 class="h4">${a.loc}${levels.length > 1 && !a.loc.startsWith('Apt') && !a.loc.includes('Level') ? `, ${a.lv}` : ''}
            ${a.items.every((x) => x.status === 'Verified') ? html`<span class="chip" data-tone="ok">Ready</span>` : html`<span class="chip" data-tone="warn">${a.items.filter((x) => x.status !== 'Verified').length} to close</span>`}</h3>
          <div class="table-wrap"><table class="table cards sn-rtable"><caption class="sr-only">Snags in ${a.loc}</caption><thead><tr><th scope="col">Ref</th><th scope="col">Defect</th><th scope="col">Trade</th><th scope="col">Raised</th><th scope="col">Status</th></tr></thead>
            <tbody>${a.items.map((x) => html`<tr data-ref="${x.id}"><td class="num" data-label="Ref">${x.id}</td><td data-label="Defect">${x.title}${x.where ? html`<span class="muted">, ${x.where}</span>` : ''}</td><td data-label="Trade">${x.trade || 'Unassigned'}</td><td class="num" data-label="Raised">${fmt.dateShort(x.at)}</td><td data-label="Status"><span class="chip" data-tone="${TONES[x.status]}">${x.status}</span></td></tr>`)}</tbody></table></div></section>`)}
        ${areas.length ? '' : html`<p class="panel-body t-sm muted">No snags recorded for ${level}.</p>`}
        <p class="t-xs muted sn-foot">Only areas with snags are listed. An area is ready for handover when every snag in it is verified by the site manager.</p>
      </article></div>`);
  }
  const offs = [
    on(el, 'change', '[data-rlevel]', (_e, s) => { level = s.value; draw(); $('[data-rlevel]', el)?.focus(); }),
    on(el, 'click', '[data-print]', () => window.print()),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
