// Scribe (custom): transcript and draft note side by side. Selecting a sentence lights up the lines it came from.
import { html, setHTML, icon, fmt, on, $, $$ } from '../../../assets/js/core/utils.js';
import { TRANSCRIPT } from '../seed.js';

const STATUS_COPY = {
  Signed: 'This note was signed earlier today; its recording is not kept after signing.',
  Recording: 'Recording in progress in the consult room (simulated). The transcript appears when the consult ends.',
  Scheduled: 'This consult has not started. Recording begins when the patient is checked in.',
};

export function render(el, ctx) {
  const { store } = ctx;
  if (ctx.params?.[0] && ctx.params[0] !== store.state.activeId) store.dispatch('encounter:open', { id: ctx.params[0] });
  let picked = -1; // index of the sentence whose evidence is shown, as "S.2"

  function draw() {
    const s = store.state;
    const e = s.encounters.find((x) => x.id === s.activeId);
    const note = s.notes[e.id];
    const ev = new Set();
    if (note && picked !== -1) {
      const [k, i] = picked.split('.');
      note.sections.find((x) => x.key === k)?.sentences[Number(i)]?.ev.forEach((l) => ev.add(l));
    }
    setHTML(el, html`<div class="cn-bar">
        <label class="label" for="cn-enc">Encounter</label>
        <select class="select" id="cn-enc" data-enc>${s.encounters.map((x) => html`<option value="${x.id}" ${x.id === e.id ? html`selected` : ''}>${fmt.time(x.start)} · ${x.patient} · ${x.reason} (${x.status})</option>`)}</select>
        <span class="t-sm muted">${e.patient}, ${e.age} · ${e.reason}</span>
      </div>
      ${!e.hasTranscript ? html`<div class="empty"><strong>No transcript for this encounter</strong>${STATUS_COPY[e.status] || ''}
        <p style="margin-top:1rem"><button type="button" class="btn" data-goto="E-1030">Open the 10:30 consult (Folake Adeyemi)</button></p></div>` : html`
      <div class="cn-split">
        <section class="cn-pane" aria-labelledby="cn-tr-h">
          <header class="cn-pane-head"><h2 class="cn-h" id="cn-tr-h">${icon('mic', 'icon-sm')} Transcript</h2><span class="t-xs muted num">3 min 36 s · 2 speakers</span></header>
          <ol class="cn-transcript" data-transcript tabindex="0" aria-labelledby="cn-tr-h">${TRANSCRIPT.map((l) => html`<li class="cn-line" data-line="${l.id}" data-speaker="${l.speaker}" data-ev="${ev.has(l.id)}">
            <span class="cn-t num">${l.t}</span><span class="cn-who">${l.speaker === 'Clinician' ? 'Dr' : 'Pt'}</span><span>${l.text}</span></li>`)}</ol>
        </section>
        <section class="cn-pane" aria-labelledby="cn-dr-h">
          <header class="cn-pane-head"><h2 class="cn-h" id="cn-dr-h">${icon('file-text', 'icon-sm')} Draft note</h2><span class="tag">Simulated AI output</span></header>
          ${note ? html`<div class="cn-draft" data-draft>
              ${note.sections.map((sec) => html`<div class="cn-sec" data-sec="${sec.key}"><h3 class="cn-sec-h"><span>${sec.key}</span>${sec.title}${sec.state !== 'pending' ? html` <span class="chip" data-tone="${sec.state === 'rejected' ? 'danger' : 'ok'}">${sec.state}</span>` : ''}</h3>
                <p>${sec.sentences.map((x, i) => html`<button type="button" class="cn-sent" data-sent="${sec.key}.${i}" aria-pressed="${picked === `${sec.key}.${i}`}">${x.text}</button> `)}</p></div>`)}
              <div class="cn-sec"><h3 class="cn-sec-h"><span>Rx</span>Medications and allergies</h3>
                <p class="t-sm">${note.meds.map((m) => html`${m.name}, ${m.how}. `)}<strong>Allergy:</strong> ${note.allergies.map((a) => html`${a.name} (${a.reaction})`)}</p></div>
              <p class="t-xs muted">Select a sentence to see the transcript lines behind it. ${picked !== -1 ? html`<strong data-ev-count>${ev.size} ${ev.size === 1 ? 'line' : 'lines'} highlighted.</strong>` : ''}</p>
              <a class="btn btn-primary" href="#/review">Review and sign ${icon('arrow-right', 'icon-sm')}</a></div>`
            : html`<div class="cn-generate"><p>Clarion drafts a SOAP note from the transcript. Every sentence links back to what was said, so you can check it in seconds.</p>
              <button type="button" class="btn btn-primary btn-lg" data-generate>${icon('file-text', 'icon-sm')} Generate draft note</button>
              <p class="t-xs muted">Scripted demo output; no audio or text leaves this page.</p></div>`}
        </section>
      </div>`}`);
  }

  const offs = [
    on(el, 'change', '[data-enc]', (e, sel) => { picked = -1; store.dispatch('encounter:open', { id: sel.value }); }),
    on(el, 'click', '[data-goto]', (e, b) => { picked = -1; store.dispatch('encounter:open', { id: b.dataset.goto }); }),
    on(el, 'click', '[data-generate]', () => {
      store.dispatch('note:generate', { id: store.state.activeId });
      ctx.toast('Draft note ready (simulated)');
      $('[data-sent]', el)?.focus();
    }),
    on(el, 'click', '[data-sent]', (e, b) => {
      picked = picked === b.dataset.sent ? -1 : b.dataset.sent;
      draw();
      $(`[data-sent="${b.dataset.sent}"]`, el)?.focus();
      $$('[data-ev="true"]', el)[0]?.scrollIntoView({ block: 'nearest' });
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
