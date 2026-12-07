// Referral desk (custom): a structured referral on the left, the referrals you have sent and their replies on the right.
import { simLabel } from '../../../assets/js/core/notices.js';
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { URGENCY, INVESTIGATIONS, referralText } from '../store.js';

const STATUS_TONE = { Sent: 'info', Accepted: 'ok', Redirected: 'warn' };
const INITIALS = /^[MF], ?\d{1,3}$/;

export function render(el, ctx) {
  const { store } = ctx;
  const form = { to: ctx.params?.[0] || '', patient: '', urgency: 'Routine', question: '', history: '', meds: '', attached: [], consent: false };
  let errors = {};

  function field(key) { return errors[key] ? html`<span class="field-error" id="rf-${key}-err">${errors[key]}</span>` : html`<span class="field-error" id="rf-${key}-err"></span>`; }

  function draw() {
    const s = store.state;
    const to = s.clinicians.find((c) => c.id === form.to);
    const specialists = s.clinicians.filter((c) => c.accepts);
    const preview = to && form.question ? referralText({ id: 'RF-…', ...form }, to) : '';
    setHTML(el, html`<div class="rd-grid">
      <form class="rd-form" data-referral novalidate aria-labelledby="rd-h">
        <h2 class="rd-h" id="rd-h">New referral</h2>
        <div class="disclaimer" data-error-summary tabindex="-1" ${Object.keys(errors).length ? '' : html`hidden`}>
          ${Object.keys(errors).length ? html`<strong>${Object.keys(errors).length} ${Object.keys(errors).length === 1 ? 'field needs' : 'fields need'} attention</strong>` : ''}</div>
        <div class="field"><label class="label" for="rf-to">To</label>
          <select class="select" id="rf-to" data-f="to" aria-describedby="rf-to-err"><option value="">Choose a colleague</option>
            ${specialists.map((c) => html`<option value="${c.id}" ${c.id === form.to ? html`selected` : ''}>${c.name} · ${c.specialty} · ${c.hospital}</option>`)}</select>
          ${to ? html`<span class="t-xs muted">Verified · usually replies in ${to.reply} · ${to.languages}</span>` : html`<p class="t-xs muted">Not listed? They are not taking referrals right now; see the <a href="#/directory">directory</a>.</p>`}
          ${field('to')}</div>
        <div class="rd-row">
          <div class="field"><label class="label" for="rf-patient">Patient (sex, age)</label>
            <input class="input" id="rf-patient" data-f="patient" value="${form.patient}" placeholder="e.g. F, 58" maxlength="8" aria-describedby="rf-patient-hint rf-patient-err">
            <span class="t-xs muted" id="rf-patient-hint">No names here. Identifiers travel through the hospital record.</span>${field('patient')}</div>
          <fieldset class="field rd-urg"><legend class="label">Urgency</legend>
            <div class="seg" role="radiogroup" aria-label="Urgency">${URGENCY.map((u) => html`<button type="button" role="radio" aria-checked="${form.urgency === u}" data-urg="${u}">${u}</button>`)}</div></fieldset>
        </div>
        <div class="field"><label class="label" for="rf-q">Question for the specialist</label>
          <textarea class="textarea" id="rf-q" rows="3" maxlength="400" data-f="question" aria-describedby="rf-question-err" placeholder="What do you want them to decide or do?">${form.question}</textarea>${field('question')}</div>
        <div class="rd-row">
          <div class="field"><label class="label" for="rf-hist">Relevant history</label><textarea class="textarea" id="rf-hist" rows="3" maxlength="400" data-f="history">${form.history}</textarea></div>
          <div class="field"><label class="label" for="rf-meds">Current medicines</label><textarea class="textarea" id="rf-meds" rows="3" maxlength="300" data-f="meds">${form.meds}</textarea></div>
        </div>
        <fieldset class="field"><legend class="label">Attach from the record (simulated)</legend>
          <div class="rd-attach">${INVESTIGATIONS.map((i) => html`<label class="check"><input type="checkbox" value="${i}" data-attach ${form.attached.includes(i) ? html`checked` : ''}> ${i}</label>`)}</div></fieldset>
        <label class="check"><input type="checkbox" data-consent ${form.consent ? html`checked` : ''} aria-describedby="rf-consent-err"> The patient agreed to this referral</label>${field('consent')}
        <button class="btn btn-primary btn-lg" type="submit">${icon('send', 'icon-sm')} Send referral</button>
        ${simLabel()}
      </form>
      <aside class="rd-side">
        <section aria-labelledby="rd-prev-h" data-preview-wrap ${preview ? '' : html`hidden`}><h2 class="rd-h" id="rd-prev-h">What the specialist will see</h2><pre class="rd-preview" data-preview>${preview}</pre></section>
        <section aria-labelledby="rd-sent-h"><h2 class="rd-h" id="rd-sent-h">Sent referrals</h2>
          <ol class="rd-list" data-sent>${s.referrals.map((r) => {
            const c = s.clinicians.find((x) => x.id === r.to);
            return html`<li><div class="flex justify-between gap-2"><strong>${c.name}</strong><span class="chip" data-tone="${STATUS_TONE[r.status]}">${r.status}</span></div>
              <p class="t-sm">${r.patient} · ${r.urgency} · <span class="num">${r.id}</span></p><p class="t-sm muted">${r.question}</p>
              ${r.note ? html`<p class="t-xs">${r.note}</p>` : ''}
              <p class="t-xs muted">${fmt.ago(r.at)}${r.threadId ? html` · <a href="#/messages/${r.threadId}">Conversation</a>` : ''}</p></li>`;
          })}</ol></section>
      </aside></div>`);
    tidyRadios(el);
  }

  function refreshPreview() {
    const to = store.state.clinicians.find((c) => c.id === form.to);
    const wrap = $('[data-preview-wrap]', el);
    const text = to && form.question ? referralText({ id: 'RF-…', ...form }, to) : '';
    wrap.hidden = !text;
    $('[data-preview]', el).textContent = text;
  }

  function validate() {
    const e = {};
    if (!form.to) e.to = 'Choose who should receive the referral.';
    if (!INITIALS.test(form.patient.trim())) e.patient = 'Use sex and age only, like “F, 58”.';
    if (form.question.trim().length < 15) e.question = 'Say what you want the specialist to decide (at least 15 characters).';
    if (!form.consent) e.consent = 'Confirm the patient agreed to the referral.';
    return e;
  }

  const offs = [
    on(el, 'input', 'input[data-f], textarea[data-f]', (e, i) => { form[i.dataset.f] = i.value; refreshPreview(); }),
    on(el, 'change', 'select[data-f]', (e, i) => { form.to = i.value; draw(); $('#rf-to', el).focus(); }),
    on(el, 'click', '[data-urg]', (e, b) => { form.urgency = b.dataset.urg; draw(); $(`[data-urg="${b.dataset.urg}"]`, el).focus(); }),
    radioKeys(el),
    on(el, 'change', '[data-attach]', (e, c) => { form.attached = c.checked ? [...form.attached, c.value] : form.attached.filter((x) => x !== c.value); refreshPreview(); }),
    on(el, 'change', '[data-consent]', (e, c) => { form.consent = c.checked; }),
    on(el, 'submit', '[data-referral]', (e) => {
      e.preventDefault();
      errors = validate();
      if (Object.keys(errors).length) { draw(); $('[data-error-summary]', el).focus(); return; }
      store.dispatch('referral:send', { ...form, patient: form.patient.trim(), question: form.question.trim(), attached: [...form.attached] });
      const r = store.state.referrals[0];
      ctx.toast(`Referral ${r.id} sent`);
      ctx.navigate('messages', r.threadId);
    }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
