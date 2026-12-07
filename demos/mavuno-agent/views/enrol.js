// Enrol farmer (custom): four steps on one screen at a time: farmer, farm, package, confirm. The draft is kept in the
// store so the agent can leave and come back. The package step shows the scripted credit-limit suggestion.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { PACKAGES, VILLAGES, GROUPS, suggest, plan, kes, pkgOf } from '../store.js';

const STEPS = ['Farmer', 'Farm', 'Package', 'Confirm'];
const PHONE = /^0[17]\d{2} ?\d{3} ?\d{3}$/;

export function render(el, ctx) {
  const { store } = ctx;
  const visit = store.state.visits.find((v) => v.id === ctx.query?.get('visit') && v.status === 'Planned');
  if (visit && (!store.state.draft || store.state.draft.name !== visit.who)) {
    store.dispatch('draft:save', { name: visit.who, phone: visit.phone, village: visit.village, step: 0 });
  }
  let done = null;
  const d = () => store.state.draft || { step: 0 };

  function field(id, label, input, hint = '') {
    return html`<div class="field"><label class="label" for="${id}">${label}</label>${input}${hint ? html`<span class="field-hint">${hint}</span>` : ''}<span class="field-error" id="${id}-err"></span></div>`;
  }
  const val = (k, f = '') => (d()[k] ?? f);

  function stepBody(step) {
    const x = d();
    if (step === 0) {
      return html`${field('ma-name', 'Full name', html`<input class="input" id="ma-name" autocomplete="off" maxlength="60" value="${val('name')}" aria-describedby="ma-name-err">`)}
        ${field('ma-phone', 'Mobile money number', html`<input class="input num" id="ma-phone" inputmode="tel" maxlength="12" value="${val('phone')}" aria-describedby="ma-phone-hint ma-phone-err">`, 'Repayments are requested on this number')}
        <div class="field"><label class="check"><input type="checkbox" id="ma-idseen" ${x.idSeen ? html`checked` : ''} aria-describedby="ma-idseen-err"> I have seen the farmer's ID card</label><span class="field-hint">Do not write the number down</span><span class="field-error" id="ma-idseen-err"></span></div>
        ${field('ma-village', 'Village', html`<select class="select" id="ma-village">${VILLAGES.map((v) => html`<option ${v === x.village ? html`selected` : ''}>${v}</option>`)}</select>`)}
        ${field('ma-group', 'Farmer group', html`<select class="select" id="ma-group">${GROUPS.map((v) => html`<option ${v === x.group ? html`selected` : ''}>${v}</option>`)}</select>`)}`;
    }
    if (step === 1) {
      return html`${field('ma-acres', 'Land farmed this season, acres', html`<input class="input num" id="ma-acres" inputmode="decimal" maxlength="4" value="${val('acres')}" aria-describedby="ma-acres-err">`)}
        ${field('ma-bags', 'Last harvest, 90 kg bags', html`<input class="input num" id="ma-bags" inputmode="numeric" maxlength="3" value="${val('bags')}" aria-describedby="ma-bags-hint ma-bags-err">`, 'All crops, as the farmer remembers it')}
        ${field('ma-income', 'Other income a month, KES', html`<input class="input num" id="ma-income" inputmode="numeric" maxlength="6" value="${val('income', '0')}" aria-describedby="ma-income-hint ma-income-err">`, 'Casual work, a shop, remittances. 0 if none.')}
        <fieldset class="field ma-fieldset"><legend class="label">Repaid a Mavuno package before?</legend>
          <div class="flex gap-4">${['No', 'Yes'].map((v) => html`<label class="check"><input type="radio" name="ma-repaid" value="${v}" ${(x.repaidBefore ? 'Yes' : 'No') === v ? html`checked` : ''}> ${v}</label>`)}</div></fieldset>`;
    }
    if (step === 2) {
      const sg = suggest(x);
      return html`<div class="ma-limit" data-limit><p class="label">Suggested credit limit</p><p class="ma-limit-v num">${kes(sg.limit)}</p>
          <ul class="ma-reasons">${sg.reasons.map((r) => html`<li>${r}</li>`)}</ul><p class="sim-label">${icon('info', 'icon-sm')} Scripted suggestion</p></div>
        <fieldset class="ma-fieldset"><legend class="label">Package</legend><span class="field-error" id="ma-pkg-err"></span>
          <div class="ma-pkgs">${PACKAGES.map((p) => {
            const over = p.price > sg.limit;
            const big = p.acres > x.acres;
            return html`<label class="ma-pkg" data-pkg="${p.id}" data-off="${over || big}">
              <input type="radio" name="ma-pkg" value="${p.id}" ${x.pkg === p.id ? html`checked` : ''} ${over || big ? html`disabled` : ''}>
              <span class="ma-pkg-body"><strong>${p.name}</strong><span class="num">${kes(p.price)}</span>
                <span class="t-xs muted">${p.items.join(' · ')}</span>
                ${over ? html`<span class="t-xs ma-warn">${kes(p.price - sg.limit)} above the limit</span>` : big ? html`<span class="t-xs ma-warn">For ${p.acres} acres; the farm is ${x.acres}</span>` : html`<span class="t-xs">Deposit ${kes(plan(p, new Date()).at(0).amount)}, then 4 × about ${kes(plan(p, new Date())[1].amount)}</span>`}</span></label>`;
          })}</div></fieldset>`;
    }
    const p = pkgOf(x.pkg);
    const pl = plan(p, new Date());
    return html`<dl class="kv ma-review"><dt>Farmer</dt><dd>${x.name}</dd><dt>Number</dt><dd class="num">${x.phone}</dd><dt>Village</dt><dd>${x.village}, ${x.group}</dd>
        <dt>Farm</dt><dd>${x.acres} acres, ${x.bags} bags last harvest</dd><dt>Package</dt><dd>${p.name}, ${kes(p.price)}</dd></dl>
      <table class="table ma-plan" data-plan><caption class="label">Repayment plan</caption><tbody>${pl.map((i) => html`<tr><th scope="row">${i.label}</th><td>${new Date(i.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td><td class="r num">${kes(i.amount)}</td></tr>`)}</tbody></table>
      <label class="check ma-consent"><input type="checkbox" id="ma-consent" aria-describedby="ma-consent-err"> I read the terms to ${x.name.split(' ')[0]} in Kiswahili and they agreed</label>
      <span class="field-error" id="ma-consent-err"></span>
      ${simLabel()}`;
  }

  function draw() {
    if (done) {
      const f = store.state.farmers.find((x) => x.id === done);
      setHTML(el, html`<div class="ma-success" data-enrolled><span class="ma-tick">${icon('check')}</span><h2 class="h3">${f.name} is enrolled</h2>
        <p>${f.id} · ${pkgOf(f.pkg).name}. Deposit of ${kes(store.state.instalments.find((i) => i.farmer === f.id && i.n === 0).amount)} received by mobile money (simulated). Delivery is on your list for ${new Date(Date.now() + 2 * 864e5).toLocaleDateString('en-GB', { weekday: 'long' })}.</p>
        <div class="flex flex-wrap gap-2"><a class="btn btn-primary" href="#/repayments">See repayments</a><a class="btn" href="#/farmers/${f.id}">Open farmer</a><a class="btn" href="#/today">Back to today</a></div></div>`);
      return;
    }
    const step = d().step || 0;
    setHTML(el, html`<form class="ma-enrol" novalidate data-enrol>
      <ol class="ma-steps" aria-label="Enrolment steps">${STEPS.map((s, i) => html`<li data-state="${i < step ? 'done' : i === step ? 'now' : 'next'}" ${i === step ? html`aria-current="step"` : ''}><span class="num">${i + 1}</span>${s}</li>`)}</ol>
      <h2 class="h4" id="ma-step-h" tabindex="-1">${['Who is the farmer?', 'Their farm', 'Choose a package', 'Check and enrol'][step]}</h2>
      <div class="ma-step">${stepBody(step)}</div>
      <div class="ma-nav">${step ? html`<button type="button" class="btn" data-back>Back</button>` : html`<span></span>`}
        <button type="submit" class="btn btn-primary">${step === 3 ? 'Enrol and request deposit' : 'Continue'}</button></div>
    </form>`);
  }

  function err(id, msg) { const e = $(`#${id}-err`, el); if (e) e.textContent = msg || ''; return !msg; }

  function next() {
    const step = d().step || 0;
    if (step === 0) {
      const name = $('#ma-name', el).value.trim();
      const phone = $('#ma-phone', el).value.trim();
      const idSeen = $('#ma-idseen', el).checked;
      const ok = [err('ma-name', name.split(/\s+/).length >= 2 ? '' : 'Enter first and last name.'),
        err('ma-phone', PHONE.test(phone) ? '' : 'Enter a 10-digit number starting 07 or 01.'),
        err('ma-idseen', idSeen ? '' : 'Check the farmer\u2019s ID card before enrolling.')].every(Boolean);
      if (!ok) { $('.field-error:not(:empty)', el)?.previousElementSibling?.focus?.(); return; }
      store.dispatch('draft:save', { name, phone, idSeen, village: $('#ma-village', el).value, group: $('#ma-group', el).value, step: 1 });
    } else if (step === 1) {
      const acres = Number($('#ma-acres', el).value);
      const bags = Number($('#ma-bags', el).value);
      const income = Number($('#ma-income', el).value || 0);
      const ok = [err('ma-acres', acres >= 0.25 && acres <= 10 ? '' : 'Enter 0.25 to 10 acres.'),
        err('ma-bags', Number.isInteger(bags) && bags >= 0 && bags <= 300 ? '' : 'Enter a whole number of bags.'),
        err('ma-income', Number.isFinite(income) && income >= 0 ? '' : 'Enter an amount in shillings, or 0.')].every(Boolean);
      if (!ok) { $('.field-error:not(:empty)', el)?.closest('.field')?.querySelector('input')?.focus(); return; }
      const lim = suggest({ acres, bags, income, group: d().group, repaidBefore: $('input[name="ma-repaid"]:checked', el).value === 'Yes' }).limit;
      const keep = d().pkg && pkgOf(d().pkg).price <= lim && pkgOf(d().pkg).acres <= acres ? d().pkg : '';
      store.dispatch('draft:save', { acres, bags, income, repaidBefore: $('input[name="ma-repaid"]:checked', el).value === 'Yes', limit: lim, pkg: keep, step: 2 });
    } else if (step === 2) {
      const pkg = $('input[name="ma-pkg"]:checked', el)?.value;
      if (!err('ma-pkg', pkg ? '' : 'Choose a package within the limit.')) { $('input[name="ma-pkg"]:not(:disabled)', el)?.focus(); return; }
      store.dispatch('draft:save', { pkg, step: 3 });
    } else {
      if (!err('ma-consent', $('#ma-consent', el).checked ? '' : 'Read the terms to the farmer and tick to confirm.')) { $('#ma-consent', el).focus(); return; }
      const x = d();
      store.dispatch('farmer:enrol', { ...x });
      done = store.state.farmers[0].id;
      draw();
      $('[data-enrolled] h2', el)?.setAttribute('tabindex', '-1');
      $('[data-enrolled] h2', el)?.focus();
      return;
    }
    draw();
    $('#ma-step-h', el).focus();
  }

  const offs = [
    on(el, 'submit', '[data-enrol]', (e) => { e.preventDefault(); next(); }),
    on(el, 'click', '[data-back]', () => { store.dispatch('draft:save', { step: Math.max(0, (d().step || 0) - 1) }); draw(); $('#ma-step-h', el).focus(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
