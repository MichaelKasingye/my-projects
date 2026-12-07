// Result (custom): where to go first, then why, possible causes and a summary to share.
import { html, setHTML, icon, fmt, on } from '../../../assets/js/core/utils.js';
import { healthNote } from '../../../assets/js/core/notices.js';
import { LEVELS, symptomLabel, triage } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;

  function draw() {
    const s = store.state;
    const id = ctx.params?.[0] || s.lastId || s.assessments[0]?.id;
    const a = s.assessments.find((x) => x.id === id);
    if (!a) {
      setHTML(el, html`<div class="empty"><strong>No result yet</strong>Answer a few questions to get one.<p style="margin-top:1rem"><a class="btn btn-primary" href="#/assess">Start an assessment</a></p></div>`);
      return;
    }
    const r = a.causes ? a : { ...a, ...triage(a.symptom, a.answers, s.profile) };
    const L = LEVELS[a.level];
    const order = ['self-care', 'pharmacy', 'gp-2d', 'gp-today', 'emergency'];
    setHTML(el, html`<article class="sr-result" data-result="${a.id}">
      <section class="sr-level" data-tone="${L.tone}" aria-labelledby="sr-level-h">
        <p class="t-xs">${symptomLabel(a.symptom)} · ${fmt.dateShort(a.at)} · ${a.id}</p>
        <h2 class="sr-level-h" id="sr-level-h" data-level>${L.label}</h2>
        <p>${L.action}</p>
        <ol class="sr-ladder" aria-label="Care levels, least to most urgent">${order.map((k) => html`<li data-on="${k === a.level}"><span class="sr-sr">${LEVELS[k].label}${k === a.level ? ' (your result)' : ''}</span></li>`)}</ol>
      </section>
      <section aria-labelledby="sr-why-h"><h3 class="h4" id="sr-why-h">Why</h3><p>${r.why}</p></section>
      <section aria-labelledby="sr-causes-h"><h3 class="h4" id="sr-causes-h">Possible causes</h3>
        <ol class="sr-causes">${r.causes.map(([name, how], i) => html`<li><span class="sr-rank num">${i + 1}</span><div><strong>${name}</strong><span class="t-sm muted">${how}</span></div></li>`)}</ol>
        <p class="t-xs muted">Ranked from your answers by scripted demo rules (simulated AI output). Only a clinician can diagnose.</p></section>
      <section aria-labelledby="sr-share-h"><h3 class="h4" id="sr-share-h">Share with a clinician</h3>
        ${a.shared && a.shareCode ? html`<p data-share>Summary code <strong class="num sr-code">${a.shareCode}</strong>. Read it out or show it at reception; it opens your answers and this result (simulated).</p>`
          : a.shared ? html`<p data-share>Shared with your GP practice.</p>`
          : html`<button type="button" class="btn" data-share-btn>${icon('share-2', 'icon-sm')} Create a summary code</button>`}</section>
      <div class="flex flex-wrap gap-2"><a class="btn btn-primary" href="#/history">History</a><a class="btn" href="#/assess">New assessment</a></div>
      ${healthNote()}
    </article>`);
  }

  const offs = [
    on(el, 'click', '[data-share-btn]', () => {
      const id = el.querySelector('[data-result]').dataset.result;
      store.dispatch('assessment:share', { id });
      ctx.toast('Summary code created');
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
