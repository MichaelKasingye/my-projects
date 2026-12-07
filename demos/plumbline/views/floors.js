// Floors (custom): a heatmap of every floor and element, actual completion from the latest processed capture against the
// plan at that capture's date, with a detail panel that forecasts slip, names the trade held up, and raises a delay.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { FLOORS, ELEMENTS, cell, pending, elementOf, openDelay, slipDays, delayTitle } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  let mode = 'actual';
  const pick = (s) => {
    const p = ctx.params?.[0];
    if (p && p.includes(':')) { const [f, k] = p.split(':'); return { f: Number(f), k }; }
    const floors = p && /^L?\d$/.test(p) ? [Number(p.replace('L', ''))] : FLOORS;
    const worst = floors.flatMap((f) => ELEMENTS.map((e) => cell(s, f, e.key))).sort((a, b) => b.gap - a.gap)[0];
    return { f: worst.floor, k: worst.key };
  };
  let sel = pick(store.state);

  function draw() {
    const s = store.state;
    const c = cell(s, sel.f, sel.k);
    const e = elementOf(sel.k);
    const d = openDelay(s, sel.f, sel.k);
    const nx = e.next ? elementOf(e.next) : null;
    const all = FLOORS.flatMap((f) => ELEMENTS.map((x) => cell(s, f, x.key)));
    const count = (st) => all.filter((x) => x.status === st).length;
    setHTML(el, html`<div class="pl-floors">
      <div class="pl-bar">
        <div class="pl-seg" role="group" aria-label="Cell shows">
          <button type="button" class="btn btn-sm" data-mode="actual" aria-pressed="${mode === 'actual'}">Actual %</button>
          <button type="button" class="btn btn-sm" data-mode="gap" aria-pressed="${mode === 'gap'}">Points behind plan</button></div>
        <ul class="pl-legend" aria-label="Legend">${['Done', 'On track', 'Slight lag', 'Behind', 'Not started'].map((st) => html`<li><i data-st="${st}"></i>${st} <span class="num muted">${count(st)}</span></li>`)}</ul>
      </div>
      <div class="pl-grid">
        <div class="table-wrap"><table class="pl-heat" data-heat><caption class="sr-only">Completion by floor and element. Each cell is a button that opens its detail.</caption>
          <thead><tr><th scope="col">Floor</th>${ELEMENTS.map((x) => html`<th scope="col">${x.name}</th>`)}</tr></thead>
          <tbody>${FLOORS.map((f) => {
            const cap = cell(s, f, 'framing').cap;
            const waiting = pending(s, f);
            return html`<tr data-floor="${f}"><th scope="row"><span class="pl-lv">L${f}</span><span class="t-xs muted">${fmt.ago(cap.at)}</span>
              ${waiting ? html`<a class="pl-new t-xs" href="#/captures/${waiting.id}">New capture</a>` : ''}</th>
              ${ELEMENTS.map((x) => {
                const k = cell(s, f, x.key);
                return html`<td><button type="button" class="pl-cell" data-cell="${f}:${x.key}" data-st="${k.status}" aria-pressed="${sel.f === f && sel.k === x.key}"
                  aria-label="Level ${f} ${x.name}: ${k.actual}% done, ${k.planned}% planned, ${k.status}">
                  <span class="num pl-big">${mode === 'actual' ? `${k.actual}%` : (k.gap > 0 ? `−${k.gap}` : k.gap < 0 ? `+${-k.gap}` : '0')}</span>
                  <span class="t-xs pl-plan">plan ${k.planned}</span>${openDelay(s, f, x.key) ? html`<span class="pl-flag" aria-hidden="true">!</span>` : ''}</button></td>`;
              })}</tr>`;
          })}</tbody></table></div>
        <aside class="panel pl-detail" aria-labelledby="pl-d-h" data-detail>
          <div class="panel-head"><h2 class="h4" id="pl-d-h">Level ${c.floor} · ${e.name}</h2><span class="pl-chip" data-st="${c.status}">${c.status}</span></div>
          <div class="panel-body">
            <div class="pl-pair"><div><span class="label">Actual</span><strong class="num" data-actual>${c.actual}%</strong></div><div><span class="label">Planned</span><strong class="num">${c.planned}%</strong></div><div><span class="label">Gap</span><strong class="num">${c.gap > 0 ? `${c.gap} pts` : 'none'}</strong></div></div>
            <div class="pl-track" role="img" aria-label="${c.actual}% done against ${c.planned}% planned"><i class="a" style="width:${c.actual}%"></i><i class="p" style="left:${c.planned}%"></i></div>
            <dl class="kv">
              <dt>Trade</dt><dd>${e.trade}</dd>
              <dt>Measured</dt><dd>${c.cap.id}, ${fmt.dateShort(c.cap.at)} · ${c.cap.photos.toLocaleString('en-US')} photos</dd>
              ${c.gap > 3 ? html`<dt>Forecast</dt><dd data-forecast>${slipDays(c.floor, c.key, c.gap)} days late at the planned rate${nx ? html`; holds up ${nx.name} on Level ${c.floor}` : ''}</dd>` : ''}
            </dl>
            ${d ? html`<p class="t-sm" style="margin-top:1rem"><a href="#/delays/${d.id}">${d.id}</a> is open for this, ${d.stage.toLowerCase()}.</p>`
              : c.status === 'Behind' || c.status === 'Slight lag' ? html`<button type="button" class="btn btn-primary" data-raise style="margin-top:1rem;width:100%">Raise delay for ${delayTitle({ floor: c.floor, element: c.key })}</button>` : ''}
            <p class="t-xs muted" style="margin-top:1rem">Completion is read from site photos by a simulated model. Forecasts assume the trade returns to its planned rate.</p>
          </div></aside>
      </div></div>`);
  }

  const offs = [
    on(el, 'click', '[data-cell]', (_e, b) => { const [f, k] = b.dataset.cell.split(':'); sel = { f: Number(f), k }; draw(); $(`[data-cell="${f}:${k}"]`, el)?.focus(); }),
    on(el, 'keydown', '[data-cell]', (ev, b) => {
      const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key];
      if (!mv) return;
      ev.preventDefault();
      const [f, k] = b.dataset.cell.split(':');
      const fi = Math.min(FLOORS.length - 1, Math.max(0, FLOORS.indexOf(Number(f)) + mv[0]));
      const ki = Math.min(ELEMENTS.length - 1, Math.max(0, ELEMENTS.findIndex((x) => x.key === k) + mv[1]));
      $(`[data-cell="${FLOORS[fi]}:${ELEMENTS[ki].key}"]`, el)?.focus();
    }),
    on(el, 'click', '[data-mode]', (_e, b) => { mode = b.dataset.mode; draw(); $(`[data-mode="${mode}"]`, el)?.focus(); }),
    on(el, 'click', '[data-raise]', async () => {
      const t = delayTitle({ floor: sel.f, element: sel.k });
      if (!(await ctx.confirmDialog(`Raise delay: ${t}`, `${elementOf(sel.k).trade} is ${cell(store.state, sel.f, sel.k).gap} points behind plan. The delay goes to Flagged on the Delays board.`, 'Raise delay'))) return;
      store.dispatch('delay:raise', { floor: sel.f, element: sel.k });
      ctx.toast(`Delay raised for ${t}`);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
