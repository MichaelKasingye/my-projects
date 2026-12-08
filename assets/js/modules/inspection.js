// inspection: defects pinned on a plan drawing, a checklist and sign-off.
import { html, setHTML, $, on, icon } from '../core/utils.js';
import { renderFields, validate, readForm, showErrors } from '../core/form-validation.js';

/**
 * o.collection pins: {id, x, y, level, title, status, ...}; o.plan(level, ctx) -> SafeHTML drawn inside viewBox W x H
 * o.levels: string[]; o.fields: FieldDef[] for a new pin; o.tones: status -> tone; o.statuses: string[]
 * o.checklist?: {collection, title}; o.signoff?: {label, when(state), run(ctx)}
 * o.filterFn?(pin, ctx) -> boolean; o.build?(pin, ctx) -> pin (derive fields from the position before saving)
 * o.statusesFor?(pin, ctx) -> statuses this user may set; o.actions?: [{label, primary?, when?(pin, ctx), run(pin, ctx)}]
 * o.detailFields?: [{key, label, render?(pin)}]; o.pinLabel?(pin, i) -> accessible name; o.setStatus?(pin, status, ctx) replaces the generic update
 */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const W = o.width || 800; const H = o.height || 500;
  let level = ctx.query?.get('level') || o.levels?.[0] || '';
  let selected = ctx.params?.[0] || null;
  let placing = false;
  const all = () => (store.state[o.collection] || []).filter((p) => !o.filterFn || o.filterFn(p, ctx));
  const pins = () => all().filter((p) => !o.levels || p.level === level);
  const start = selected && all().find((p) => p.id === selected);
  if (start && o.levels) level = start.level;
  else if (selected && !start) selected = null;

  function draw() {
    const list = pins();
    const checklist = o.checklist ? store.state[o.checklist.collection] || [] : [];
    setHTML(el, html`
      <div class="flex flex-wrap items-center gap-3" style="margin-bottom:var(--gap)">
        ${o.levels ? html`<label class="label" for="ins-level">${o.levelLabel || 'Level'}</label>
          <select class="select" id="ins-level" data-level style="width:auto">${o.levels.map((l) => html`<option ${l === level ? html`selected` : ''}>${l}</option>`)}</select>` : ''}
        <button type="button" class="btn ${placing ? 'btn-primary' : ''}" data-place aria-pressed="${placing}">${icon('map-pin', 'icon-sm')} ${placing ? 'Click the plan to place the pin' : (o.addLabel || 'Add pin')}</button>
        <span class="t-sm muted">${list.length} on this ${o.levels ? (o.levelLabel || 'level').toLowerCase() : 'plan'}</span>
      </div>
      <div class="ins-grid">
        <div class="panel" style="min-width:0;overflow:hidden">
          <svg class="map-svg" viewBox="0 0 ${W} ${H}" data-plan role="group" aria-label="${o.ariaLabel || 'Plan'}" style="cursor:${placing ? 'crosshair' : 'default'};background:var(--brand-surface)">
            ${o.plan(level, ctx)}
            ${list.map((p, i) => html`<g class="map-asset" data-pin="${p.id}" tabindex="0" role="button" aria-label="${o.pinLabel ? o.pinLabel(p, i) : `${p.title}, ${p.status}`}" aria-pressed="${p.id === selected}" transform="translate(${p.x},${p.y})">
              <g class="ins-pin-shape"><path d="M0,0 C-9,-12 -9,-22 0,-24 C9,-22 9,-12 0,0 Z" fill="${`var(--status-${(o.tones || {})[p.status] || 'info'})`}" stroke="var(--brand-surface)" stroke-width="2"/>
              <text y="-12" text-anchor="middle" style="font-size:10px;font-weight:700;fill:#fff">${i + 1}</text></g></g>`)}
          </svg>
        </div>
        <div class="grid gap-4">
          <section class="panel" data-pin-detail aria-live="polite"></section>
          <section class="panel"><div class="panel-head"><strong class="t-sm">${o.listTitle || 'Pins'}</strong></div>
            <ol style="margin:0;padding:0;list-style:none">${list.map((p, i) => html`<li style="border-top:1px solid var(--brand-border)">
              <button type="button" class="nav-link" style="width:100%;border-radius:0" data-pick="${p.id}"><span class="num">${i + 1}</span>
              <span style="flex:1;text-align:left;font-weight:400">${p.title}</span><span class="chip" data-tone="${(o.tones || {})[p.status] || ''}">${p.status}</span></button></li>`)}</ol></section>
          ${o.checklist ? html`<section class="panel"><div class="panel-head"><strong class="t-sm">${o.checklist.title || 'Checklist'}</strong>
            <span class="t-xs muted">${checklist.filter((c) => c.done).length}/${checklist.length}</span></div>
            <div class="panel-body" style="display:grid;gap:.5rem">${checklist.map((c) => html`<label class="check"><input type="checkbox" data-check="${c.id}" ${c.done ? html`checked` : ''}> ${c.label}</label>`)}</div></section>` : ''}
          ${o.signoff ? html`<button type="button" class="btn btn-primary" data-signoff ${o.signoff.when(store.state, level) ? '' : html`disabled`}>${o.signoff.label}</button>
            <p class="t-xs muted">${o.signoff.hint || ''}</p>` : ''}
        </div>
      </div>`);
    drawDetail();
  }

  function drawDetail() {
    const box = $('[data-pin-detail]', el);
    const p = all().find((x) => x.id === selected);
    if (!p) { setHTML(box, html`<div class="panel-body t-sm muted">Select a pin to see details, or add one.</div>`); return; }
    const statuses = o.statuses || ['Open', 'Fixed', 'Verified'];
    const allowed = o.statusesFor ? o.statusesFor(p, ctx) : statuses;
    const acts = (o.actions || []).filter((a) => !a.when || a.when(p, ctx));
    setHTML(box, html`<div class="panel-head"><strong>${p.title}</strong><span class="t-xs muted">${p.id}</span></div>
      <div class="panel-body"><dl class="kv">${(o.detailFields || o.fields).map((f) => html`<dt>${f.label}</dt><dd>${f.render ? f.render(p, ctx) : (p[f.key] === '' || p[f.key] == null ? '—' : p[f.key])}</dd>`)}</dl>
      <div class="flex flex-wrap gap-2" style="margin-top:1rem" role="group" aria-label="Status">${statuses.map((s) => html`<button type="button" class="btn btn-sm ${s === p.status ? 'btn-primary' : ''}" data-status="${s}" aria-pressed="${s === p.status}" ${s !== p.status && !allowed.includes(s) ? html`disabled` : ''}>${s}</button>`)}</div>
      ${acts.length ? html`<div class="flex flex-wrap gap-2" style="margin-top:.75rem">${acts.map((a, i) => html`<button type="button" class="btn btn-sm ${a.primary ? 'btn-primary' : ''}" data-pin-action="${i}">${a.label}</button>`)}</div>` : ''}</div>`);
  }

  // o.places?(level, ctx) -> [{label, x, y}]: a keyboard user picks where the pin goes from this list (Batch 3 review)
  // o.placeError?(x, y, level, ctx) -> message when a spot cannot take a pin (outside the building, say)
  function addAt(x, y, keyboard = false) {
    const fid = 'pin-new';
    const err = !keyboard && o.placeError ? o.placeError(x, y, level, ctx) : '';
    if (err) { ctx.toast(err); return; }
    const places = keyboard && o.places ? o.places(level, ctx) : null;
    const fields = places ? [{ key: '__place', label: o.placeLabel || 'Where on the plan', type: 'select', required: true, options: [{ value: '', label: 'Choose a place' }, ...places.map((q, i) => ({ value: String(i), label: q.label }))] }, ...o.fields] : o.fields;
    ctx.openDialog({
      title: o.addTitle || 'New pin',
      label: 'pin',
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div style="display:grid;gap:.9rem">${renderFields(fid, fields, o.defaults ? o.defaults(ctx) : {})}</div></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save pin</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        form.querySelector('input, select')?.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const vals = readForm(form, fields);
          if (!showErrors(form, validate(fields, vals), fid)) return;
          if (places) { const q = places[Number(vals.__place)]; x = q.x; y = q.y; delete vals.__place; }
          const base = { ...vals, x: Math.round(x), y: Math.round(y), level, status: (o.statuses || ['Open'])[0], at: new Date().toISOString() };
          const rec = o.build ? o.build(base, ctx) : base;
          const res = store.dispatch('record:create', { collection: o.collection, record: rec, prefix: o.prefix || 'PIN', label: o.label || 'pin', log: o.log ? o.log(rec) : `Pinned "${rec.title}" on ${level || 'the plan'}` });
          selected = store.state[o.collection][0].id;
          placing = false;
          dlg.close();
          draw();
          ctx.toast(o.toast ? o.toast(rec) : 'Pin added');
          return res;
        });
      },
    });
  }

  const refocus = (sel) => el.querySelector(sel)?.focus();
  const offs = [
    on(el, 'change', '[data-level]', (e, s) => { level = s.value; selected = null; draw(); }),
    on(el, 'click', '[data-place]', () => {
      placing = !placing; draw();
      if (placing) ctx.toast(o.places ? 'Click a spot on the plan, or press Enter again to choose the place from a list.' : 'Click a spot on the plan. Keyboard: press Enter again to place a pin in its centre.');
    }),
    on(el, 'click', '[data-plan]', (e, svg) => {
      if (!placing || e.target.closest('[data-pin]')) return;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      addAt(p.x, p.y);
    }),
    on(el, 'keydown', '[data-place]', (e) => { if (e.key === 'Enter' && placing) { e.preventDefault(); addAt(W / 2, H / 2, true); } }),
    on(el, 'click', '[data-pin]', (e, g) => { if (!placing) { selected = g.dataset.pin; draw(); } }),
    on(el, 'keydown', '[data-pin]', (e, g) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selected = g.dataset.pin; draw(); refocus(`[data-pin="${CSS.escape(selected)}"]`); } }),
    on(el, 'click', '[data-pick]', (e, b) => { selected = b.dataset.pick; draw(); refocus(`[data-pick="${CSS.escape(selected)}"]`); }),
    on(el, 'click', '[data-pin-action]', (e, b) => {
      const p = all().find((x) => x.id === selected);
      const acts = (o.actions || []).filter((a) => !a.when || a.when(p, ctx));
      acts[Number(b.dataset.pinAction)]?.run(p, ctx);
    }),
    on(el, 'click', '[data-status]', (e, b) => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      if (o.setStatus) { o.setStatus(all().find((x) => x.id === selected), b.dataset.status, ctx); return; }
      store.dispatch('record:update', { collection: o.collection, id: selected, patch: { status: b.dataset.status }, label: o.label || 'pin', event: `pin:${b.dataset.status.toLowerCase()}` });
      ctx.toast(`Marked ${b.dataset.status}`);
    }),
    on(el, 'change', '[data-check]', (e, c) => {
      const item = store.state[o.checklist.collection].find((x) => x.id === c.dataset.check);
      item.done = c.checked;
      store.dispatch('checklist:toggle', { log: `${c.checked ? 'Checked' : 'Unchecked'}: ${item.label}` });
    }),
    on(el, 'click', '[data-signoff]', () => o.signoff.run(ctx, level)),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
