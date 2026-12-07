// Work plans (custom): send a job (field, operation, machine, operator, product and rate) with checks for machine type,
// availability, fuel, the product's label rate and crop approval, and wind; then follow the jobs running now.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { FIELDS, OPS, PRODUCTS, OPERATORS, WIND_LIMIT, field, machineOf, progress } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  const pre = ctx.params?.[0] && machineOf(store.state, ctx.params[0]);
  const form = { field: '', op: pre ? Object.keys(OPS).find((k) => OPS[k].kinds.includes(pre.kind)) : '', machine: pre ? pre.id : '', operator: '', product: '', rate: '' };
  let errors = {};

  const busy = (s) => new Set(s.jobs.filter((j) => j.status === 'In progress').map((j) => j.operator));
  function checks(s) {
    const f = field(form.field);
    const p = PRODUCTS.find((x) => x.id === form.product);
    const m = machineOf(s, form.machine);
    const out = [];
    if (form.op === 'Spraying') out.push({ ok: s.weather.wind <= WIND_LIMIT && s.weather.gust <= WIND_LIMIT + 5, text: `Wind ${s.weather.wind} km/h, gusts ${s.weather.gust}. Limit ${WIND_LIMIT} km/h.` });
    if (form.op === 'Spraying') out.push({ ok: s.weather.rainIn >= 2, text: `No rain forecast for ${s.weather.rainIn} hours. Needs 2 to dry.` });
    if (m) out.push({ ok: m.fuel >= 20, text: `${m.id} fuel ${m.fuel}%.` });
    if (p && f) out.push({ ok: p.crops.includes(f.crop), text: `${p.name} ${p.crops.includes(f.crop) ? 'is' : 'is not'} approved on ${f.crop.toLowerCase()}.` });
    return out;
  }

  function jobsHtml(s, manager) {
    const running = s.jobs.filter((j) => j.status === 'In progress');
    const done = s.jobs.filter((j) => j.status === 'Complete').slice(0, 3);
    return html`
        <h2 class="h4" id="fo-run-h" style="margin-bottom:.5rem">Running now</h2>
        <ul class="fo-jobs" data-jobs>${running.map((j) => {
          const pr = progress(j);
          return html`<li data-job="${j.id}"><div class="fo-job-top"><strong>${j.op} · ${field(j.field).name}</strong><span class="num t-sm">${j.machine} · ${j.operator}</span></div>
            <div class="meter" role="progressbar" aria-label="${j.id} progress" aria-valuenow="${Math.round(pr * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pr * 100}%"></span></div>
            <div class="fo-job-top"><span class="t-xs muted"><span class="num">${j.id}</span> · ${Math.round(pr * 100)}% of ${field(j.field).ha} ha${j.product ? ` · ${j.product} ${j.rate} ${j.op === 'Spraying' ? 'l/ha' : 'kg/ha'}` : ''}</span>
              ${manager ? html`<span class="flex gap-2"><button type="button" class="btn btn-sm" data-skip="${j.id}">Skip to the end (demo)</button><button type="button" class="btn btn-sm btn-quiet" data-cancel="${j.id}">Cancel</button></span>` : ''}</div></li>`;
        })}</ul>
        ${done.length ? html`<h2 class="h4" style="margin:1rem 0 .5rem">Finished today</h2><ul class="fo-jobs">${done.map((j) => html`<li><div class="fo-job-top"><strong>${j.op} · ${field(j.field).name}</strong><a class="t-sm" href="#/log">In the log</a></div></li>`)}</ul>` : ''}
`;
  }

  function tick() {
    const box = $('[data-running]', el);
    if (!box) return;
    const keep = document.activeElement?.closest?.('[data-skip],[data-cancel]');
    const sel = keep ? (keep.dataset.skip ? `[data-skip="${keep.dataset.skip}"]` : `[data-cancel="${keep.dataset.cancel}"]`) : '';
    setHTML(box, jobsHtml(store.state, ctx.persona !== 'Operator'));
    if (sel) $(sel, el)?.focus();
  }

  function draw() {
    const s = store.state;
    const manager = ctx.persona !== 'Operator';
    const f = field(form.field);
    const kinds = OPS[form.op]?.kinds || [];
    const p = PRODUCTS.find((x) => x.id === form.product);
    const err = (k) => html`<span class="field-error" id="fo-${k}-err">${errors[k] || ''}</span>`;
    setHTML(el, html`<div class="fo-plans">
      ${manager ? html`<form class="panel fo-form" data-job novalidate aria-labelledby="fo-job-h">
        <div class="panel-head"><h2 class="h4" id="fo-job-h">New job</h2><span class="t-xs muted">Runs at demo speed, one second per simulated minute</span></div>
        <div class="panel-body fo-grid">
          <div class="field"><label class="label" for="fo-field">Field</label><select class="select" id="fo-field" data-f="field" aria-describedby="fo-field-err"><option value="">Choose a field</option>
            ${FIELDS.map((x) => html`<option value="${x.id}" ${form.field === x.id ? html`selected` : ''}>${x.name} · ${x.crop} · ${x.ha} ha</option>`)}</select>${err('field')}</div>
          <div class="field"><label class="label" for="fo-op">Operation</label><select class="select" id="fo-op" data-f="op" aria-describedby="fo-op-err"><option value="">Choose</option>
            ${Object.keys(OPS).map((o) => html`<option ${form.op === o ? html`selected` : ''}>${o}</option>`)}</select>${err('op')}</div>
          <div class="field"><label class="label" for="fo-machine">Machine</label><select class="select" id="fo-machine" data-f="machine" aria-describedby="fo-machine-err" ${form.op ? '' : html`disabled`}><option value="">${form.op ? 'Choose a machine' : 'Choose the operation first'}</option>
            ${s.machines.filter((m) => kinds.includes(m.kind)).map((m) => html`<option value="${m.id}" ${form.machine === m.id ? html`selected` : ''} ${m.state !== 'Idle' ? html`disabled` : ''}>${m.id} · ${m.model} · ${m.state}${m.state === 'Idle' ? `, fuel ${m.fuel}%` : ''}</option>`)}</select>${err('machine')}</div>
          <div class="field"><label class="label" for="fo-operator">Operator</label><select class="select" id="fo-operator" data-f="operator" aria-describedby="fo-operator-err"><option value="">Choose</option>
            ${OPERATORS.map((o) => html`<option ${form.operator === o ? html`selected` : ''} ${busy(s).has(o) ? html`disabled` : ''}>${o}${busy(s).has(o) ? ' (on a job)' : ''}</option>`)}</select>${err('operator')}</div>
          ${form.op === 'Spraying' ? html`<div class="field"><label class="label" for="fo-product">Product</label><select class="select" id="fo-product" data-f="product" aria-describedby="fo-product-err"><option value="">Choose a product</option>
              ${PRODUCTS.map((x) => html`<option value="${x.id}" ${form.product === x.id ? html`selected` : ''}>${x.name}</option>`)}</select>${err('product')}</div>
            <div class="field"><label class="label" for="fo-rate">Rate, l/ha</label><input class="input num" id="fo-rate" data-f="rate" inputmode="decimal" maxlength="5" value="${form.rate}" aria-describedby="fo-rate-hint fo-rate-err">
              <span class="field-hint" id="fo-rate-hint">${p ? `Label range ${p.min} to ${p.max} l/ha` : 'Choose a product to see its label range'}</span>${err('rate')}</div>` : ''}
        </div>
        ${form.op ? html`<ul class="fo-checks" data-checks aria-label="Pre-start checks">${checks(s).map((c) => html`<li data-ok="${c.ok}">${icon(c.ok ? 'check' : 'x', 'icon-sm')} ${c.text}</li>`)}</ul>` : ''}
        <div class="dialog-foot" style="justify-content:flex-start;gap:.75rem;flex-wrap:wrap"><button type="submit" class="btn btn-primary">${icon('send', 'icon-sm')} Send to ${form.machine || 'machine'}</button>
          ${f ? html`<span class="t-sm muted">${f.ha} ha${p && form.rate ? `, ${fmt.num(Number(form.rate) * f.ha, 1)} l of product` : ''}</span>` : ''}</div>
      </form>` : html`<p class="disclaimer">Operators receive jobs on their cab display. Switch persona to Farm manager to send one.</p>`}

      <section aria-labelledby="fo-run-h" data-running>${jobsHtml(s, manager)}</section>
    </div>`);
  }

  function validate() {
    const s = store.state; const e = {};
    if (!form.field) e.field = 'Choose a field.';
    if (!form.op) e.op = 'Choose the operation.';
    const m = machineOf(s, form.machine);
    if (!m) e.machine = 'Choose an available machine.';
    else if (m.fuel < 20) e.machine = `${m.id} has ${m.fuel}% fuel. Refuel first or choose another machine.`;
    if (!form.operator) e.operator = 'Choose who will drive.';
    if (form.op === 'Spraying') {
      const p = PRODUCTS.find((x) => x.id === form.product);
      const r = Number(form.rate);
      if (!p) e.product = 'Choose a product.';
      else if (form.field && !p.crops.includes(field(form.field).crop)) e.product = `${p.name} is not approved on ${field(form.field).crop.toLowerCase()}.`;
      if (p && !(r >= p.min && r <= p.max)) e.rate = `Use a rate within the label range, ${p.min} to ${p.max} l/ha.`;
      if (s.weather.wind > WIND_LIMIT) e.op = 'Too windy to spray.';
    }
    return e;
  }

  let ticker = setInterval(tick, 1000);
  const offs = [
    on(el, 'change', '[data-f]', (_e, x) => {
      form[x.dataset.f] = x.value;
      if (x.dataset.f === 'op') { form.machine = ''; form.product = ''; form.rate = ''; }
      errors = {}; draw(); $(`#${x.id}`, el)?.focus();
    }),
    on(el, 'input', '#fo-rate', (_e, x) => { form.rate = x.value; }),
    on(el, 'submit', '[data-job]', (e) => {
      e.preventDefault();
      form.rate = $('#fo-rate', el)?.value ?? form.rate;
      errors = validate();
      if (Object.keys(errors).length) { draw(); $(`#fo-${Object.keys(errors)[0]}`, el)?.focus(); return; }
      const p = PRODUCTS.find((x) => x.id === form.product);
      store.dispatch('job:send', { field: form.field, op: form.op, machine: form.machine, operator: form.operator, product: p ? p.name : '', rate: Number(form.rate) || 0 });
      ctx.toast(`${form.op} ${field(form.field).name} sent to ${form.machine}`);
      Object.assign(form, { field: '', op: '', machine: '', operator: '', product: '', rate: '' });
      draw();
      $('[data-jobs] li', el)?.setAttribute('tabindex', '-1');
      $('[data-jobs] li', el)?.focus();
    }),
    on(el, 'click', '[data-skip]', (_e, b) => { store.dispatch('job:skip', { id: b.dataset.skip }); }),
    on(el, 'click', '[data-cancel]', (_e, b) => { store.dispatch('job:cancel', { id: b.dataset.cancel }); ctx.toast(`${b.dataset.cancel} cancelled`); }),
    store.subscribe((_s, ev) => { if (ev !== 'job:send') draw(); }),
  ];
  draw();
  return () => { offs.forEach((f) => f()); clearInterval(ticker); ticker = null; };
}
