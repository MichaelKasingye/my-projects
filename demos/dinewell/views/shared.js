// Dinewell shared pieces: the plate artwork for a restaurant and the one-step booking dialog used from search and
// from the restaurant page.
import { html, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { restaurantOf, freeTable, clash, dayLabel, reminderText, MAX_ONLINE } from '../store.js';

/** A flat illustration: a plate on a cloth in the restaurant's colour. */
export function art(r, big = false) {
  const h = r.hue;
  return html`<svg class="dw-art" viewBox="0 0 320 ${big ? 180 : 140}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration for ${r.name}">
    <rect width="320" height="${big ? 180 : 140}" fill="hsl(${h} 45% 88%)"/>
    <rect x="0" y="${big ? 120 : 92}" width="320" height="60" fill="hsl(${h} 40% 78%)"/>
    <ellipse cx="160" cy="${big ? 96 : 74}" rx="${big ? 78 : 62}" ry="${big ? 46 : 36}" fill="#fff" stroke="hsl(${h} 25% 70%)" stroke-width="2"/>
    <ellipse cx="160" cy="${big ? 96 : 74}" rx="${big ? 50 : 40}" ry="${big ? 29 : 23}" fill="hsl(${h} 30% 96%)"/>
    <circle cx="${big ? 146 : 149}" cy="${big ? 92 : 71}" r="${big ? 13 : 10}" fill="hsl(${h} 60% 45%)"/>
    <circle cx="${big ? 172 : 170}" cy="${big ? 100 : 77}" r="${big ? 9 : 7}" fill="hsl(${(h + 90) % 360} 40% 42%)"/>
    <circle cx="${big ? 165 : 164}" cy="${big ? 84 : 65}" r="${big ? 6 : 5}" fill="hsl(${(h + 40) % 360} 70% 55%)"/>
    <rect x="${big ? 56 : 72}" y="${big ? 60 : 46}" width="6" height="${big ? 76 : 58}" rx="3" fill="hsl(${h} 15% 55%)"/>
    <rect x="${big ? 258 : 242}" y="${big ? 60 : 46}" width="6" height="${big ? 76 : 58}" rx="3" fill="hsl(${h} 15% 55%)"/>
  </svg>`;
}

/** Book a slot. Refuses parties above the online limit and clashes with the diner's own bookings before the form. */
export function bookDialog(ctx, rid, time) {
  const s = ctx.store.state; const r = restaurantOf(rid); const q = s.search;
  if (q.party > MAX_ONLINE) { ctx.toast(`Groups over ${MAX_ONLINE} book by phone with ${r.name}.`); return; }
  const c = clash(s, q.date, time);
  if (c) { ctx.toast(`You have a table at ${restaurantOf(c.r).name} at ${c.time} that evening. Cancel it first or choose another night.`, { tone: 'danger' }); return; }
  const fid = 'dw-book';
  const me = ctx.product.demo.demoUser;
  const fields = [
    { key: 'name', label: 'Name for the booking', required: true, maxLength: 60 },
    { key: 'phone', label: 'Mobile number', type: 'tel', required: true, pattern: '\\+?[0-9 ]{7,16}', patternMessage: 'Enter a mobile number, digits and spaces, optionally starting with +.', hint: 'For the confirmation and the day-before reminder.' },
    { key: 'occasion', label: 'Occasion', type: 'select', options: ['Birthday', 'Anniversary', 'Business', 'Other'] },
    { key: 'requests', label: 'Requests for the restaurant', type: 'textarea', maxLength: 200 },
  ];
  ctx.openDialog({
    title: `Book ${r.name}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="dw-book-sum" data-book-sum><strong>${dayLabel(q.date)} at ${time}</strong> · ${q.party} ${q.party === 1 ? 'person' : 'people'} · table for ${q.party >= 5 ? '2 hours' : '90 minutes'}</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, fields, { name: me.name })}</div>
      <p class="t-xs muted" style="margin-top:.75rem">No card needed. We send a reminder ${reminderText({ date: q.date })}; reply to confirm or cancel. Messages are simulated in this demo.</p></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Book table</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); $(`#${fid}-phone`, form).focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (!showErrors(form, errs, fid)) return;
        if (!freeTable(ctx.store.state, r, q.date, time, q.party)) { dlg.close(); ctx.toast(`${time} has just gone at ${r.name}. Pick another time.`, { tone: 'danger' }); return; }
        ctx.store.dispatch('booking:create', { r: r.id, date: q.date, time, party: q.party, name: v.name.trim(), phone: v.phone.trim(), occasion: v.occasion || '', requests: (v.requests || '').trim() });
        const b = ctx.store.state.reservations[ctx.store.state.reservations.length - 1];
        dlg.close();
        ctx.toast(`Booked: ${r.name}, ${dayLabel(q.date)} at ${time} for ${q.party}. Confirmation sent by SMS (simulated).`);
        ctx.navigate('bookings', b.id);
      });
    },
  });
}
