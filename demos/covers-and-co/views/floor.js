// Floor plan (custom): parties waiting to be seated beside the room plan. Picking a party marks the tables that fit
// and the scripted suggestion from the guest's likes and dislikes; tapping a table seats them, refusing tables that are
// taken, too small or held for a later booking, and asking before a table the guest dislikes or one far too big.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { TABLES, waiting, guestOf, surname, tableOf, occupant, heldFor, suggest, fitsParty, priorVisits, SITTING } from '../store.js';
import { finishDialog, noteDialog } from './shared.js';

export function render(el, ctx) {
  const { store } = ctx;
  let pick = ctx.params?.[0] && store.state.reservations.some((r) => r.id === ctx.params[0]) ? ctx.params[0] : null;

  function tableDialog(t) {
    const s = store.state; const r = occupant(s, t.id); const g = guestOf(s, r.guest);
    ctx.openDialog({
      title: `${t.id}: ${g.name}, ${r.covers}`,
      body: html`<dl class="kv"><dt>Seated</dt><dd>${r.seatedAt}</dd><dt>Allergies</dt><dd>${g.allergies || 'None recorded'}</dd><dt>Occasion</dt><dd>${r.occasion || 'None'}</dd><dt>Visits</dt><dd>${g.history.length}</dd></dl>
        ${g.notes.length ? html`<p class="t-sm" style="margin-top:.75rem"><strong>Latest note:</strong> ${g.notes[0].text}</p>` : ''}`,
      actions: html`<button class="btn" type="button" data-note>Add note</button><button class="btn btn-primary" type="button" data-finish>Finish table</button>`,
      onMount: (dlg) => {
        dlg.querySelector('[data-finish]').addEventListener('click', () => { dlg.close(); finishDialog(ctx, r); });
        dlg.querySelector('[data-note]').addEventListener('click', () => { dlg.close(); noteDialog(ctx, g.id, r.id); });
      },
    });
  }

  async function seat(t) {
    const s = store.state; const r = s.reservations.find((x) => x.id === pick); const g = guestOf(s, r.guest);
    if (occupant(s, t.id)) { ctx.toast(`${t.id} is taken by ${surname(guestOf(s, occupant(s, t.id).guest))}.`, { tone: 'danger' }); return; }
    if (!fitsParty(t, r.covers)) { ctx.toast(`${t.id} seats ${t.seats}; ${surname(g)} are ${r.covers}.`, { tone: 'danger' }); return; }
    const held = heldFor(s, t.id, r.id);
    if (held) { ctx.toast(`${t.id} is held for ${surname(guestOf(s, held.guest))} at ${held.time}.`, { tone: 'danger' }); return; }
    const bad = t.features.filter((f) => g.dislikes.includes(f));
    if (bad.length && !(await ctx.confirmDialog(`Seat ${surname(g)} at ${t.id}?`, `Their profile says they prefer not to sit ${bad.map((f) => (f === 'window' ? 'by the window' : f)).join(' or ')}.`, 'Seat anyway'))) return;
    if (t.seats > r.covers + 2 && !(await ctx.confirmDialog(`Use ${t.id} for ${r.covers}?`, `${t.id} seats ${t.seats}. A smaller table keeps it free for a larger party.`, 'Seat anyway'))) return;
    store.dispatch('res:seat', { id: r.id, table: t.id });
    pick = null;
    ctx.toast(`${surname(g)} seated at ${t.id}. Visit ${guestOf(store.state, r.guest).history.length} logged on their profile.`);
    draw(); $(`[data-table="${t.id}"]`, el)?.focus();
  }

  function draw() {
    const s = store.state;
    const list = waiting(s);
    if (pick && !list.some((r) => r.id === pick)) pick = null;
    const r = pick && s.reservations.find((x) => x.id === pick);
    const g = r && guestOf(s, r.guest);
    const sug = r ? suggest(s, r) : [];
    const best = sug[0];
    setHTML(el, html`<div class="cc-floor">
      <section class="panel cc-wait" aria-labelledby="cc-wait-h"><div class="panel-head"><h2 class="h4" id="cc-wait-h">To seat</h2><span class="t-xs muted">clock ${s.now}</span></div>
        <ul class="cc-wait-list">${list.map((x) => { const gg = guestOf(s, x.guest); return html`<li><button type="button" class="cc-pick" data-pick="${x.id}" aria-pressed="${x.id === pick}">
          <span class="num cc-pick-time">${x.time}</span><span class="cc-pick-name">${surname(gg)}, ${x.covers}</span>
          <span class="t-xs muted">${[x.status === 'Arrived' ? 'arrived' : '', priorVisits(gg) ? `${priorVisits(gg)} visits` : 'first visit', gg.allergies ? `allergy: ${gg.allergies.toLowerCase()}` : '', x.occasion.toLowerCase()].filter(Boolean).join(' · ')}</span></button></li>`; })}</ul>
        ${list.length ? '' : html`<p class="panel-body t-sm muted">Everyone booked tonight is seated.</p>`}
        <div class="panel-body"><button type="button" class="btn btn-sm" data-advance>Move clock on 15 min</button></div>
      </section>
      <section class="cc-plan-wrap" aria-label="Room">
        <div class="cc-hint" data-hint aria-live="polite">${r ? html`<p><strong>Seating ${g.name}, ${r.covers}</strong> (${r.time}). ${best ? html`Suggested (scripted from their profile): <strong data-suggested-id>${best.t.id}</strong>${best.why.length ? `, ${best.why.join(' and ')}` : ''}.` : 'No free table fits right now.'}
            ${sug.some((x) => x.avoid.length) ? html` Avoid ${sug.filter((x) => x.avoid.length).map((x) => x.t.id).join(', ')} (${[...new Set(sug.flatMap((x) => x.avoid))].join(', ')}).` : ''} Tap a table to seat them.</p>`
          : html`<p>Pick a party to seat, or tap a seated table to finish it or add a note.</p>`}</div>
        <div class="cc-plan" role="group" aria-label="Floor plan">
          ${TABLES.map((t) => { const o = occupant(s, t.id); const h = heldFor(s, t.id, pick); const fit = r && !o && !h && fitsParty(t, r.covers); const st = o ? 'seated' : h ? 'held' : 'free'; return html`<button type="button" class="cc-table" data-table="${t.id}" data-state="${st}" data-fit="${fit ? 'yes' : ''}" data-suggested="${best && best.t.id === t.id ? 'yes' : ''}" style="grid-column:${t.col};grid-row:${t.row}"
            aria-label="${t.id}, ${t.seats} seats, ${t.section}${t.features.length ? `, ${t.features.join(', ')}` : ''}, ${o ? `seated: ${surname(guestOf(s, o.guest))} ${o.covers} since ${o.seatedAt}` : h ? `held for ${surname(guestOf(s, h.guest))} at ${h.time}` : 'free'}${best && best.t.id === t.id ? ', suggested' : ''}">
            <span class="cc-tid">${t.id}</span><span class="t-xs">${t.seats} seats${t.features.length ? ` · ${t.features.join(', ')}` : ''}</span>
            <span class="cc-tst">${o ? `${surname(guestOf(s, o.guest))} ${o.covers} · ${o.seatedAt}` : h ? `Held ${h.time} ${surname(guestOf(s, h.guest))}` : best && best.t.id === t.id ? 'Suggested' : 'Free'}</span>
          </button>`; })}
        </div>
        <p class="t-xs muted" style="margin-top:.5rem">Tables are held from ${SITTING} minutes before a booking that has them. Window along the top; booths on the right.</p>
      </section></div>`);
  }

  const offs = [
    on(el, 'click', '[data-pick]', (_e, b) => { pick = pick === b.dataset.pick ? null : b.dataset.pick; draw(); $(`[data-pick="${b.dataset.pick}"]`, el)?.focus(); }),
    on(el, 'click', '[data-table]', (_e, b) => {
      const t = tableOf(b.dataset.table);
      if (pick) { seat(t); return; }
      if (occupant(store.state, t.id)) tableDialog(t); else ctx.toast(`${t.id} is free. Pick a party to seat first.`);
    }),
    on(el, 'click', '[data-advance]', () => { store.dispatch('clock:advance', { mins: 15 }); ctx.toast(`Clock ${store.state.now}`); $('[data-advance]', el)?.focus(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
