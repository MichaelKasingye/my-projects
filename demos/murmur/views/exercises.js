// Exercises (custom): a short list, then a guided player. Breathing follows a timed pacer; grounding steps advance by tap.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { EXERCISES, exercise } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  const ex = ctx.params?.[0] ? exercise(ctx.params[0]) : null;
  let timer = null;
  // player state
  const st = { running: false, cycle: 0, phase: 0, left: 0, step: 0, done: false, started: 0 };

  function list() {
    const done = store.state.completed;
    setHTML(el, html`<div class="mm-list">
      <p class="t-sm muted">Short, guided and private. Pick what fits the moment.</p>
      <ul class="mm-cards">${EXERCISES.map((x) => html`<li><a class="mm-card" href="#/exercises/${x.id}">
        <span class="mm-card-icon" aria-hidden="true">${icon(x.kind === 'breath' ? 'wind' : 'footprints', 'icon')}</span>
        <span class="mm-card-text"><strong>${x.name}</strong><span class="t-sm muted">${x.for} · ${x.minutes} min</span></span>
        ${icon('chevron-right', 'icon-sm')}</a></li>`)}</ul>
      ${done.length ? html`<p class="t-xs muted">This session: ${done.length} ${done.length === 1 ? 'exercise' : 'exercises'} finished.</p>` : ''}
    </div>`);
  }

  function phaseText() { return ex.phases[st.phase][0]; }

  function drawPlayer() {
    if (st.done) {
      setHTML(el, html`<div class="mm-done" data-done>
        <span class="mm-done-icon" aria-hidden="true">${icon('check', 'icon')}</span>
        <h2 class="mm-title" tabindex="-1" data-done-h>Well done</h2>
        <p>${ex.name}${ex.kind === 'breath' ? `, ${ex.cycles} rounds` : ''}. Notice how your body feels now.</p>
        <a class="btn btn-primary btn-lg" href="#/journal" data-log-mood>Log how you feel</a>
        <a class="btn" href="#/exercises">Back to exercises</a></div>`);
      $('[data-done-h]', el).focus();
      return;
    }
    if (ex.kind === 'breath') {
      const [label, secs] = ex.phases[st.phase];
      const kind = /in/i.test(label) && !/out/i.test(label) ? 'in' : /out/i.test(label) ? 'out' : 'hold';
      setHTML(el, html`<div class="mm-player">
        <p class="t-sm muted"><a href="#/exercises">Exercises</a> / ${ex.name}</p>
        <div class="mm-pacer" data-kind="${st.running ? kind : 'idle'}" style="--secs:${secs}s" aria-hidden="true"><span class="mm-count num">${st.running ? st.left : secs}</span></div>
        <p class="mm-phase" data-phase aria-live="polite">${st.running ? phaseText() : `${ex.cycles} rounds of ${ex.phases.map((p) => p[1]).join('-')}. Sit comfortably.`}</p>
        <p class="t-sm muted" data-cycle>Round ${Math.min(st.cycle + 1, ex.cycles)} of ${ex.cycles}</p>
        <div class="mm-controls">
          <button type="button" class="btn btn-primary btn-lg" data-toggle>${st.running ? html`${icon('pause', 'icon-sm')} Pause` : html`${icon('play', 'icon-sm')} ${st.started ? 'Resume' : 'Start'}`}</button>
          <button type="button" class="btn btn-quiet" data-finish>Skip to the end</button>
        </div></div>`);
      return;
    }
    setHTML(el, html`<div class="mm-player">
      <p class="t-sm muted"><a href="#/exercises">Exercises</a> / ${ex.name}</p>
      <ol class="mm-steps" aria-label="Steps">${ex.steps.map((s, i) => html`<li data-state="${i < st.step ? 'done' : i === st.step ? 'now' : 'next'}">${i < st.step ? html`<span class="sr-only">Done: </span>` : ''}${s}</li>`)}</ol>
      <div class="mm-controls"><button type="button" class="btn btn-primary btn-lg" data-next>${st.step === ex.steps.length - 1 ? 'Finish' : 'Next step'}</button></div></div>`);
  }

  function complete() {
    clearInterval(timer); timer = null;
    st.running = false; st.done = true;
    store.dispatch('exercise:complete', { id: ex.id, minutes: ex.minutes });
    drawPlayer();
  }

  function tick() {
    st.left -= 1;
    if (st.left > 0) { const c = $('.mm-count', el); if (c) c.textContent = String(st.left); return; }
    st.phase += 1;
    if (st.phase >= ex.phases.length) { st.phase = 0; st.cycle += 1; }
    if (st.cycle >= ex.cycles) { complete(); return; }
    st.left = ex.phases[st.phase][1];
    drawPlayer();
  }

  const offs = [
    on(el, 'click', '[data-toggle]', () => {
      if (st.running) { st.running = false; clearInterval(timer); timer = null; }
      else { st.running = true; if (!st.started) { st.started = Date.now(); st.left = ex.phases[0][1]; } timer = setInterval(tick, 1000); }
      drawPlayer();
      $('[data-toggle]', el).focus();
    }),
    on(el, 'click', '[data-finish]', () => complete()),
    on(el, 'click', '[data-next]', () => {
      if (st.step >= ex.steps.length - 1) { complete(); return; }
      st.step += 1; drawPlayer(); $('[data-next]', el).focus();
    }),
    () => clearInterval(timer),
  ];
  if (ex) drawPlayer(); else list();
  return () => offs.forEach((f) => f());
}
