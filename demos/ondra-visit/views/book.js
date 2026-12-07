// Book a visit (custom): reason, five intake questions, emergency red flags, then join the queue.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { healthNote, simLabel } from '../../../assets/js/core/notices.js';
import { REASONS, MINUTES_PER_PATIENT } from '../seed.js';
import { reasonOf } from '../store.js';

const RED_FLAGS = [
  { id: 'breathing', label: 'Difficulty breathing' },
  { id: 'swallow', label: 'Cannot swallow liquids or saliva' },
  { id: 'chest', label: 'Chest pain or pressure' },
];

export function render(el, ctx) {
  const { store } = ctx;
  const ui = { reason: '', answers: { duration: '', fever: '', severity: '4', flags: [], note: '' }, errors: {} };

  function draw() {
    const s = store.state;
    if (s.current) {
      const c = s.current;
      setHTML(el, html`<section class="ov-card ov-current" aria-labelledby="ov-cur-h">
        <p class="label">Visit ${c.id} · ${reasonOf(c.reason).label}</p>
        <h2 class="h2" id="ov-cur-h">${c.status === 'Waiting' ? 'You are in the queue' : c.status === 'Ready' ? 'Your clinician is ready' : 'Your consult is in progress'}</h2>
        <p class="muted">${c.status === 'Waiting' ? `${c.ahead} ${c.ahead === 1 ? 'person' : 'people'} ahead of you, about ${Math.max(1, c.ahead * MINUTES_PER_PATIENT)} minutes.` : 'Join from the consult room.'}</p>
        <a class="btn btn-primary" href="#/${c.status === 'Waiting' ? 'waiting' : 'consult'}">${c.status === 'Waiting' ? 'Go to the waiting room' : 'Open the consult room'}</a></section>`);
      return;
    }
    const a = ui.answers;
    const flagged = a.flags.length > 0;
    const ahead = s.queue.length;
    setHTML(el, html`<div class="ov-bookwrap"><form class="ov-book" data-book novalidate aria-label="Visit intake">
      <div class="disclaimer" data-error-summary tabindex="-1" ${Object.keys(ui.errors).length ? '' : html`hidden`}>
        ${Object.keys(ui.errors).length ? html`<strong>Check ${Object.keys(ui.errors).length === 1 ? 'one answer' : `${Object.keys(ui.errors).length} answers`}</strong><ul>${Object.entries(ui.errors).map(([k, m]) => html`<li><a href="#ov-${k}">${m}</a></li>`)}</ul>` : ''}</div>

      <fieldset class="ov-q" id="ov-reason" aria-describedby="ov-reason-err"><legend><span class="ov-n">1</span> What is the main reason for your visit?</legend>
        <div class="ov-reasons">${REASONS.map((r) => html`<label class="ov-reason">
          <input type="radio" name="reason" value="${r.id}" ${ui.reason === r.id ? html`checked` : ''} data-reason>
          <span><strong>${r.label}</strong><span class="t-xs muted">${r.hint}</span></span></label>`)}</div>
        <span class="field-error" id="ov-reason-err">${ui.errors.reason || ''}</span></fieldset>

      <div class="ov-q field" data-field="duration"><label class="label ov-legend" for="ov-duration"><span class="ov-n">2</span> How long have you had it?</label>
        <select class="select" id="ov-duration" name="duration" data-answer="duration" aria-describedby="ov-duration-err" style="max-width:20rem">
          <option value="">Choose</option>${['Less than a day', '1–3 days', '4–7 days', 'More than a week'].map((o) => html`<option ${a.duration === o ? html`selected` : ''}>${o}</option>`)}</select>
        <span class="field-error" id="ov-duration-err">${ui.errors.duration || ''}</span></div>

      <fieldset class="ov-q" id="ov-fever" aria-describedby="ov-fever-err"><legend><span class="ov-n">3</span> Have you had a temperature?</legend>
        <div class="seg" role="presentation">${['No', '37.5–38.4 °C', '38.5 °C or more', 'Not measured'].map((o) => html`<label class="ov-seg">
          <input type="radio" name="fever" value="${o}" data-answer="fever" ${a.fever === o ? html`checked` : ''}><span>${o}</span></label>`)}</div>
        <span class="field-error" id="ov-fever-err">${ui.errors.fever || ''}</span></fieldset>

      <div class="ov-q field"><label class="label ov-legend" for="ov-severity"><span class="ov-n">4</span> How bad is it right now? <strong class="num" data-sev-out>${a.severity} / 10</strong></label>
        <input type="range" id="ov-severity" min="0" max="10" value="${a.severity}" data-answer="severity" aria-valuetext="${a.severity} out of 10" style="max-width:24rem">
        <span class="t-xs muted">0 is no discomfort, 10 is the worst you can imagine.</span></div>

      <fieldset class="ov-q"><legend><span class="ov-n">5</span> Do you have any of these right now?</legend>
        <div style="display:grid;gap:.4rem">${RED_FLAGS.map((f) => html`<label class="check"><input type="checkbox" value="${f.id}" data-flag ${a.flags.includes(f.id) ? html`checked` : ''}> ${f.label}</label>`)}</div>
        ${flagged ? html`<div class="ov-urgent" role="alert" data-urgent>${icon('triangle-alert')}
          <div><strong>This needs urgent care, not a video visit.</strong><p>Contact local emergency services now. In this demo nothing is sent anywhere.</p></div></div>` : ''}
      </fieldset>

      <div class="ov-q field"><label class="label ov-legend" for="ov-note">Anything else the clinician should know? <span class="muted">(optional)</span></label>
        <textarea class="textarea" id="ov-note" maxlength="300" rows="3" data-answer="note" placeholder="e.g. allergic to penicillin">${a.note}</textarea></div>

      <div class="ov-submit">
        <button class="btn btn-primary btn-lg" type="submit" ${flagged ? html`disabled` : ''}>Join the queue</button>
        ${simLabel()}
        <span class="t-sm muted">${ahead} ${ahead === 1 ? 'person' : 'people'} waiting now · about ${Math.max(4, (ahead + 1) * MINUTES_PER_PATIENT)} minutes</span>
      </div>
      ${healthNote()}
    </form>
    <aside class="ov-card ov-next" aria-labelledby="ov-next-h">
      <h2 class="h4" id="ov-next-h">What happens next</h2>
      <ol class="ov-steps"><li><strong>You join the queue.</strong> We show your place and an estimate that updates as it moves.</li>
        <li><strong>A clinician reads your answers</strong> before calling, so you do not repeat yourself.</li>
        <li><strong>Video consult</strong>, usually 6–10 minutes.</li>
        <li><strong>Written summary</strong> in My visits, with advice and when to come back.</li></ol>
      <p class="t-sm"><strong class="num">${ahead}</strong> waiting now · <strong class="num">${s.served + 3}</strong> seen today</p>
      <p class="t-xs muted">Video visits suit minor illnesses for adults. Children under 2 and pregnancy concerns need an in-person appointment.</p>
    </aside></div>`);
  }

  function validateForm() {
    const e = {};
    if (!ui.reason) e.reason = 'Choose the main reason for your visit.';
    if (!ui.answers.duration) e.duration = 'Say how long you have had it.';
    if (!ui.answers.fever) e.fever = 'Say whether you have had a temperature.';
    return e;
  }

  const offs = [
    on(el, 'change', '[data-reason]', (e, i) => { ui.reason = i.value; delete ui.errors.reason; }),
    on(el, 'change', '[data-answer]', (e, i) => { ui.answers[i.dataset.answer] = i.value; delete ui.errors[i.dataset.answer]; }),
    on(el, 'input', '[data-answer="severity"]', (e, i) => { ui.answers.severity = i.value; $('[data-sev-out]', el).textContent = `${i.value} / 10`; i.setAttribute('aria-valuetext', `${i.value} out of 10`); }),
    on(el, 'input', '[data-answer="note"]', (e, i) => { ui.answers.note = i.value; }),
    on(el, 'change', '[data-flag]', (e, i) => {
      ui.answers.flags = i.checked ? [...ui.answers.flags, i.value] : ui.answers.flags.filter((f) => f !== i.value);
      draw();
      el.querySelector(`[data-flag][value="${i.value}"]`)?.focus();
    }),
    on(el, 'submit', '[data-book]', (e) => {
      e.preventDefault();
      ui.errors = validateForm();
      if (Object.keys(ui.errors).length) { draw(); $('[data-error-summary]', el).focus(); return; }
      store.dispatch('visit:book', { reason: ui.reason, answers: { ...ui.answers } });
      ctx.toast('You are in the queue');
      ctx.navigate('waiting');
    }),
    store.subscribe((st, ev) => { if (ev === 'visit:book' || ev === 'visit:leave' || ev === 'consult:end' || ev === 'demo:reset') draw(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
