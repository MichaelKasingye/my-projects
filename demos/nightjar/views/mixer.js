// Soundscapes (custom): layer volumes, presets, a sleep timer and saved mixes. Sliders update in place while dragged.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { LAYERS, PRESETS, mixName } from '../store.js';
import { nowCard, tickNow } from './now.js';

const TIMERS = [15, 30, 45, 60, 0];

export function render(el, ctx) {
  const { store } = ctx;
  let err = '';

  function draw() {
    const s = store.state;
    const lv = s.mix.levels;
    const any = Object.values(lv).some((v) => v > 0);
    setHTML(el, html`<div class="nj-mixer">
      ${nowCard(s.nowPlaying)}
      <section aria-labelledby="nj-pre-h"><h2 class="nj-kicker" id="nj-pre-h">Start from</h2>
        <div class="nj-presets">${[...PRESETS, ...s.savedMixes.map((m) => ({ ...m, saved: true }))].map((p) => html`<button type="button" class="btn btn-sm" data-preset="${p.id}">${p.saved ? icon('bookmark', 'icon-sm') : ''} ${p.name}</button>`)}</div></section>
      <section aria-labelledby="nj-lay-h"><h2 class="nj-kicker" id="nj-lay-h">Layers</h2>
        <ul class="nj-layers">${LAYERS.map((l) => html`<li data-layer="${l.id}" data-on="${lv[l.id] > 0}">
          <button type="button" class="nj-layer-btn" data-toggle="${l.id}" aria-pressed="${lv[l.id] > 0}">${icon(l.icon, 'icon')}<span>${l.label}</span></button>
          <label class="sr-only" for="nj-v-${l.id}">${l.label} volume</label>
          <input class="nj-range" type="range" id="nj-v-${l.id}" min="0" max="100" step="5" value="${lv[l.id]}" data-vol="${l.id}">
          <span class="nj-val num" data-val="${l.id}" aria-hidden="true">${lv[l.id]}</span></li>`)}</ul></section>
      <section aria-labelledby="nj-tim-h"><h2 class="nj-kicker" id="nj-tim-h">Sleep timer</h2>
        <div class="seg nj-seg" role="radiogroup" aria-labelledby="nj-tim-h">${TIMERS.map((m) => html`<button type="button" role="radio" aria-checked="${s.mix.timer === m}" data-timer="${m}">${m ? `${m} min` : 'Off'}</button>`)}</div>
        <p class="t-xs nj-muted">${s.mix.timer ? `Fades out between ${s.mix.timer - 2} and ${s.mix.timer} minutes.` : 'Plays until you stop it.'}</p></section>
      <div class="nj-go">
        <p class="nj-mixname" data-mixname>${mixName(lv)}</p>
        <button type="button" class="btn btn-primary btn-lg" data-start aria-describedby="nj-start-err">${icon('play', 'icon-sm')} Start soundscape</button>
        <span class="field-error" id="nj-start-err" data-start-err>${err}</span>
        ${any ? html`<form class="nj-save" data-save><label class="sr-only" for="nj-name">Name this mix</label>
          <input class="input" id="nj-name" maxlength="30" placeholder="Name this mix" data-name><button class="btn" type="submit">Save</button></form>` : ''}
      </div></div>`);
    tidyRadios(el);
  }

  function setLevel(id, v) {
    const li = el.querySelector(`[data-layer="${id}"]`);
    if (li) { li.dataset.on = String(v > 0); $(`[data-val="${id}"]`, el).textContent = String(v); }
    $('[data-mixname]', el).textContent = mixName({ ...store.state.mix.levels, [id]: v });
  }

  const offs = [
    // while dragging: update the label in place; on release: store it (and re-render)
    on(el, 'input', '[data-vol]', (e, r) => setLevel(r.dataset.vol, Number(r.value))),
    on(el, 'change', '[data-vol]', (e, r) => { err = ''; store.dispatch('mix:level', { layer: r.dataset.vol, value: Number(r.value) }); $(`#nj-v-${r.dataset.vol}`, el).focus(); }),
    on(el, 'click', '[data-toggle]', (e, b) => {
      const id = b.dataset.toggle; err = '';
      store.dispatch('mix:level', { layer: id, value: store.state.mix.levels[id] > 0 ? 0 : 50 });
      $(`[data-toggle="${id}"]`, el).focus();
    }),
    on(el, 'click', '[data-preset]', (e, b) => {
      const p = [...PRESETS, ...store.state.savedMixes].find((x) => x.id === b.dataset.preset);
      err = ''; store.dispatch('mix:preset', { levels: p.levels }); $(`[data-preset="${p.id}"]`, el).focus();
    }),
    on(el, 'click', '[data-timer]', (e, b) => { store.dispatch('mix:timer', { minutes: Number(b.dataset.timer) }); $(`[data-timer="${b.dataset.timer}"]`, el).focus(); }),
    radioKeys(el),
    on(el, 'click', '[data-start]', () => {
      if (!Object.values(store.state.mix.levels).some((v) => v > 0)) { err = 'Turn on at least one layer first.'; draw(); $('[data-start]', el).focus(); return; }
      store.dispatch('play:mix'); ctx.toast('Soundscape started');
    }),
    on(el, 'submit', '[data-save]', (e, f) => {
      e.preventDefault();
      const name = f.elements[0].value.trim() || mixName(store.state.mix.levels);
      store.dispatch('mix:save', { name }); ctx.toast(`Saved "${name}"`);
    }),
    on(el, 'click', '[data-stop]', () => { store.dispatch('play:stop'); ctx.toast('Stopped'); }),
    store.subscribe(draw),
    tickNow(el, store),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
