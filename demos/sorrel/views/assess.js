// Assess (custom): pick the main symptom, then one plain question at a time. A warning sign ends it straight away.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { healthNote } from '../../../assets/js/core/notices.js';
import { SYMPTOMS } from '../seed.js';
import { questionsFor, symptomLabel } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;

  function draw() {
    const s = store.state;
    const ses = s.session;
    if (!ses) {
      const p = s.profile;
      setHTML(el, html`<div class="sr-start">
        <h2 class="sr-q">What is bothering you most?</h2>
        <div class="sr-grid">${SYMPTOMS.map((x) => html`<button type="button" class="sr-choice" data-symptom="${x.id}">${x.label}</button>`)}</div>
        <p class="t-sm muted">Using your profile: ${p.age}, ${p.sex.toLowerCase()}${p.conditions.length ? `, ${p.conditions.join(', ').toLowerCase()}` : ''}. <a href="#/profile">Edit</a></p>
        <p class="sr-urgent">${icon('triangle-alert', 'icon-sm')} Chest pain, trouble breathing or signs of a stroke: do not use Sorrel. Contact emergency services now.</p>
        ${healthNote()}</div>`);
      return;
    }
    const qs = questionsFor(ses.symptom);
    const q = qs[ses.step];
    const pct = Math.round((ses.step / qs.length) * 100);
    setHTML(el, html`<div class="sr-flow">
      <div class="sr-progress"><span class="t-xs muted">${symptomLabel(ses.symptom)} · question ${ses.step + 1} of ${qs.length}</span>
        <div class="meter" role="progressbar" aria-label="Assessment progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div>
      <h2 class="sr-q" id="sr-q" tabindex="-1" data-question="${q.key}">${q.q}</h2>
      ${q.hint ? html`<p class="t-sm muted">${q.hint}</p>` : ''}
      ${q.type === 'scale'
        ? html`<div class="sr-scale" role="group" aria-labelledby="sr-q">${Array.from({ length: 11 }, (_, i) => html`<button type="button" class="sr-num" data-answer="${i}" aria-pressed="${String(ses.answers[q.key]) === String(i)}">${i}</button>`)}</div>
          <div class="flex justify-between t-xs muted"><span>None</span><span>Worst imaginable</span></div>`
        : html`<div class="sr-options" role="group" aria-labelledby="sr-q">${q.options.map((o) => html`<button type="button" class="sr-choice" data-answer="${o}" aria-pressed="${ses.answers[q.key] === o}">${o}</button>`)}</div>`}
      <div class="flex justify-between" style="margin-top:1.5rem">
        <button type="button" class="btn btn-quiet" data-back ${ses.step === 0 ? html`disabled` : ''}>${icon('arrow-left', 'icon-sm')} Back</button>
        <button type="button" class="btn btn-quiet" data-cancel>Start again</button></div>
      ${healthNote()}</div>`);
    $('#sr-q', el)?.focus();
  }

  const offs = [
    on(el, 'click', '[data-symptom]', (e, b) => store.dispatch('assess:start', { symptom: b.dataset.symptom })),
    on(el, 'click', '[data-answer]', (e, b) => {
      const ses = store.state.session;
      const qs = questionsFor(ses.symptom);
      const q = qs[ses.step];
      const value = b.dataset.answer;
      // a warning sign or the last question ends the assessment
      if ((q.flag && value === q.flag) || ses.step === qs.length - 1) {
        store.state.session.answers[q.key] = value;
        store.dispatch('assess:finish');
        ctx.navigate('result', store.state.lastId);
        return;
      }
      store.dispatch('assess:answer', { key: q.key, value });
    }),
    on(el, 'click', '[data-back]', () => store.dispatch('assess:back')),
    on(el, 'click', '[data-cancel]', () => store.dispatch('assess:cancel')),
    store.subscribe((st, ev) => { if (ev !== 'assess:finish') draw(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
