// Restaurant (custom): one restaurant's page with menu highlights and every time that evening for the chosen party,
// bookable or taken, read from its reservation book. Save it to favourites from here.
import { html, setHTML, on, $, isoDay } from '../../../assets/js/core/utils.js';
import { RESTAURANTS, restaurantOf, slotsOf, available, fits, dayLabel, onDay, MAX_ONLINE, sitting } from '../store.js';
import { art, bookDialog } from './shared.js';

const DAYS = () => Array.from({ length: 8 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return isoDay(d); });

export function render(el, ctx) {
  const { store } = ctx;
  const id = ctx.params?.[0];

  function list() {
    setHTML(el, html`<section class="panel"><div class="panel-head"><h2 class="h4">Restaurants</h2></div><div class="panel-body">
      <ul class="dw-rlist">${RESTAURANTS.map((r) => html`<li><button type="button" class="link-btn" data-open-r="${r.id}">${r.name}</button> <span class="t-sm muted">${r.cuisine} · ${r.area}</span></li>`)}</ul></div></section>`);
  }

  function draw() {
    const r = id && restaurantOf(id);
    if (!r) { list(); return; }
    const s = store.state; const q = s.search;
    const focusId = el.contains(document.activeElement) ? (document.activeElement.id || document.activeElement.dataset.time && `t-${document.activeElement.dataset.time}`) : '';
    const fav = s.favourites.includes(r.id);
    const tooBig = q.party > MAX_ONLINE || !r.tables.some((t) => fits(t.seats, q.party));
    const open = tooBig ? [] : available(s, r, q.date, q.party);
    setHTML(el, html`<div class="dw-rest">
      <div class="dw-rest-art">${art(r, true)}</div>
      <section class="dw-rest-main">
        <div class="dw-rest-h"><div><h2 class="dw-rest-name" id="dw-r-h">${r.name}</h2><p class="muted">${r.cuisine} · ${r.area} · ${r.price}</p></div>
          <button type="button" class="btn" data-fav aria-pressed="${fav}">${fav ? 'Saved' : 'Save'}</button></div>
        <p>${r.blurb}</p>
        <h3 class="dw-sub">From the menu</h3>
        <ul class="dw-dishes">${r.dishes.map((d) => html`<li>${d}</li>`)}</ul>
      </section>
      <section class="panel dw-rest-book" aria-labelledby="dw-times-h">
        <div class="panel-head"><h3 class="h4" id="dw-times-h">Book a table</h3></div>
        <div class="panel-body">
          <div class="dw-rest-q">
            <div class="field"><label class="label" for="dw-r-date">Date</label><select class="select" id="dw-r-date">${DAYS().map((d) => html`<option value="${d}" ${d === q.date ? html`selected` : ''}>${dayLabel(d)}</option>`)}</select></div>
            <div class="field"><label class="label" for="dw-r-party">People</label><select class="select" id="dw-r-party">${Array.from({ length: 12 }, (_, i) => html`<option value="${i + 1}" ${i + 1 === q.party ? html`selected` : ''}>${i + 1}</option>`)}</select></div>
          </div>
          ${tooBig ? html`<p class="t-sm" data-too-big>${q.party > MAX_ONLINE ? `Groups over ${MAX_ONLINE} book by phone.` : `${r.name} has no table for ${q.party}. Its largest seats ${Math.max(...r.tables.map((t) => t.seats))}.`}</p>`
            : html`<p class="t-sm" data-open-count>${open.length ? `${open.length} time${open.length === 1 ? '' : 's'} free for ${q.party} ${onDay(q.date)}. Tables are held for ${sitting(q.party) === 120 ? '2 hours' : '90 minutes'}.` : `Fully booked for ${q.party} ${onDay(q.date)}. Try another night.`}</p>
            <ul class="dw-times" aria-label="Times">${slotsOf(r).map((t) => html`<li>${open.includes(t) ? html`<button type="button" class="btn btn-sm dw-slot" id="t-${t}" data-book="${r.id}" data-time="${t}">${t}</button>` : html`<span class="dw-taken" data-taken="${t}"><span class="sr-only">Taken: </span>${t}</span>`}</li>`)}</ul>`}
        </div>
      </section></div>`);
    if (focusId) $(`#${CSS.escape(focusId)}`, el)?.focus();
  }

  const offs = [
    on(el, 'click', '[data-open-r]', (_e, b) => ctx.navigate('restaurant', b.dataset.openR)),
    on(el, 'click', '[data-fav]', () => { store.dispatch('fav:toggle', { id }); ctx.toast(store.state.favourites.includes(id) ? `${restaurantOf(id).name} saved to favourites` : `${restaurantOf(id).name} removed from favourites`); $('[data-fav]', el)?.focus(); }),
    on(el, 'change', '#dw-r-date', (e) => store.dispatch('search:set', { date: e.target.value })),
    on(el, 'change', '#dw-r-party', (e) => store.dispatch('search:set', { party: Number(e.target.value) })),
    on(el, 'click', '[data-book]', (_e, b) => bookDialog(ctx, b.dataset.book, b.dataset.time)),
    store.subscribe(draw),
  ];
  if (id && restaurantOf(id)) store.dispatch('restaurant:open', { id });
  else draw();
  return () => offs.forEach((f) => f());
}
