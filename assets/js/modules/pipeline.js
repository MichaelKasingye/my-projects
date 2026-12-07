// pipeline: kanban stages. Cards move by drag and drop or with the keyboard-accessible arrow buttons.
import { html, setHTML, on, icon } from '../core/utils.js';

export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const stageKey = o.stageKey || 'stage';
  const idField = o.idField || 'id';
  let dragId = null;
  const items = () => (store.state[o.collection] || []).filter((r) => !o.filterFn || o.filterFn(r, ctx));

  function move(id, to) {
    const r = items().find((x) => String(x[idField]) === String(id));
    if (!r || r[stageKey] === to) return;
    const err = o.guard ? o.guard(r, to, ctx) : null;
    if (err) { ctx.toast(err, { tone: 'danger' }); return; }
    const from = r[stageKey];
    if (o.onMove) { if (o.onMove(r, from, to, ctx) === false) return; } // false: onMove finishes the move itself (for example after a dialog)
    else store.dispatch('record:update', {
      collection: o.collection, id, idField, patch: { [stageKey]: to, ...(o.patchOnMove ? o.patchOnMove(r, to) : {}) },
      label: o.label || 'card', event: o.event ? o.event(to) : undefined,
      log: o.moveLog ? o.moveLog(r, from, to) : `${o.titleOf ? o.titleOf(r) : r[idField]} moved from ${from} to ${to}`,
    });
    ctx.toast(`${o.titleOf ? o.titleOf(r) : r[idField]} → ${to}`);
    requestAnimationFrame(() => el.querySelector(`[data-card="${CSS.escape(String(id))}"] [data-move]`)?.focus());
  }

  function draw() {
    const list = items();
    setHTML(el, html`
      ${o.header ? o.header(list, ctx) : ''}
      <p class="t-xs muted" style="margin-bottom:.6rem">Drag cards between columns, or use the arrow buttons on each card.</p>
      <div class="board" role="list" aria-label="${o.ariaLabel || 'Pipeline'}">
        ${o.stages.map((s, si) => {
          const cards = list.filter((r) => r[stageKey] === s);
          return html`<section class="lane" data-lane="${s}" role="listitem" aria-label="${s}, ${cards.length} items">
            <div class="lane-head"><span class="label">${s}</span><span class="t-xs muted num">${cards.length}${o.laneTotal ? html` · ${o.laneTotal(cards)}` : ''}</span></div>
            <div class="lane-body">${cards.length ? cards.map((r) => html`<article class="card" draggable="true" data-card="${r[idField]}">
              <button type="button" class="link-btn t-sm" style="text-decoration:none;color:var(--brand-text);font-weight:700;text-align:left" data-open="${r[idField]}">${o.titleOf ? o.titleOf(r) : r[idField]}</button>
              ${o.meta ? html`<div class="t-xs muted" style="margin-top:.3rem">${o.meta(r, ctx)}</div>` : ''}
              <div class="flex gap-1" style="margin-top:.5rem;justify-content:flex-end">
                <button type="button" class="btn btn-sm btn-icon" data-move="${r[idField]}" data-to="${o.stages[si - 1] || ''}" ${si === 0 ? html`disabled` : ''} aria-label="Move ${o.titleOf ? o.titleOf(r) : r[idField]} to ${o.stages[si - 1] || 'previous stage'}">${icon('chevron-left', 'icon-sm')}</button>
                <button type="button" class="btn btn-sm btn-icon" data-move="${r[idField]}" data-to="${o.stages[si + 1] || ''}" ${si === o.stages.length - 1 ? html`disabled` : ''} aria-label="Move ${o.titleOf ? o.titleOf(r) : r[idField]} to ${o.stages[si + 1] || 'next stage'}">${icon('chevron-right', 'icon-sm')}</button>
              </div></article>`) : html`<p class="t-xs muted" style="padding:.5rem">Nothing here.</p>`}</div></section>`;
        })}
      </div>`);
  }

  function openCard(id) {
    const r = items().find((x) => String(x[idField]) === String(id));
    if (!r || !o.detail) return;
    ctx.openDrawer({
      title: o.titleOf ? o.titleOf(r) : String(id),
      body: html`<p style="margin-bottom:1rem"><span class="chip" data-tone="brand">${r[stageKey]}</span></p>${o.detail(r, ctx)}`,
      actions: html`<label class="label" for="pl-stage" style="align-self:center">Move to</label>
        <select class="select" id="pl-stage" style="width:auto">${o.stages.map((s) => html`<option ${s === r[stageKey] ? html`selected` : ''}>${s}</option>`)}</select>
        <button type="button" class="btn btn-primary" data-apply>Move</button>`,
      onMount: (dlg) => dlg.querySelector('[data-apply]').addEventListener('click', () => { move(id, dlg.querySelector('#pl-stage').value); dlg.close(); }),
    });
  }

  const offs = [
    on(el, 'click', '[data-move]', (e, b) => { if (b.dataset.to) move(b.dataset.move, b.dataset.to); }),
    on(el, 'click', '[data-open]', (e, b) => openCard(b.dataset.open)),
    on(el, 'dragstart', '[data-card]', (e, c) => { dragId = c.dataset.card; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); }),
    on(el, 'dragover', '[data-lane]', (e, l) => { e.preventDefault(); l.dataset.over = 'true'; }),
    on(el, 'dragleave', '[data-lane]', (e, l) => { l.dataset.over = 'false'; }),
    on(el, 'drop', '[data-lane]', (e, l) => { e.preventDefault(); l.dataset.over = 'false'; if (dragId) move(dragId, l.dataset.lane); dragId = null; }),
    store.subscribe(draw),
  ];
  draw();
  if (ctx.params?.[0]) openCard(ctx.params[0]);
  return () => offs.forEach((f) => f());
}
