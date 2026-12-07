// Passes (custom): every pass over the station in the next 24 h, with an elevation profile per row.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { sparkline } from '../../../assets/js/core/chart.js';
import { upcomingPasses, passStatus, STATUS_TONES, utc, utcDay, compass, nowUnix } from '../orbit.js';
import { openSchedule } from './schedule-dialog.js';

export function render(el, ctx) {
  const { store } = ctx;
  const ui = { sat: ctx.query?.get('sat') || '', minEl: Number(ctx.query?.get('minEl') || 5) };

  function draw() {
    const s = store.state;
    const all = upcomingPasses(s);
    const list = all.filter((p) => (!ui.sat || p.satId === ui.sat) && p.maxEl >= ui.minEl);
    const focus = all.find((p) => p.id === s.focusPassId);
    const next = list.find((p) => p.aos > nowUnix());
    setHTML(el, html`
      <div class="pg-bar">
        <div class="field"><label class="label" for="pg-sat">Satellite</label>
          <select class="select" id="pg-sat" data-sat><option value="">All satellites</option>
          ${s.satellites.map((x) => html`<option value="${x.id}" ${x.id === ui.sat ? html`selected` : ''}>${x.name}</option>`)}</select></div>
        <div class="field"><label class="label" for="pg-min">Minimum elevation <span class="num" data-min-out>${ui.minEl}°</span></label>
          <input class="range" id="pg-min" type="range" min="5" max="60" step="5" value="${ui.minEl}" data-min></div>
        <p class="t-sm muted pg-count" aria-live="polite"><strong class="num">${list.length}</strong> passes in the next 24 h over ${s.station.name} (${s.station.lat}° N)${list.length > 60 ? ' · showing the next 60; narrow with the filters' : ''}</p>
      </div>
      ${next ? html`<div class="pg-next" data-next-pass>
        <span class="label">Next ${ui.sat ? `${next.satName} ` : ''}pass</span>
        <strong class="num">${utc(next.aos)} UTC</strong><span>${next.satName} · max ${next.maxEl}° · ${next.durationMin} min · rises ${compass(next.riseAz)}</span>
        <button class="btn btn-sm btn-primary" type="button" data-focus="${next.id}">Select this pass</button></div>` : ''}
      <div class="table-wrap"><table class="table cards pg-table">
        <caption class="sr-only">Upcoming passes</caption>
        <thead><tr><th scope="col">Satellite</th><th scope="col">Day</th><th scope="col" class="r">AOS (UTC)</th><th scope="col" class="r">LOS</th>
          <th scope="col" class="r">Max el.</th><th scope="col">Rise → set</th><th scope="col">Profile</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody data-passes>${list.length ? list.slice(0, 60).map((p) => {
          const st = passStatus(s, p);
          return html`<tr data-pass="${p.id}" data-window="${p.aos}-${p.los}" aria-selected="${p.id === s.focusPassId}">
            <td data-label="Satellite"><strong>${p.satName}</strong></td><td data-label="Day">${utcDay(p.aos)}</td>
            <td data-label="AOS" class="r num">${utc(p.aos)}</td><td data-label="LOS" class="r num">${utc(p.los)}</td>
            <td data-label="Max el." class="r num">${p.maxEl}°</td><td data-label="Rise → set" class="num">${compass(p.riseAz)} → ${compass(p.setAz)}</td>
            <td data-label="Profile">${sparkline(p.track.map((x) => x.el), { width: 90, height: 22, title: `${p.satName} elevation profile` })}</td>
            <td data-label="Status"><span class="chip" data-tone="${STATUS_TONES[st]}">${st}</span></td>
            <td data-label="Actions" class="r"><span class="flex gap-2 justify-end">
              <button class="btn btn-sm" type="button" data-focus="${p.id}" aria-label="Select ${p.satName} pass at ${utc(p.aos)}">Select</button>
              ${st === 'Scheduled' ? '' : html`<button class="btn btn-sm btn-primary" type="button" data-schedule="${p.id}" aria-label="Schedule ${p.satName} pass at ${utc(p.aos)}">Schedule</button>`}</span></td></tr>`;
        }) : html`<tr><td colspan="9"><div class="empty"><strong>No passes match</strong>Lower the minimum elevation or choose all satellites.</div></td></tr>`}</tbody>
      </table></div>
      ${focus ? html`<div class="pg-focus" data-focus-panel role="status">${icon('radar', 'icon-sm')}
        <span>Selected: <strong>${focus.satName}</strong> ${utcDay(focus.aos)} ${utc(focus.aos)} UTC, max ${focus.maxEl}°</span>
        <a class="btn btn-sm" href="#/sky">Open sky view</a>
        ${passStatus(s, focus) === 'Scheduled' ? html`<a class="btn btn-sm" href="#/schedule">In schedule</a>` : html`<button class="btn btn-sm btn-primary" type="button" data-schedule="${focus.id}">Schedule pass</button>`}</div>` : ''}`);
  }

  const passById = (id) => upcomingPasses(store.state).find((p) => p.id === id);
  const offs = [
    on(el, 'change', '[data-sat]', (e, s) => { ui.sat = s.value; draw(); $('[data-sat]', el).focus(); }),
    on(el, 'input', '[data-min]', (e, r) => { ui.minEl = Number(r.value); draw(); $('[data-min]', el).focus(); }),
    on(el, 'click', '[data-focus]', (e, b) => { store.dispatch('pass:focus', { passId: b.dataset.focus }); ctx.toast(`${passById(b.dataset.focus).satName} pass selected`); }),
    on(el, 'click', '[data-schedule]', (e, b) => openSchedule(ctx, passById(b.dataset.schedule))),
    store.subscribe(draw),
  ];
  const tick = setInterval(draw, 30000);
  draw();
  return () => { offs.forEach((f) => f()); clearInterval(tick); };
}
