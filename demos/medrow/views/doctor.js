// Doctor profile (custom): who they are, whether your plan covers them, and the week's calendar of real slots.
import { simLabel } from '../../../assets/js/core/notices.js';
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { MEMBER_PLAN } from '../seed.js';
import { inNetwork, costFor, distanceKm, openSlots } from '../store.js';

const REASONS = ['New skin concern', 'Mole check', 'Rash or eczema', 'Follow-up', 'Second opinion', 'Other'];

export function render(el, ctx) {
  const { store } = ctx;
  const ui = { slot: ctx.query?.get?.('slot') || '', booked: null, reason: 'New skin concern', alert: true };
  const docId = () => ctx.params?.[0] || store.state.selected || store.state.doctors[0].id;
  if (ctx.params?.[0] && ctx.params[0] !== store.state.selected) store.dispatch('doctor:open', { id: ctx.params[0] });

  function draw() {
    const s = store.state;
    const d = s.doctors.find((x) => x.id === docId());
    if (!d) {
      setHTML(el, html`<div class="empty"><strong>Doctor not found</strong><a href="#/search">Back to the search</a></div>`);
      return;
    }
    const net = inNetwork(d);
    const days = [];
    d.slots.forEach((x) => {
      const key = new Date(x.start).toDateString();
      let g = days.find((y) => y.key === key);
      if (!g) { g = { key, date: x.start, slots: [] }; days.push(g); }
      g.slots.push(x);
    });
    const chosen = d.slots.find((x) => x.id === ui.slot && !x.taken);
    const free = openSlots(d).length;
    setHTML(el, html`<div class="mr-profile">
      <header class="mr-head">
        <a class="btn btn-sm" href="#/search">${icon('arrow-left', 'icon-sm')} Results</a>
        <div class="mr-who"><span class="mr-mono" aria-hidden="true">${d.name.replace('Dr. ', '').split(' ').map((w) => w[0]).join('')}</span>
          <div><h2 class="mr-name">${d.name}</h2><p class="muted">${d.specialty} · ${d.practice} · <span class="num">${distanceKm(d)} km</span></p></div></div>
        <dl class="mr-facts"><div><dt>Your plan</dt><dd>${net ? html`<span class="chip" data-tone="ok">In network</span> ${MEMBER_PLAN}` : html`<span class="chip" data-tone="warn">Out of network</span> about €${costFor(d)} self-pay`}</dd></div>
          <div><dt>Rating</dt><dd><span class="num">${d.rating}</span> from ${d.reviews} visits</dd></div>
          <div><dt>Languages</dt><dd>${d.languages.join(', ')}</dd></div>
          <div><dt>Open this week</dt><dd><span class="num" data-free>${free}</span> slots</dd></div></dl>
        <p class="mr-about">${d.about}</p>
      </header>
      ${ui.booked ? html`<div class="mr-done" role="status" data-booked tabindex="-1">${icon('circle-check')}<div><strong>Booked with ${d.name}, ${fmt.dateTime(ui.booked.start)}</strong>
        <p class="t-sm">Reference ${ui.booked.id}. The slot is gone from the calendar below, and the practice has it in their diary.</p></div>
        <a class="btn btn-sm" href="#/bookings/${ui.booked.id}">My bookings</a></div>` : ''}
      <div class="mr-book">
        <section aria-labelledby="mr-cal-h">
          <h3 class="h4" id="mr-cal-h">Calendar · next ${days.length} working days</h3>
          <div class="mr-week" data-week>${days.map((g) => html`<div class="mr-day">
            <p class="mr-dayname">${new Date(g.date).toLocaleDateString('en-GB', { weekday: 'short' })} <span class="num">${new Date(g.date).getDate()}</span></p>
            ${g.slots.map((x) => (x.taken ? html`<span class="mr-taken" aria-label="${fmt.time(x.start)} taken">${fmt.time(x.start)}</span>`
              : html`<button type="button" class="mr-free" data-slot="${x.id}" aria-pressed="${x.id === ui.slot}">${fmt.time(x.start)}</button>`))}</div>`)}</div>
          <p class="t-xs muted" style="margin-top:.6rem">Struck-through times are already booked. Times shown are this demo's sample diary.</p>
        </section>
        <aside class="mr-confirm" aria-labelledby="mr-conf-h">
          <h3 class="h4" id="mr-conf-h">Book</h3>
          ${chosen ? html`<p class="mr-when" data-chosen>${new Date(chosen.start).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}<br><strong class="num">${fmt.time(chosen.start)}</strong> · 20 min</p>
            <div class="field"><label class="label" for="mr-reason">Reason</label>
              <select class="select" id="mr-reason" data-reason>${(d.specialty === 'Dermatology' ? REASONS : ['New problem', 'Follow-up', 'Check-up', 'Other']).map((r) => html`<option ${r === ui.reason ? html`selected` : ''}>${r}</option>`)}</select></div>
            <label class="check" style="margin-top:.75rem"><input type="checkbox" data-alert ${ui.alert ? html`checked` : ''}> Offer me an earlier slot if someone cancels</label>
            <p class="t-sm" style="margin-top:.75rem">${net ? 'Covered by your plan. No payment at booking.' : html`Out of network: about <strong>€${costFor(d)}</strong>, paid at the practice.`}</p>
            <button type="button" class="btn btn-primary btn-lg" data-confirm style="width:100%;margin-top:1rem">Book ${fmt.time(chosen.start)}</button>${simLabel()}`
          : html`<p class="t-sm muted">Choose a free time in the calendar.</p>`}
        </aside>
      </div></div>`);
  }

  const offs = [
    on(el, 'click', '[data-slot]', (e, b) => { ui.slot = b.dataset.slot; ui.booked = null; draw(); $('[data-confirm]', el)?.focus(); }),
    on(el, 'change', '[data-reason]', (e, sEl) => { ui.reason = sEl.value; }),
    on(el, 'change', '[data-alert]', (e, c) => { ui.alert = c.checked; }),
    on(el, 'click', '[data-confirm]', () => {
      const d = store.state.doctors.find((x) => x.id === docId());
      const slot = d.slots.find((x) => x.id === ui.slot);
      if (!slot || slot.taken) { ctx.toast('That slot was just taken. Choose another.', { tone: 'danger' }); ui.slot = ''; draw(); return; }
      store.dispatch('booking:create', { doctorId: d.id, slotId: slot.id, reason: ui.reason, alert: ui.alert });
      ui.booked = { id: store.state.lastBookingId, start: slot.start };
      ui.slot = '';
      draw();
      ctx.toast(`Booked ${d.name}`);
      $('[data-booked]', el)?.focus();
    }),
    store.subscribe((st, ev) => { if (ev !== 'booking:create') draw(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
