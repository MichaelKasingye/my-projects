// The "now playing" card shared by Tonight and Soundscapes, with a live countdown and the fade-out note.
import { html, icon } from '../../../assets/js/core/utils.js';
import { FADE_MIN } from '../store.js';

export function remaining(n, now = Date.now()) {
  if (!n || !n.timer) return null;
  return Math.max(0, n.timer * 60 - Math.floor((now - new Date(n.startedAt).getTime()) / 1000));
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function nowCard(n) {
  if (!n) return '';
  const left = remaining(n);
  const fading = left != null && left <= FADE_MIN * 60;
  return html`<section class="nj-now" data-now aria-labelledby="nj-now-h">
    <div class="nj-now-row"><span class="nj-pulse" aria-hidden="true"></span><p class="nj-kicker" id="nj-now-h">Now playing · ${n.kind}</p></div>
    <p class="nj-now-title">${n.title}</p>
    <p class="t-sm nj-muted">${n.narrator ? `Read by ${n.narrator} · ` : ''}${left == null ? 'No timer, plays until you stop it' : html`<span data-left class="num">${mmss(left)}</span> left${fading ? ', fading out' : ` · fades out over the last ${FADE_MIN} minutes`}`}</p>
    <p class="t-xs nj-muted">Sound is not played in this demo.</p>
    <button type="button" class="btn btn-sm" data-stop>${icon('square', 'icon-sm')} Stop</button>
  </section>`;
}

/** Tick the countdown text once a second without re-rendering the view. */
export function tickNow(el, store) {
  const id = setInterval(() => {
    const n = store.state.nowPlaying;
    const left = remaining(n);
    const t = el.querySelector('[data-left]');
    if (t && left != null) t.textContent = mmss(left);
    if (n && left === 0) store.dispatch('play:stop');
  }, 1000);
  return () => clearInterval(id);
}
