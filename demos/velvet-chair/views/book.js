// Book (custom): service, stylist and a real open slot. Only times that fit the whole service are offered.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { HOURS } from '../seed.js';
import { eur, CLIENT } from '../store.js';

const STEP = 30;

export function dayStart(offset) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

const active = (b) => b.status === 'Booked' || b.status === 'Paid';

/** Open start times (minutes from midnight) for a stylist on a day, for a service of `minutes` length. */
export function openSlots(state, stylistId, offset, minutes) {
  const d0 = dayStart(offset).getTime();
  const taken = state.bookings.filter((b) => b.resource === stylistId && active(b))
    .map((b) => [new Date(b.start).getTime(), new Date(b.start).getTime() + b.duration * 60e3]);
  const out = [];
  for (let m = HOURS[0] * 60; m + minutes <= HOURS[1] * 60; m += STEP) {
    const s = d0 + m * 60e3; const e = s + minutes * 60e3;
    if (s < Date.now() + 30 * 60e3) continue;
    if (taken.some(([a, b]) => s < b && a < e)) continue;
    out.push(m);
  }
  return out;
}

const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function render(el, ctx) {
  const { store } = ctx;
  if (ctx.params?.[0] && ctx.params[0] !== store.state.draft.salonId) store.dispatch('salon:open', { id: ctx.params[0] });
  const salonPersona = ctx.persona === 'Salon';
  let confirmed = null;

  function draw() {
    const s = store.state;
    const d = s.draft;
    const salon = s.salons.find((x) => x.id === d.salonId) || s.salons[0];
    const services = s.services.filter((x) => x.salonId === salon.id);
    const stylists = s.stylists.filter((x) => x.salonId === salon.id);
    const service = services.find((x) => x.id === d.serviceId);
    const stylist = stylists.find((x) => x.id === d.stylistId);
    const slots = service && stylist ? openSlots(s, stylist.id, d.dayOffset, service.minutes) : [];
    const cats = [...new Set(services.map((x) => x.category))];
    const days = Array.from({ length: 7 }, (_, i) => i);
    const ready = service && stylist && d.time !== '' && slots.includes(Number(d.time));

    setHTML(el, html`
      <header class="vc-salon" style="--salon:${salon.tone}">
        <div><p class="label">${salon.area} · ${salon.priceLevel} · ${salon.focus}</p><h2 class="vc-salon-name">${salon.name}</h2>
          <p class="t-sm muted">${salon.address} · ${salon.rating} average from ${salon.reviews} visits</p></div>
        <a class="btn btn-sm" href="#/discover">${icon('arrow-left', 'icon-sm')} All salons</a>
      </header>
      ${confirmed ? html`<div class="vc-done" role="status" data-confirmed>
        ${icon('circle-check')}<div><strong>Booked: ${confirmed.title} with ${confirmed.stylist}, ${fmt.dateTime(confirmed.start)}</strong>
        <p class="t-sm">Reference ${confirmed.id}. The slot is now blocked on the salon calendar.</p></div>
        <span class="flex gap-2"><a class="btn btn-sm" href="#/appointments">My appointments</a><a class="btn btn-sm" href="#/calendar">Salon calendar</a></span></div>` : ''}
      <div class="vc-book">
        <div class="vc-steps">
          <section aria-labelledby="vc-s1"><h3 class="vc-step" id="vc-s1"><span>1</span> Service</h3>
            ${cats.map((c) => html`<p class="label vc-cat">${c}</p><div class="vc-options" role="radiogroup" aria-label="${c} services">
              ${services.filter((x) => x.category === c).map((x) => html`<button type="button" role="radio" aria-checked="${x.id === d.serviceId}" class="vc-opt" data-service="${x.id}">
                <span class="vc-opt-name">${x.name}</span><span class="t-xs muted">${x.minutes} min</span><strong class="num">${eur(x.price)}</strong></button>`)}</div>`)}
          </section>
          <section aria-labelledby="vc-s2"><h3 class="vc-step" id="vc-s2"><span>2</span> Stylist</h3>
            <div class="vc-options" role="radiogroup" aria-label="Stylists">${stylists.map((x) => {
              const free = service ? openSlots(s, x.id, d.dayOffset, service.minutes).length : null;
              return html`<button type="button" role="radio" aria-checked="${x.id === d.stylistId}" class="vc-opt vc-stylist" data-stylist="${x.id}">
                <span class="avatar" aria-hidden="true">${x.name.split(' ').map((w) => w[0]).join('')}</span>
                <span><span class="vc-opt-name">${x.name}</span><span class="t-xs muted" style="display:block">${x.role} · ${x.years} yrs</span></span>
                ${free !== null ? html`<span class="t-xs ${free ? '' : 'muted'}">${free ? `${free} times free` : 'Full this day'}</span>` : ''}</button>`;
            })}</div>
          </section>
          <section aria-labelledby="vc-s3"><h3 class="vc-step" id="vc-s3"><span>3</span> Day and time</h3>
            <div class="vc-days" role="radiogroup" aria-label="Day">${days.map((i) => {
              const dd = dayStart(i);
              return html`<button type="button" role="radio" aria-checked="${i === d.dayOffset}" class="vc-day" data-day="${i}">
                <span>${dd.toLocaleDateString('en-GB', { weekday: 'short' })}</span><strong>${dd.getDate()}</strong></button>`;
            })}</div>
            ${!service || !stylist ? html`<p class="t-sm muted" style="margin-top:.75rem">Choose a service and a stylist to see open times.</p>`
              : slots.length ? html`<div class="vc-slots" role="radiogroup" aria-label="Open times">${slots.map((m) => html`<button type="button" role="radio"
                  aria-checked="${String(m) === String(d.time)}" class="vc-slot" data-time="${m}">${hhmm(m)}</button>`)}</div>
                <p class="t-xs muted" style="margin-top:.5rem">Only times where ${stylist.name.split(' ')[0]} is free for the full ${service.minutes} minutes are shown.</p>`
              : html`<div class="empty" style="margin-top:.75rem"><strong>${stylist.name.split(' ')[0]} is fully booked this day</strong>Try another day or stylist.</div>`}
          </section>
        </div>
        <aside class="vc-summary" aria-labelledby="vc-sum-h">
          <h3 class="h4" id="vc-sum-h">Your booking</h3>
          <dl class="kv"><dt>Service</dt><dd>${service ? service.name : '—'}</dd><dt>Stylist</dt><dd>${stylist ? stylist.name : '—'}</dd>
            <dt>When</dt><dd>${d.time !== '' && service ? `${dayStart(d.dayOffset).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${hhmm(Number(d.time))}–${hhmm(Number(d.time) + service.minutes)}` : '—'}</dd>
            <dt>Price</dt><dd class="num">${service ? eur(service.price) : '—'}</dd></dl>
          ${salonPersona ? html`<div class="field" style="margin-top:1rem"><label class="label" for="vc-client">Client name</label>
            <input class="input" id="vc-client" maxlength="40" placeholder="Walk-in client" data-client></div>` : ''}
          <button class="btn btn-primary btn-lg" type="button" data-confirm ${ready ? '' : html`disabled`} style="width:100%;margin-top:1rem">Confirm booking</button>
          <p class="t-xs muted" style="margin-top:.6rem">Pay at the salon after your visit. Free cancellation up to 24 h before.</p>
        </aside>
      </div>`);
    tidyRadios(el);
  }

  const offs = [
    radioKeys(el),
    on(el, 'click', '[data-service]', (e, b) => { confirmed = null; store.dispatch('draft:update', { serviceId: b.dataset.service, time: '' }); el.querySelector(`[data-service="${b.dataset.service}"]`)?.focus(); }),
    on(el, 'click', '[data-stylist]', (e, b) => { confirmed = null; store.dispatch('draft:update', { stylistId: b.dataset.stylist, time: '' }); el.querySelector(`[data-stylist="${b.dataset.stylist}"]`)?.focus(); }),
    on(el, 'click', '[data-day]', (e, b) => { store.dispatch('draft:update', { dayOffset: Number(b.dataset.day), time: '' }); el.querySelector(`[data-day="${b.dataset.day}"]`)?.focus(); }),
    on(el, 'click', '[data-time]', (e, b) => { store.dispatch('draft:update', { time: b.dataset.time }); el.querySelector(`[data-time="${b.dataset.time}"]`)?.focus(); }),
    on(el, 'click', '[data-confirm]', () => {
      const s = store.state;
      const d = s.draft;
      const service = s.services.find((x) => x.id === d.serviceId);
      // re-check at confirm time: the slot may have been taken in the salon calendar meanwhile
      if (!openSlots(s, d.stylistId, d.dayOffset, service.minutes).includes(Number(d.time))) {
        ctx.toast('That time was just taken. Pick another.', { tone: 'danger' });
        store.dispatch('draft:update', { time: '' });
        return;
      }
      const start = new Date(dayStart(d.dayOffset).getTime() + Number(d.time) * 60e3).toISOString();
      const client = $('[data-client]', el)?.value.trim();
      const stylist = s.stylists.find((x) => x.id === d.stylistId);
      store.dispatch('booking:create', { start, client: salonPersona ? (client || 'Walk-in client') : CLIENT });
      confirmed = { id: store.state.lastBookingId, title: service.name, stylist: stylist.name.split(' ')[0], start };
      draw();
      ctx.toast(`Booked ${service.name} with ${stylist.name.split(' ')[0]}`);
      $('[data-confirmed]', el)?.scrollIntoView({ block: 'nearest' });
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
