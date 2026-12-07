// Player (custom): a quiet screen with a progress ring and one cue at a time. Time runs for real; a labelled
// control jumps to the end for demo purposes.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { playable, streak } from '../store.js';
import { nextUp } from './today.js';

const R = 92; const C = 2 * Math.PI * R;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function render(el, ctx) {
  const { store } = ctx;
  const [kind, id] = ctx.params || [];
  const p = kind && id ? playable(kind, id) : null;
  let timer = null; let elapsed = 0; let running = false; let finished = false; let before = 0;

  if (!p) {
    const last = store.state.lastPlayed;
    const n = nextUp(store.state);
    setHTML(el, html`<div class="st-empty"><h2 class="st-display">Nothing playing</h2>
      <p>Pick something from <a href="#/today">Today</a>, a <a href="#/courses">course</a> or the <a href="#/library">library</a>.</p>
      ${n ? html`<a class="btn btn-primary" href="${n.href}">${icon('play', 'icon-sm')} ${n.day.title} · ${n.day.minutes} min</a>` : ''}
      ${last ? html`<p class="t-sm muted">Last played: ${playable(last.kind, last.id)?.title}</p>` : ''}</div>`);
    return () => {};
  }
  const total = p.minutes * 60;

  function cue() { return p.cues[Math.min(p.cues.length - 1, Math.floor((elapsed / total) * p.cues.length))]; }

  function draw() {
    if (finished) {
      const st = streak(store.state.history);
      setHTML(el, html`<div class="st-player st-finished" data-finished>
        <p class="st-kicker">Session complete</p>
        <h2 class="st-display" tabindex="-1" data-fin-h>${p.title}</h2>
        <p class="st-streak-line" data-streak-after>Streak: <strong class="num">${st.days}</strong> days${st.days > before ? html` <span class="tag">+1</span>` : ''}</p>
        <fieldset class="st-feel"><legend class="t-sm">How do you feel now?</legend>
          <div class="seg" role="group" aria-label="How do you feel now">${['Calmer', 'About the same', 'More restless'].map((f) => html`<button type="button" data-feel="${f}" aria-pressed="false">${f}</button>`)}</div></fieldset>
        ${p.kind === 'course' ? html`<a class="btn btn-primary" href="#/courses/${p.courseId}">Back to the course</a>` : html`<a class="btn btn-primary" href="#/today">Back to today</a>`}
      </div>`);
      $('[data-fin-h]', el).focus();
      return;
    }
    const frac = Math.min(1, elapsed / total);
    setHTML(el, html`<div class="st-player">
      <p class="st-kicker">${p.sub}</p>
      <h2 class="st-display st-player-t">${p.title}</h2>
      <div class="st-ring" role="progressbar" aria-label="Session progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${Math.round(elapsed)}" aria-valuetext="${mmss(elapsed)} of ${mmss(total)}">
        <svg viewBox="0 0 220 220" aria-hidden="true"><circle class="st-ring-bg" cx="110" cy="110" r="${R}"/><circle class="st-ring-fg" cx="110" cy="110" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 110 110)"/></svg>
        <span class="st-time num" data-time>${mmss(total - elapsed)}</span>
      </div>
      <p class="st-cue" aria-live="polite" data-cue>${running || elapsed ? cue() : 'Press play when you are settled.'}</p>
      <div class="st-controls">
        <button type="button" class="btn st-round" data-back aria-label="Back 15 seconds" ${elapsed ? '' : html`disabled`}>${icon('rotate-ccw', 'icon-sm')}</button>
        <button type="button" class="btn btn-primary st-round st-play" data-play aria-label="${running ? 'Pause' : 'Play'}">${icon(running ? 'pause' : 'play', 'icon')}</button>
        <span class="st-round" aria-hidden="true"></span>
      </div>
      <button type="button" class="link-btn t-sm" data-skip>Skip to the end (demo)</button>
    </div>`);
  }

  function update() {
    // light-touch update each second so focus stays on the play button
    const frac = Math.min(1, elapsed / total);
    const fg = el.querySelector('.st-ring-fg'); if (fg) fg.setAttribute('stroke-dashoffset', String(C * (1 - frac)));
    const t = $('[data-time]', el); if (t) t.textContent = mmss(total - elapsed);
    const ring = el.querySelector('.st-ring'); if (ring) { ring.setAttribute('aria-valuenow', String(Math.round(elapsed))); ring.setAttribute('aria-valuetext', `${mmss(elapsed)} of ${mmss(total)}`); }
    const c = $('[data-cue]', el); if (c && c.textContent !== cue()) c.textContent = cue();
    const b = $('[data-back]', el); if (b) b.disabled = !elapsed;
  }

  function finish() {
    clearInterval(timer); timer = null; running = false;
    before = streak(store.state.history).days;
    store.dispatch('session:complete', { kind: p.kind, id: p.id });
    finished = true;
    draw();
  }

  const offs = [
    on(el, 'click', '[data-play]', () => {
      running = !running;
      if (running) timer = setInterval(() => { elapsed += 1; if (elapsed >= total) finish(); else update(); }, 1000);
      else { clearInterval(timer); timer = null; }
      draw(); $('[data-play]', el).focus();
    }),
    on(el, 'click', '[data-back]', () => { elapsed = Math.max(0, elapsed - 15); update(); }),
    on(el, 'click', '[data-skip]', () => finish()),
    on(el, 'click', '[data-feel]', (e, b) => {
      el.querySelectorAll('[data-feel]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      store.dispatch('session:feel', { feeling: b.dataset.feel });
      ctx.toast('Noted');
    }),
    () => clearInterval(timer),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
