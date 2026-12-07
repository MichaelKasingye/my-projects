// Profile (custom): the facts that change how assessments are weighed. Validated, saved to the demo session only.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';

const CONDITIONS = ['Asthma', 'Diabetes', 'Heart disease', 'High blood pressure', 'Weakened immune system', 'Kidney disease'];

export function render(el, ctx) {
  const { store } = ctx;
  let draft = structuredClone(store.state.profile);
  let errors = {};

  function draw() {
    const p = draft;
    setHTML(el, html`<form class="sr-profile" data-profile novalidate>
      <div class="disclaimer" data-error-summary tabindex="-1" ${Object.keys(errors).length ? '' : html`hidden`}>${Object.values(errors).map((m) => html`<p>${m}</p>`)}</div>
      <div class="field" data-field="age"><label class="label" for="sr-age">Age</label>
        <input class="input" id="sr-age" type="number" inputmode="numeric" min="16" max="110" value="${p.age}" data-p="age" aria-invalid="${Boolean(errors.age)}" aria-describedby="sr-age-err" style="max-width:8rem">
        <span class="field-error" id="sr-age-err">${errors.age || ''}</span></div>
      <div class="field"><label class="label" for="sr-sex">Sex at birth</label>
        <select class="select" id="sr-sex" data-p="sex">${['Female', 'Male', 'Prefer not to say'].map((o) => html`<option ${o === p.sex ? html`selected` : ''}>${o}</option>`)}</select>
        <span class="t-xs muted">Some causes are more or less likely depending on it.</span></div>
      ${p.sex === 'Female' ? html`<div class="field"><label class="label" for="sr-preg">Pregnant or could be</label>
        <select class="select" id="sr-preg" data-p="pregnant">${['No', 'Yes', 'Not sure'].map((o) => html`<option ${o === p.pregnant ? html`selected` : ''}>${o}</option>`)}</select></div>` : ''}
      <fieldset class="sr-fs"><legend class="label">Long-term conditions</legend>
        ${CONDITIONS.map((c) => html`<label class="check"><input type="checkbox" value="${c}" data-cond ${p.conditions.includes(c) ? html`checked` : ''}> ${c}</label>`)}</fieldset>
      <fieldset class="sr-fs"><legend class="label">Regular medicines</legend>
        <ul class="sr-meds">${p.medicines.map((m, i) => html`<li>${m}<button type="button" class="btn btn-sm btn-quiet" data-del="${i}" aria-label="Remove ${m}">${icon('x', 'icon-sm')}</button></li>`)}</ul>
        <div class="flex gap-2"><label class="sr-only" for="sr-med">Add a medicine</label><input class="input" id="sr-med" maxlength="40" placeholder="e.g. Ibuprofen 200 mg" data-med>
          <button type="button" class="btn" data-add>Add</button></div>
        <span class="field-error">${errors.med || ''}</span></fieldset>
      <button class="btn btn-primary btn-lg" type="submit">Save profile</button>
      <p class="t-xs muted">Kept only in this demo tab. Nothing is sent anywhere.</p></form>`);
  }

  const offs = [
    on(el, 'change', '[data-p]', (e, i) => { draft[i.dataset.p] = i.dataset.p === 'age' ? i.value : i.value; if (i.dataset.p === 'sex') draw(); }),
    on(el, 'input', '[data-p="age"]', (e, i) => { draft.age = i.value; }),
    on(el, 'change', '[data-cond]', (e, c) => { draft.conditions = c.checked ? [...draft.conditions, c.value] : draft.conditions.filter((x) => x !== c.value); }),
    on(el, 'click', '[data-add]', () => {
      const v = $('[data-med]', el).value.trim();
      errors = {};
      if (!v) errors.med = 'Type the medicine name first.';
      else if (draft.medicines.some((m) => m.toLowerCase() === v.toLowerCase())) errors.med = `${v} is already listed.`;
      else draft.medicines = [...draft.medicines, v];
      draw();
      $('[data-med]', el).focus();
    }),
    on(el, 'click', '[data-del]', (e, b) => { draft.medicines = draft.medicines.filter((_, i) => i !== Number(b.dataset.del)); draw(); $('[data-med]', el).focus(); }),
    on(el, 'submit', '[data-profile]', (e) => {
      e.preventDefault();
      errors = {};
      const age = Number(draft.age);
      if (!Number.isInteger(age) || age < 16 || age > 110) errors.age = 'Enter an age between 16 and 110. Sorrel is for adults.';
      if (Object.keys(errors).length) { draw(); $('[data-error-summary]', el).focus(); return; }
      store.dispatch('profile:save', { profile: { ...draft, age } });
      draft = structuredClone(store.state.profile);
      draw();
      ctx.toast('Profile saved');
    }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
