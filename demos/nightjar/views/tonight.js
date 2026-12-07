// Tonight (custom): a one-tap evening check-in, a story picked for that mood, and whatever is playing.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { MOODS, STORIES, SUGGEST } from '../store.js';
import { nowCard, tickNow } from './now.js';

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const todays = s.checkins.find((c) => new Date(c.at).toDateString() === new Date().toDateString());
    const hour = new Date().getHours();
    const greet = hour >= 18 || hour < 4 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon';
    const pick = todays ? STORIES.find((x) => x.id === SUGGEST[todays.mood]) : null;
    setHTML(el, html`<div class="nj-tonight">
      <p class="nj-greet">${greet}, ${ctx.product.demo.demoUser.name.split(' ')[0]}.</p>
      ${nowCard(s.nowPlaying)}
      <section class="nj-checkin" aria-labelledby="nj-ci-h">
        <h2 class="nj-h" id="nj-ci-h">How did today feel?</h2>
        <div class="nj-moods" role="group" aria-labelledby="nj-ci-h">${MOODS.map((m) => html`<button type="button" class="nj-mood" data-mood="${m.id}" aria-pressed="${todays?.mood === m.id}">
          <strong>${m.label}</strong><span>${m.hint}</span></button>`)}</div>
        ${todays ? html`<p class="t-sm nj-muted" data-checked role="status">Saved for tonight. You can change it until morning.</p>` : ''}
      </section>
      ${pick ? html`<section class="nj-pick" aria-labelledby="nj-pick-h" data-pick>
        <p class="nj-kicker">For a ${MOODS.find((m) => m.id === todays.mood).label.toLowerCase()} evening</p>
        <h2 class="nj-pick-t" id="nj-pick-h">${pick.title}</h2>
        <p class="nj-muted">${pick.blurb}</p>
        <p class="t-sm nj-muted">Read by ${pick.narrator} · ${pick.minutes} min</p>
        <div class="flex gap-2 flex-wrap"><button type="button" class="btn btn-primary" data-play-story="${pick.id}">${icon('play', 'icon-sm')} Play story</button>
          <a class="btn" href="#/mixer">Make a soundscape</a></div>
      </section>` : html`<p class="nj-muted t-sm">Check in and Nightjar suggests a story for how the day went.</p>`}
    </div>`);
  }
  const offs = [
    on(el, 'click', '[data-mood]', (e, b) => { store.dispatch('checkin:log', { mood: b.dataset.mood }); $(`[data-mood="${b.dataset.mood}"]`, el).focus(); }),
    on(el, 'click', '[data-play-story]', (e, b) => { store.dispatch('play:story', { id: b.dataset.playStory }); ctx.toast('Story started'); }),
    on(el, 'click', '[data-stop]', () => { store.dispatch('play:stop'); ctx.toast('Stopped'); }),
    store.subscribe(draw),
    tickNow(el, store),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
