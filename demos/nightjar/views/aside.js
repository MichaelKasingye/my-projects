// Desktop side panel: tonight at a glance (playing, mix levels, check-in) and the last seven evenings.
import { html, setHTML } from '../../../assets/js/core/utils.js';
import { LAYERS, MOODS, eveningOf, mixName } from '../store.js';
import { fortnight } from './checkins.js';

export function aside(el, ctx) {
  const draw = () => {
    const s = ctx.store.state;
    const n = s.nowPlaying;
    const ci = s.checkins.find((c) => eveningOf(c.at) === eveningOf(new Date()));
    const week = fortnight(s.checkins).slice(-7);
    const on = LAYERS.filter((l) => s.mix.levels[l.id] > 0);
    setHTML(el, html`<section class="nj-aside" aria-labelledby="nj-aside-h">
      <h2 class="nj-aside-h" id="nj-aside-h">Tonight</h2>
      <dl class="nj-aside-kv"><dt>Playing</dt><dd>${n ? `${n.title}${n.timer ? `, ${n.timer}-minute timer` : ''}` : 'Nothing yet'}</dd>
        <dt>Your mix</dt><dd>${on.length ? mixName(s.mix.levels) : 'No layers on'}</dd>
        <dt>Check-in</dt><dd>${ci ? MOODS.find((m) => m.id === ci.mood).label : html`Not yet. <a href="#/tonight">Check in</a>`}</dd></dl>
      ${on.length ? html`<ul class="nj-aside-levels" aria-label="Layer volumes">${on.map((l) => html`<li><span>${l.label}</span><span class="nj-count-bar" aria-hidden="true"><span style="width:${s.mix.levels[l.id]}%"></span></span><span class="num">${s.mix.levels[l.id]}</span></li>`)}</ul>` : ''}
      <h2 class="nj-aside-h">Last seven evenings</h2>
      <p class="t-sm">${week.map((d) => (d.mood ? MOODS.find((m) => m.id === d.mood).label : 'no check-in')).join(', ')}</p>
      <p class="t-xs nj-muted">${week.filter((d) => d.minutes).length} nights with sound. <a href="#/checkins">All check-ins</a></p>
    </section>`);
  };
  ctx.store.subscribe(draw);
  draw();
}
