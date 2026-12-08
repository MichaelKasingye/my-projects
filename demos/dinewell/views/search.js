// Find a table (custom): date, party size, time, area and cuisine. Results list only restaurants with a real table
// within an hour of the time; places that are full then, or have no table that size, are listed separately so the
// diner knows why. A slot books in one step.
import { html, setHTML, on, $, isoDay } from '../../../assets/js/core/utils.js';
import { RESTAURANTS, search, dayLabel, onDay, MAX_ONLINE, toHHMM } from '../store.js';
import { art, bookDialog } from './shared.js';

const DAYS = () => Array.from({ length: 8 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return isoDay(d); });
const TIMES = Array.from({ length: 17 }, (_, i) => toHHMM(17 * 60 + 30 + i * 15));

export function render(el, ctx) {
  const { store } = ctx;

  function draw() {
    const s = store.state; const q = s.search;
    const focusId = el.contains(document.activeElement) ? document.activeElement.id : '';
    const res = q.party > MAX_ONLINE ? [] : search(s, q);
    const open = res.filter((x) => x.kind === 'open');
    const full = res.filter((x) => x.kind === 'full');
    const size = res.filter((x) => x.kind === 'size');
    const sel = (id, label, opts, val) => html`<div class="field"><label class="label" for="${id}">${label}</label><select class="select" id="${id}">${opts.map(([v, l]) => html`<option value="${v}" ${String(v) === String(val) ? html`selected` : ''}>${l}</option>`)}</select></div>`;
    setHTML(el, html`<section class="dw-search" aria-label="Search">
        ${sel('dw-date', 'Date', DAYS().map((d) => [d, dayLabel(d)]), q.date)}
        ${sel('dw-party', 'People', Array.from({ length: 12 }, (_, i) => [i + 1, `${i + 1} ${i ? 'people' : 'person'}`]), q.party)}
        ${sel('dw-time', 'Time', TIMES.map((t) => [t, t]), q.time)}
        ${sel('dw-area', 'Area', [['', 'Any area'], ...[...new Set(RESTAURANTS.map((r) => r.area))].map((a) => [a, a])], q.area)}
        ${sel('dw-cuisine', 'Cuisine', [['', 'Any cuisine'], ...[...new Set(RESTAURANTS.map((r) => r.cuisine))].sort().map((c) => [c, c])], q.cuisine)}
      </section>
      <p class="dw-count" data-count aria-live="polite">${q.party > MAX_ONLINE ? `Groups over ${MAX_ONLINE} book by phone: call the restaurant directly.` : html`<strong>${open.length} restaurant${open.length === 1 ? '' : 's'}</strong> with a table for ${q.party} ${onDay(q.date)} around ${q.time}`}</p>
      ${open.length ? html`<ul class="dw-results">${open.map(({ r, slots }) => html`<li class="dw-card" data-result="${r.id}">
        <button type="button" class="dw-card-art" data-open-r="${r.id}" aria-label="Open ${r.name}">${art(r)}</button>
        <div class="dw-card-body">
          <h2 class="dw-card-h"><button type="button" class="link-btn" data-open-r="${r.id}">${r.name}</button></h2>
          <p class="t-sm muted">${r.cuisine} · ${r.area} · ${r.price}</p>
          <div class="dw-slots" role="group" aria-label="Times at ${r.name}">${slots.map((t) => html`<button type="button" class="btn btn-sm dw-slot" data-book="${r.id}" data-time="${t}">${t}</button>`)}</div>
        </div></li>`)}</ul>` : ''}
      ${full.length ? html`<p class="t-sm dw-also" data-full><strong>Full around ${q.time}:</strong> ${full.map((x) => x.r.name).join(', ')}. Try another time.</p>` : ''}
      ${size.length && q.party <= MAX_ONLINE ? html`<p class="t-sm dw-also" data-size><strong>No table for ${q.party}:</strong> ${size.map((x) => x.r.name).join(', ')}.</p>` : ''}`);
    if (focusId) $(`#${focusId}`, el)?.focus();
  }

  const offs = [
    on(el, 'change', '.dw-search select', (e) => {
      const map = { 'dw-date': 'date', 'dw-party': 'party', 'dw-time': 'time', 'dw-area': 'area', 'dw-cuisine': 'cuisine' };
      const k = map[e.target.id]; const v = k === 'party' ? Number(e.target.value) : e.target.value;
      store.dispatch('search:set', { [k]: v });
    }),
    on(el, 'click', '[data-open-r]', (_e, b) => ctx.navigate('restaurant', b.dataset.openR)),
    on(el, 'click', '[data-book]', (_e, b) => bookDialog(ctx, b.dataset.book, b.dataset.time)),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
