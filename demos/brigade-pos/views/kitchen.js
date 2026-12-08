// Kitchen display (custom): open tickets as cards on a rail, oldest first, filtered by station, each with a running
// timer that turns amber at 10 minutes and red past the mains target. The kitchen bumps a ticket when it goes to the
// pass and can recall the last one bumped.
import { html, setHTML, on, $, $$ } from '../../../assets/js/core/utils.js';
import { STATIONS, COURSES, tableOf, menuItem, isKitchen, minsSince, clock, MAINS_TARGET } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  let station = 'All';
  const tone = (m) => (m >= MAINS_TARGET ? 'late' : m >= 10 ? 'warn' : '');

  function items(t) {
    const c = store.state.checks.find((x) => x.id === t.check);
    const counts = {};
    (c?.lines || []).filter((l) => t.lines.includes(l.id)).forEach((l) => { counts[l.item] = (counts[l.item] || 0) + 1; });
    return Object.entries(counts).map(([id, q]) => `${q} × ${menuItem(id).name}`);
  }

  function draw() {
    const s = store.state;
    const focused = el.contains(document.activeElement) ? (document.activeElement.dataset.bump || document.activeElement.dataset.station || null) : null;
    const open = s.tickets.filter((t) => !t.bumpedAt && (station === 'All' || t.station === station)).sort((a, b) => a.firedAt.localeCompare(b.firedAt));
    const last = s.tickets.filter((t) => t.bumpedAt && t.check).sort((a, b) => b.bumpedAt.localeCompare(a.bumpedAt))[0];
    const counts = Object.fromEntries(STATIONS.map((x) => [x, s.tickets.filter((t) => !t.bumpedAt && t.station === x).length]));
    setHTML(el, html`<div class="bp-kds-bar">
        <div class="seg" role="group" aria-label="Station">${['All', ...STATIONS].map((x) => html`<button type="button" data-station="${x}" aria-pressed="${x === station}">${x}${x === 'All' ? '' : ` (${counts[x]})`}</button>`)}</div>
        ${last ? html`<button type="button" class="btn btn-sm" data-recall="${last.no}">Recall #${last.no}</button>` : ''}
      </div>
      ${isKitchen(ctx) ? '' : html`<p class="t-sm muted" style="margin-bottom:.6rem">The kitchen bumps tickets. Switch persona to Kitchen to bump.</p>`}
      ${open.length ? html`<ol class="bp-rail" aria-label="Open tickets, oldest first">${open.map((t) => { const m = minsSince(t.firedAt); return html`<li class="bp-ticket" data-ticket="${t.no}" data-tone="${tone(m)}">
        <div class="bp-ticket-h"><strong>#${t.no}</strong><span>${tableOf(t.table)?.name || ''}</span><span class="num bp-timer" data-elapsed="${t.firedAt}">${clock(m)}</span></div>
        <p class="t-xs bp-ticket-meta">${t.station} · ${COURSES[t.course]}</p>
        <ul class="bp-ticket-items">${items(t).map((x) => html`<li>${x}</li>`)}</ul>
        <button type="button" class="btn btn-sm bp-bump" data-bump="${t.no}">Bump #${t.no}</button>
      </li>`; })}</ol>` : html`<div class="empty"><strong>Rail clear</strong>No open tickets${station === 'All' ? '' : ` for ${station.toLowerCase()}`}.</div>`}
      <p class="t-xs muted" style="margin-top:.75rem">Amber from 10 minutes; red from ${MAINS_TARGET} minutes, the mains target.</p>`);
    if (focused) ($(`[data-bump="${focused}"]`, el) || $(`[data-station="${focused}"]`, el) || $('[data-bump]', el))?.focus();
  }
  function tick() {
    $$('[data-elapsed]', el).forEach((n) => { const m = minsSince(n.dataset.elapsed); n.textContent = clock(m); n.closest('[data-ticket]').dataset.tone = tone(m); });
  }

  const offs = [
    on(el, 'click', '[data-station]', (_e, b) => { station = b.dataset.station; draw(); $(`[data-station="${station}"]`, el)?.focus(); }),
    on(el, 'click', '[data-bump]', (_e, b) => {
      if (!isKitchen(ctx)) { ctx.toast('The kitchen bumps tickets. Switch persona to Kitchen.'); return; }
      const no = Number(b.dataset.bump); const t = store.state.tickets.find((x) => x.no === no);
      const next = b.closest('li').nextElementSibling?.querySelector('[data-bump]')?.dataset.bump;
      store.dispatch('ticket:bump', { no });
      ctx.toast(`#${no} to the pass: ${tableOf(t.table)?.name || ''} ${COURSES[t.course].toLowerCase()}`);
      ($(`[data-bump="${next}"]`, el) || $('[data-recall]', el))?.focus();
    }),
    on(el, 'click', '[data-recall]', (_e, b) => {
      if (!isKitchen(ctx)) { ctx.toast('The kitchen recalls tickets. Switch persona to Kitchen.'); return; }
      store.dispatch('ticket:recall', { no: Number(b.dataset.recall) }); ctx.toast(`#${b.dataset.recall} back on the rail`);
      $(`[data-bump="${b.dataset.recall}"]`, el)?.focus();
    }),
    store.subscribe(draw),
  ];
  const iv = setInterval(tick, 1000);
  draw();
  return () => { clearInterval(iv); offs.forEach((f) => f()); };
}
