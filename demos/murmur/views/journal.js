// Journal (custom): a quick mood check-in, then the week on a chart with the days you did an exercise marked.
import { html, setHTML, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { barChart } from '../../../assets/js/core/chart.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { FEELINGS, exercise } from '../store.js';

const DAY = 864e5;

export function weekBars(moods, now = new Date()) {
  const out = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * DAY);
    const same = moods.filter((m) => new Date(m.at).toDateString() === d.toDateString());
    const last = same[same.length - 1];
    out.push({ label: i === 0 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' }), value: last ? last.score : 0,
      cls: last && last.exercise ? 'bar' : 'bar-2', has: Boolean(last), exercise: last?.exercise || '' });
  }
  return out;
}

export function render(el, ctx) {
  const { store } = ctx;
  const form = { score: null, feelings: [], note: '', beliefAfter: '' };
  let error = '';

  function draw() {
    const s = store.state;
    const just = s.justDid ? exercise(s.justDid) : null;
    const tr = s.saved.find((x) => x.id === s.lastRecord && x.beliefAfter == null);
    const bars = weekBars(s.moods);
    const withEx = s.moods.filter((m) => m.exercise); const without = s.moods.filter((m) => !m.exercise);
    const avg = (a) => (a.length ? a.reduce((x, m) => x + m.score, 0) / a.length : 0);
    const recent = [...s.moods].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);
    setHTML(el, html`<div class="mm-journal">
      <form class="mm-checkin" data-checkin novalidate aria-labelledby="mm-ci-h">
        <h2 class="mm-title" id="mm-ci-h">How are you feeling${just ? ' now' : ''}?</h2>
        ${just ? html`<p class="tag" data-after>After ${just.name}</p>` : ''}
        <div class="mm-scale" role="radiogroup" aria-labelledby="mm-scale-l" aria-describedby="mm-score-err">
          <span class="sr-only" id="mm-scale-l">Mood from 0, very low, to 10, very good</span>
          ${Array.from({ length: 11 }, (_, i) => html`<button type="button" role="radio" class="mm-num" aria-checked="${form.score === i}" aria-label="${i}${i === 0 ? ', very low' : i === 10 ? ', very good' : ''}" data-score="${i}">${i}</button>`)}
        </div>
        <div class="mm-ends t-xs muted" aria-hidden="true"><span>Very low</span><span>Very good</span></div>
        <span class="field-error" id="mm-score-err" data-score-err>${error}</span>
        <fieldset class="mm-fs"><legend class="label">Words that fit (optional)</legend>
          <div class="mm-feel">${FEELINGS.map((f) => html`<label class="mm-pill"><input type="checkbox" value="${f}" data-feel ${form.feelings.includes(f) ? html`checked` : ''}><span>${f}</span></label>`)}</div></fieldset>
        ${tr ? html`<div class="field"><label class="label" for="mm-belief">How much do you believe “${tr.thought}” now? (0–100, optional)</label>
          <input class="input" id="mm-belief" type="number" inputmode="numeric" min="0" max="100" value="${form.beliefAfter}" data-belief style="max-width:7rem">
          <span class="t-xs muted">It was ${tr.belief} when you wrote it.</span></div>` : ''}
        <div class="field"><label class="label" for="mm-note">Note (optional)</label>
          <input class="input" id="mm-note" maxlength="120" value="${form.note}" data-note placeholder="One line about today"></div>
        <button class="btn btn-primary btn-lg" type="submit">Save check-in</button>
      </form>
      <section class="mm-week" aria-labelledby="mm-wk-h">
        <h2 class="mm-title" id="mm-wk-h">Your week</h2>
        <div data-week>${barChart({ values: bars.map((b) => ({ label: b.label, value: b.value, cls: b.cls })), max: 10, height: 180, width: 360, title: `Mood over the last 7 days: ${bars.map((b) => `${b.label} ${b.has ? b.value : 'no check-in'}`).join(', ')}` })}</div>
        <p class="t-xs"><span class="legend-swatch" data-series="1"></span> did an exercise <span class="legend-swatch" data-series="2"></span> no exercise</p>
        ${withEx.length && without.length ? html`<p class="t-sm" data-insight>Days with an exercise averaged <strong class="num">${fmt.num(avg(withEx), 1)}</strong>, other days <strong class="num">${fmt.num(avg(without), 1)}</strong>.</p>` : ''}
        <ol class="mm-entries" data-entries>${recent.map((m) => html`<li><span class="mm-score num">${m.score}</span>
          <span><strong>${fmt.dateShort(m.at)} ${fmt.time(m.at)}</strong>${m.feelings.length ? ` · ${m.feelings.join(', ')}` : ''}${m.exercise && exercise(m.exercise) ? html`<span class="t-xs muted"> · after ${exercise(m.exercise).name}</span>` : ''}
          ${m.note ? html`<br><span class="t-sm muted">${m.note}</span>` : ''}</span></li>`)}</ol>
      </section></div>`);
    tidyRadios(el);
  }

  const offs = [
    on(el, 'click', '[data-score]', (e, b) => { form.score = Number(b.dataset.score); error = ''; draw(); $(`[data-score="${form.score}"]`, el).focus(); }),
    radioKeys(el),
    on(el, 'change', '[data-feel]', (e, c) => { form.feelings = c.checked ? [...form.feelings, c.value] : form.feelings.filter((x) => x !== c.value); }),
    on(el, 'input', '[data-note]', (e, i) => { form.note = i.value; }),
    on(el, 'input', '[data-belief]', (e, i) => { form.beliefAfter = i.value; }),
    on(el, 'submit', '[data-checkin]', (e) => {
      e.preventDefault();
      if (form.score == null) { error = 'Choose a number from 0 to 10.'; draw(); $('[data-score="5"]', el).focus(); return; }
      const b = form.beliefAfter === '' ? null : Math.max(0, Math.min(100, Number(form.beliefAfter)));
      store.dispatch('mood:log', { score: form.score, feelings: [...form.feelings], note: form.note.trim(), exercise: store.state.justDid || '', beliefAfter: b });
      Object.assign(form, { score: null, feelings: [], note: '', beliefAfter: '' });
      ctx.toast('Check-in saved');
      requestAnimationFrame(() => $('#mm-wk-h', el)?.scrollIntoView({ block: 'start' }));
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
