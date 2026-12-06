// builder: visual configuration of an ordered list of steps or elements, with a live preview drawn by the product.
import { html, setHTML, $, on, icon } from '../core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../core/form-validation.js';

/**
 * o.collection: list of documents {id, name, status?, steps: [{id, type, ...params}]}
 * o.stepTypes: [{type, label, icon, fields: FieldDef[], describe(step) -> string, defaults?}]
 * o.preview(doc, ctx) -> SafeHTML; o.toolbar?(doc, ctx) -> [{label, run(doc, ctx), primary?}]
 */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const docs = () => store.state[o.collection] || [];
  let current = ctx.params?.[0] || o.initial || docs()[0]?.id;

  function draw() {
    const doc = docs().find((d) => d.id === current) || docs()[0];
    if (!doc) { setHTML(el, html`<div class="empty"><strong>Nothing to configure</strong></div>`); return; }
    current = doc.id;
    const tools = o.toolbar ? o.toolbar(doc, ctx) : [];
    setHTML(el, html`
      <div class="flex flex-wrap items-center gap-3" style="margin-bottom:var(--gap)">
        ${docs().length > 1 ? html`<label class="label" for="bld-doc">${o.docLabel || 'Open'}</label>
          <select class="select" id="bld-doc" data-doc style="width:auto">${docs().map((d) => html`<option value="${d.id}" ${d.id === doc.id ? html`selected` : ''}>${d.name}</option>`)}</select>` : html`<strong>${doc.name}</strong>`}
        ${doc.status ? html`<span class="chip" data-tone="${doc.status === 'Live' ? 'ok' : 'warn'}">${doc.status}</span>` : ''}
        <span style="margin-left:auto" class="flex gap-2">${tools.map((t, i) => html`<button type="button" class="btn ${t.primary ? 'btn-primary' : ''}" data-tool="${i}">${t.label}</button>`)}</span>
      </div>
      <div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));align-items:start">
        <section class="panel">
          <div class="panel-head"><strong class="t-sm">${o.stepsTitle || 'Steps'}</strong><span class="t-xs muted">${doc.steps.length}</span></div>
          <ol style="list-style:none;margin:0;padding:0" data-steps>
            ${doc.steps.map((s, i) => {
              const tdef = o.stepTypes.find((t) => t.type === s.type);
              return html`<li style="border-top:1px solid var(--brand-border);padding:.6rem var(--cell-x);display:flex;gap:.6rem;align-items:center" data-step="${s.id}">
                <span class="avatar" aria-hidden="true">${icon(tdef?.icon || 'square', 'icon-sm')}</span>
                <span style="flex:1;min-width:0"><strong class="t-sm">${i + 1}. ${tdef?.label || s.type}</strong><br><span class="t-xs muted">${tdef?.describe ? tdef.describe(s) : ''}</span></span>
                <button type="button" class="btn btn-sm btn-icon" data-up="${i}" aria-label="Move step ${i + 1} up" ${i === 0 ? html`disabled` : ''}>${icon('chevron-up', 'icon-sm')}</button>
                <button type="button" class="btn btn-sm btn-icon" data-down="${i}" aria-label="Move step ${i + 1} down" ${i === doc.steps.length - 1 ? html`disabled` : ''}>${icon('chevron-down', 'icon-sm')}</button>
                <button type="button" class="btn btn-sm btn-icon" data-edit="${i}" aria-label="Edit step ${i + 1}">${icon('pencil', 'icon-sm')}</button>
                <button type="button" class="btn btn-sm btn-icon" data-del="${i}" aria-label="Remove step ${i + 1}">${icon('trash-2', 'icon-sm')}</button></li>`;
            })}
          </ol>
          <div style="padding:var(--cell-x);border-top:1px solid var(--brand-border)" class="flex flex-wrap gap-2">
            ${o.stepTypes.filter((t) => !t.hidden).map((t) => html`<button type="button" class="btn btn-sm" data-add="${t.type}">${icon('plus', 'icon-sm')} ${t.label}</button>`)}
          </div>
        </section>
        <section class="panel" style="grid-column:span 1"><div class="panel-head"><strong class="t-sm">${o.previewTitle || 'Preview'}</strong></div>
          <div class="panel-body" data-preview>${o.preview(doc, ctx)}</div></section>
      </div>`);
  }

  const doc = () => docs().find((d) => d.id === current);
  const commit = (log, event) => store.dispatch(event || 'builder:change', { log });

  function edit(i, isNew = false, type) {
    const d = doc();
    const step = isNew ? { id: `s${Date.now()}`, type, ...(o.stepTypes.find((t) => t.type === type).defaults || {}) } : d.steps[i];
    const tdef = o.stepTypes.find((t) => t.type === step.type);
    if (!tdef.fields?.length) { if (isNew) { d.steps.push(step); commit(`Added ${tdef.label} to ${d.name}`, o.addEvent); } return; }
    const fid = 'bld-step';
    ctx.openDialog({
      title: `${isNew ? 'Add' : 'Edit'}: ${tdef.label}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div style="display:grid;gap:.9rem">${renderFields(fid, tdef.fields, step)}</div></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">${isNew ? 'Add step' : 'Save'}</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        form.querySelector('input, select')?.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const vals = readForm(form, tdef.fields);
          if (!showErrors(form, validate(tdef.fields, vals), fid)) return;
          Object.assign(step, vals);
          if (isNew) d.steps.push(step);
          dlg.close();
          commit(`${isNew ? 'Added' : 'Edited'} ${tdef.label} in ${d.name}`, isNew ? (o.addEvent || `builder:add:${step.type}`) : (o.editEvent || 'builder:edit'));
        });
      },
    });
  }

  const offs = [
    on(el, 'change', '[data-doc]', (e, s) => { current = s.value; draw(); }),
    on(el, 'click', '[data-add]', (e, b) => edit(null, true, b.dataset.add)),
    on(el, 'click', '[data-edit]', (e, b) => edit(Number(b.dataset.edit))),
    on(el, 'click', '[data-del]', (e, b) => { const d = doc(); const [s] = d.steps.splice(Number(b.dataset.del), 1); commit(`Removed ${s.type} from ${d.name}`); }),
    on(el, 'click', '[data-up]', (e, b) => { const d = doc(); const i = Number(b.dataset.up); [d.steps[i - 1], d.steps[i]] = [d.steps[i], d.steps[i - 1]]; commit(`Reordered ${d.name}`); requestAnimationFrame(() => el.querySelector(`[data-up="${i - 1}"]`)?.focus() || el.querySelector(`[data-down="${i - 1}"]`)?.focus()); }),
    on(el, 'click', '[data-down]', (e, b) => { const d = doc(); const i = Number(b.dataset.down); [d.steps[i + 1], d.steps[i]] = [d.steps[i], d.steps[i + 1]]; commit(`Reordered ${d.name}`); requestAnimationFrame(() => el.querySelector(`[data-down="${i + 1}"]`)?.focus() || el.querySelector(`[data-up="${i + 1}"]`)?.focus()); }),
    on(el, 'click', '[data-tool]', (e, b) => { const t = o.toolbar(doc(), ctx)[Number(b.dataset.tool)]; t.run(doc(), ctx); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
