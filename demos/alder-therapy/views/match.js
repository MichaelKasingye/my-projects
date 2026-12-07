// Matching (custom): a safety check, eight questions one at a time, then ranked therapists with the reasons for each fit.
// The therapist persona sees the people matched to them instead.
import { html, setHTML, icon, on, $, fmt } from '../../../assets/js/core/utils.js';
import { healthNote } from '../../../assets/js/core/notices.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { QUESTIONS, ranked, fullName, nextOpening } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  let error = '';
  // "#/match?sample=1" shows sample matches (used for the preview and "see an example" links)
  if (ctx.query?.get('sample') === '1' && !store.state.match.done) {
    const sample = { focus: ['Anxiety', 'Work stress'], before: 'No', mode: 'Video', times: ['Evenings'], gender: 'No preference', language: 'English', approach: 'Practical and structured', pay: 'Harbor Mutual (simulated insurer)' };
    store.dispatch('match:safety', { value: 'No' });
    Object.entries(sample).forEach(([key, value]) => store.dispatch('match:answer', { key, value }));
    store.dispatch('match:step', { step: 7 });
    store.dispatch('match:complete');
  }

  function therapistView() {
    const s = store.state;
    setHTML(el, html`<div class="at-match">
      <p class="t-sm muted">You are viewing as Daniel Okoro, LPC. People see your profile when their answers fit; names are shortened until they book.</p>
      <section class="panel" aria-labelledby="at-inc-h"><div class="panel-head"><h2 class="at-h" id="at-inc-h">Matched to you this week</h2></div>
        <ul class="at-incoming">${s.incoming.map((i) => html`<li><strong>${i.who}</strong><span>${i.focus}</span><span class="num">${i.fit}% fit</span><span class="chip" data-tone="${i.status === 'Booked' ? 'ok' : i.status === 'Messaged' ? 'info' : 'neutral'}">${i.status}</span><span class="t-xs muted">${fmt.ago(i.at)}</span></li>`)}</ul></section>
    </div>`);
  }

  function draw() {
    if (ctx.persona === 'Therapist') { therapistView(); return; }
    const s = store.state;
    const m = s.match;
    if (m.safety === '') {
      setHTML(el, html`<div class="at-match at-narrow">${healthNote()}
        <section class="at-card" aria-labelledby="at-safe-h"><h2 class="at-q" id="at-safe-h" tabindex="-1">Before we start: are you in crisis, or thinking about harming yourself?</h2>
          <div class="at-actions"><button type="button" class="btn btn-primary btn-lg" data-safety="No">No, I am safe</button><button type="button" class="btn btn-lg" data-safety="Yes">Yes</button></div></section></div>`);
      return;
    }
    if (m.safety === 'Yes') {
      setHTML(el, html`<div class="at-match at-narrow"><section class="at-crisis" data-crisis aria-labelledby="at-cr-h">
        <h2 class="at-q" id="at-cr-h" tabindex="-1">Please get help now</h2>
        <p>Alder is not an emergency service and cannot respond quickly enough. Contact local emergency services, or a crisis line in your country. If you can, tell someone near you.</p>
        <p class="t-sm">When you are safe, matching will still be here.</p>
        <button type="button" class="btn" data-safety="No">I am safe now, continue</button></section></div>`);
      return;
    }
    if (!m.done) {
      const q = QUESTIONS[m.step];
      const val = m.answers[q.key];
      setHTML(el, html`<div class="at-match at-narrow">${healthNote()}
        <form class="at-card" data-question novalidate aria-labelledby="at-q-h">
          <p class="at-step t-xs">Question ${m.step + 1} of ${QUESTIONS.length}</p>
          <div class="at-progress" aria-hidden="true"><span style="width:${((m.step) / QUESTIONS.length) * 100}%"></span></div>
          <h2 class="at-q" id="at-q-h" tabindex="-1">${q.q}</h2>
          ${q.hint ? html`<p class="t-sm muted" id="at-q-hint">${q.hint}</p>` : ''}
          ${q.multi
            ? html`<div class="at-options" role="group" aria-labelledby="at-q-h">${q.options.map((o) => html`<button type="button" class="at-opt" data-multi="${o}" aria-pressed="${(val || []).includes(o)}">${o}</button>`)}</div>`
            : html`<div class="at-options" role="radiogroup" aria-labelledby="at-q-h">${q.options.map((o) => html`<button type="button" role="radio" class="at-opt" data-one="${o}" aria-checked="${val === o}">${o}</button>`)}</div>`}
          <span class="field-error" data-q-err role="alert">${error}</span>
          <div class="at-nav">${m.step ? html`<button type="button" class="btn" data-back>${icon('arrow-left', 'icon-sm')} Back</button>` : html`<span></span>`}
            <button type="submit" class="btn btn-primary">${m.step === QUESTIONS.length - 1 ? 'See my matches' : 'Next'}</button></div>
        </form></div>`);
      tidyRadios(el);
      return;
    }
    const list = ranked(m.answers).slice(0, 4);
    setHTML(el, html`<div class="at-match">
      <div class="at-results-head"><p class="t-sm">Ranked by how well each therapist fits your answers. Every match shows why.</p>
        <button type="button" class="btn btn-sm" data-restart>${icon('rotate-ccw', 'icon-sm')} Change my answers</button></div>
      <ol class="at-results" data-results>${list.map(({ t, fit, reasons, gaps }, i) => {
        const open = nextOpening(s.sessions, t);
        const mine = s.myTherapist === t.id;
        return html`<li class="at-result" data-therapist="${t.id}" data-mine="${mine}">
          <div class="at-fit"><span class="at-fit-n num">${fit}%</span><span class="t-xs">fit</span></div>
          <div class="at-body">
            <h2 class="at-name">${fullName(t)}${i === 0 ? html` <span class="tag">Best fit</span>` : ''}${mine ? html` <span class="chip" data-tone="ok">Your therapist</span>` : ''}</h2>
            <p class="t-sm muted">${t.focus.join(', ')} · ${t.years} years · ${t.modes.join(' or ')} · $${t.fee}</p>
            <p class="t-sm">${t.bio}</p>
            <ul class="at-why" aria-label="Why ${t.name} matched">${reasons.map((r) => html`<li data-kind="yes">${icon('check', 'icon-sm')} ${r}</li>`)}${gaps.map((g) => html`<li data-kind="no">${icon('minus', 'icon-sm')} ${g}</li>`)}</ul>
          </div>
          <div class="at-side">
            <p class="t-sm"><span class="muted">Next opening</span><br><strong>${open ? fmt.dateTime(open) : 'Full this week'}</strong></p>
            ${mine ? html`<a class="btn btn-primary" href="#/sessions">Book a first session</a><a class="btn" href="#/messages/th-${t.id}">Message</a>`
              : html`<button type="button" class="btn ${i === 0 ? 'btn-primary' : ''}" data-choose="${t.id}">Choose ${t.name.split(' ')[0]}</button>`}
          </div></li>`;
      })}</ol></div>`);
  }

  function answerAndFocus(sel) { draw(); $(sel, el)?.focus(); }

  const offs = [
    on(el, 'click', '[data-safety]', (e, b) => { store.dispatch('match:safety', { value: b.dataset.safety }); $('#at-q-h, #at-cr-h', el)?.focus(); }),
    on(el, 'click', '[data-one]', (e, b) => { const q = QUESTIONS[store.state.match.step]; error = ''; store.dispatch('match:answer', { key: q.key, value: b.dataset.one }); $(`[data-one="${CSS.escape(b.dataset.one)}"]`, el)?.focus(); }),
    radioKeys(el),
    on(el, 'click', '[data-multi]', (e, b) => {
      const q = QUESTIONS[store.state.match.step];
      const cur = store.state.match.answers[q.key] || [];
      const v = b.dataset.multi;
      error = '';
      if (cur.includes(v)) store.dispatch('match:answer', { key: q.key, value: cur.filter((x) => x !== v) });
      else if (cur.length >= q.multi) { error = `Choose up to ${q.multi}. Unselect one first.`; draw(); }
      else store.dispatch('match:answer', { key: q.key, value: [...cur, v] });
      $(`[data-multi="${CSS.escape(v)}"]`, el)?.focus();
    }),
    on(el, 'click', '[data-back]', () => { error = ''; store.dispatch('match:step', { step: store.state.match.step - 1 }); $('#at-q-h', el)?.focus(); }),
    on(el, 'submit', '[data-question]', (e) => {
      e.preventDefault();
      const m = store.state.match; const q = QUESTIONS[m.step]; const v = m.answers[q.key];
      if (!v || (Array.isArray(v) && !v.length)) { error = 'Choose an answer to continue.'; answerAndFocus('[data-q-err]'); return; }
      error = '';
      if (m.step === QUESTIONS.length - 1) { store.dispatch('match:complete'); requestAnimationFrame(() => $('.at-results-head p', el)?.scrollIntoView({ block: 'nearest' })); return; }
      store.dispatch('match:step', { step: m.step + 1 });
      $('#at-q-h', el)?.focus();
    }),
    on(el, 'click', '[data-restart]', () => { store.dispatch('match:restart'); $('#at-q-h', el)?.focus(); }),
    on(el, 'click', '[data-choose]', (e, b) => { store.dispatch('match:choose', { id: b.dataset.choose }); ctx.toast('Therapist chosen'); $(`[data-therapist="${b.dataset.choose}"] .btn-primary`, el)?.focus(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
