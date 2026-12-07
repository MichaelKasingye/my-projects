// scheduler: day (by resource) and week (by day) calendar with a booking flow and conflict detection.
import { html, setHTML, $, on, icon, fmt } from '../core/utils.js';
import { renderFields, validate, readForm, showErrors } from '../core/form-validation.js';

const DAY = 864e5;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

/** True when [aStart, aEnd) overlaps [bStart, bEnd). Exported for unit tests. */
export function overlaps(aStart, aEnd, bStart, bEnd) { return aStart < bEnd && bStart < aEnd; }

export function findConflict(events, { resource, start, minutes }, o) {
  const s = new Date(start).getTime(); const e = s + minutes * 60e3;
  return events.find((ev) => ev[o.resourceKey] === resource && (o.isActive ? o.isActive(ev) : ev.status !== 'Cancelled')
    && overlaps(s, e, new Date(ev[o.startKey]).getTime(), new Date(ev[o.startKey]).getTime() + ev[o.durationKey] * 60e3));
}

export function mount(el, o) {
  o = { resourceKey: 'resource', startKey: 'start', durationKey: 'duration', hours: [8, 18], slotMinutes: 30, days: 5, ...o };
  const { ctx } = o;
  const store = ctx.store;
  let mode = o.defaultMode || 'day';
  let anchor = startOfDay(o.startDate ? o.startDate(ctx) : new Date());
  const resources = () => (typeof o.resources === 'function' ? o.resources(ctx) : o.resources);
  let weekResource = resources()[0]?.id;
  const slotsPerDay = ((o.hours[1] - o.hours[0]) * 60) / o.slotMinutes;
  const events = () => store.state[o.collection] || [];
  const titleOf = (ev) => (o.title ? o.title(ev) : ev.title);

  function columns() {
    if (mode === 'day') return resources().map((r) => ({ key: r.id, label: r.name, date: anchor, resource: r.id }));
    // o.weekdaysOnly: the week view lists the next o.days working days, skipping Saturday and Sunday
    const dates = [];
    for (let i = 0; dates.length < o.days && i < o.days + 7; i += 1) {
      const d = new Date(anchor.getTime() + i * DAY);
      if (!o.weekdaysOnly || ![0, 6].includes(d.getDay())) dates.push(d);
    }
    return dates.map((d) => ({ key: d.toISOString(), label: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }), date: d, resource: weekResource }));
  }

  function draw() {
    const cols = columns();
    const rowsTpl = `2.25rem repeat(${slotsPerDay}, minmax(2.1rem, auto))`;
    const colsTpl = `4rem repeat(${cols.length}, minmax(8rem, 1fr))`;
    const evs = events().filter((ev) => (o.isActive ? o.isActive(ev) : ev.status !== 'Cancelled'));
    const placed = [];
    cols.forEach((c, ci) => {
      evs.forEach((ev) => {
        const st = new Date(ev[o.startKey]);
        if (ev[o.resourceKey] !== c.resource || startOfDay(st).getTime() !== startOfDay(c.date).getTime()) return;
        const mins = st.getHours() * 60 + st.getMinutes() - o.hours[0] * 60;
        if (mins < 0 || mins >= (o.hours[1] - o.hours[0]) * 60) return;
        const row = Math.floor(mins / o.slotMinutes) + 2;
        const span = Math.max(1, Math.round(ev[o.durationKey] / o.slotMinutes));
        placed.push({ ev, row, span, col: ci + 2 });
      });
    });
    // slots covered by an event get no "book" button, so the tab order only holds free times
    const busy = new Set(placed.flatMap((p) => Array.from({ length: p.span }, (_, k) => `${p.col}:${p.row + k}`)));
    const resSel = mode === 'week' ? html`<label class="label" for="sch-res">${o.resourceLabel || 'Resource'}</label>
      <select class="select" id="sch-res" data-res style="width:auto">${resources().map((r) => html`<option value="${r.id}" ${r.id === weekResource ? html`selected` : ''}>${r.name}</option>`)}</select>` : '';
    setHTML(el, html`
      <div class="flex flex-wrap items-center gap-2" style="margin-bottom:var(--gap)">
        <div class="seg" role="group" aria-label="Calendar view">
          <button type="button" data-mode="day" aria-pressed="${mode === 'day'}">Day</button>
          <button type="button" data-mode="week" aria-pressed="${mode === 'week'}">Week</button>
        </div>
        <button class="btn btn-sm btn-icon" type="button" data-step="-1" aria-label="Previous">${icon('chevron-left', 'icon-sm')}</button>
        <button class="btn btn-sm" type="button" data-today>Today</button>
        <button class="btn btn-sm btn-icon" type="button" data-step="1" aria-label="Next">${icon('chevron-right', 'icon-sm')}</button>
        <strong class="t-sm" data-range>${mode === 'day' ? fmt.date(anchor) : `${fmt.dateShort(columns()[0].date)} – ${fmt.dateShort(columns()[columns().length - 1].date)}`}</strong>
        <span class="flex items-center gap-2" style="margin-left:auto">${resSel}</span>
      </div>
      <p class="t-xs muted" style="margin-bottom:.5rem">${o.hint || 'Select an empty slot to book it. Booked slots cannot be double-booked.'}</p>
      <div class="cal" style="grid-template-columns:${colsTpl};grid-template-rows:${rowsTpl}" role="group" aria-label="${o.ariaLabel || 'Calendar'}">
        <div style="grid-row:1;grid-column:1"></div>
        ${cols.map((c, ci) => html`<div class="label" style="grid-row:1;grid-column:${ci + 2};padding:.5rem;border-left:1px solid var(--brand-border)">${c.label}</div>`)}
        ${Array.from({ length: slotsPerDay }, (_, si) => {
          const m = o.hours[0] * 60 + si * o.slotMinutes;
          const t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
          return html`<div class="t-xs muted" style="grid-row:${si + 2};grid-column:1;padding:.2rem .4rem;border-top:1px solid var(--brand-border)">${si % 2 === 0 ? t : ''}</div>
            ${cols.map((c, ci) => html`<div class="cal-slot" style="grid-row:${si + 2};grid-column:${ci + 2}">
              ${o.readOnly || busy.has(`${ci + 2}:${si + 2}`) ? '' : html`<button class="free" type="button" data-slot="${ci}:${m}" aria-label="Book ${c.label} at ${t}"></button>`}</div>`)}`;
        })}
        ${placed.map((p) => {
          const inner = html`<strong>${fmt.time(p.ev[o.startKey])}</strong> ${titleOf(p.ev)}${o.subtitle && o.subtitle(p.ev) ? html`<br><span class="muted">${o.subtitle(p.ev)}</span>` : ''}`;
          const pos = `grid-row:${p.row} / span ${p.span};grid-column:${p.col};margin:2px;text-align:left;border-top:0;border-right:0;border-bottom:0;color:var(--brand-text)`;
          const tone = o.eventTone ? o.eventTone(p.ev) : '';
          // o.canOpen(ev) false: the block is shown but has no details to open (e.g. someone else's booking)
          return o.canOpen && !o.canOpen(p.ev)
            ? html`<div class="cal-event" data-tone="${tone || 'muted'}" style="${pos}">${inner}</div>`
            : html`<button type="button" class="cal-event" data-tone="${tone}" data-event="${p.ev.id}" style="${pos};cursor:pointer">${inner}</button>`;
        })}
      </div>`);
  }

  function book(ci, minute) {
    const c = columns()[ci];
    const start = new Date(c.date); start.setHours(0, minute, 0, 0);
    const fid = 'sch-book';
    const b = o.booking || {};
    const fields = [
      ...(b.fields || []),
      { key: 'duration', label: 'Length (minutes)', type: 'select', options: (b.durations || [30, 60, 90]).map(String), required: true },
    ];
    const resName = resources().find((r) => r.id === c.resource)?.name;
    ctx.openDialog({
      title: b.title || 'New booking',
      label: 'booking',
      body: html`<form id="${fid}" novalidate>
        <p class="t-sm" style="margin-bottom:1rem"><strong>${resName}</strong> · ${fmt.date(start)} at ${fmt.time(start)}</p>
        <div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div style="display:grid;gap:.9rem">${renderFields(fid, fields, { duration: String((b.durations || [30])[0]), ...(b.defaults ? b.defaults(ctx) : {}) })}</div>
        ${b.simulated ? html`<p class="sim-label" style="margin-top:1rem">${icon('info', 'icon-sm')} Simulated — no real transaction</p>` : ''}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">${b.submitLabel || 'Book'}</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const vals = readForm(form, fields);
          const errors = validate(fields, vals);
          const minutes = Number(vals.duration);
          const end = start.getTime() + minutes * 60e3;
          const dayEnd = new Date(start); dayEnd.setHours(o.hours[1], 0, 0, 0);
          if (!errors.duration && end > dayEnd.getTime()) errors.duration = `That runs past ${o.hours[1]}:00. Choose a shorter length.`;
          const clash = !errors.duration && findConflict(events(), { resource: c.resource, start: start.toISOString(), minutes }, o);
          if (clash) errors.duration = `Conflict: ${resName} is already booked ${fmt.time(clash[o.startKey])}–${fmt.time(new Date(clash[o.startKey]).getTime() + clash[o.durationKey] * 60e3)} (${titleOf(clash)}).`;
          if (!showErrors(form, errors, fid)) return;
          const rec = { [o.resourceKey]: c.resource, [o.startKey]: start.toISOString(), [o.durationKey]: minutes, status: 'Booked', ...(b.build ? b.build(vals, ctx) : vals) };
          rec[o.durationKey] = minutes;
          if (b.action) store.dispatch(b.action, rec);
          else store.dispatch('record:create', { collection: o.collection, record: rec, prefix: b.prefix || 'BK', label: 'booking', log: b.log ? b.log(rec, resName) : `Booked ${titleOf(rec)} with ${resName}, ${fmt.dateTime(rec[o.startKey])}` });
          dlg.close();
          ctx.toast(`Booked ${fmt.time(start)} with ${resName}`);
        });
      },
    });
  }

  function openEvent(id) {
    const ev = events().find((x) => String(x.id) === String(id));
    if (!ev) return;
    const resName = resources().find((r) => r.id === ev[o.resourceKey])?.name;
    ctx.openDrawer({
      title: titleOf(ev),
      body: html`<dl class="kv"><dt>When</dt><dd>${fmt.dateTime(ev[o.startKey])} · ${ev[o.durationKey]} min</dd>
        <dt>${o.resourceLabel || 'Resource'}</dt><dd>${resName}</dd><dt>Status</dt><dd>${ev.status}</dd>
        ${(o.eventFields || []).map((f) => html`<dt>${f.label}</dt><dd>${ev[f.key] ?? '—'}</dd>`)}</dl>`,
      // o.eventActions(ev, ctx) -> [{label, primary?, run(ev, ctx)}]: product actions shown before Cancel
      actions: (() => {
        const extra = o.eventActions ? o.eventActions(ev, ctx) : [];
        const cancel = !o.readOnly && (!o.canCancel || o.canCancel(ev, ctx));
        if (!extra.length && !cancel) return null;
        return html`${extra.map((a, i) => html`<button class="btn ${a.primary ? 'btn-primary' : ''}" type="button" data-ev-action="${i}">${a.label}</button>`)}
          ${cancel ? html`<button class="btn btn-danger" type="button" data-cancel>Cancel booking</button>` : ''}`;
      })(),
      onMount: (dlg) => {
        const extra = o.eventActions ? o.eventActions(ev, ctx) : [];
        dlg.querySelectorAll('[data-ev-action]').forEach((b) => b.addEventListener('click', () => { dlg.close(); extra[Number(b.dataset.evAction)].run(ev, ctx); }));
        dlg.querySelector('[data-cancel]')?.addEventListener('click', () => {
          store.dispatch('record:update', { collection: o.collection, id: ev.id, patch: { status: 'Cancelled' }, label: 'booking', log: `Cancelled ${titleOf(ev)} (${fmt.dateTime(ev[o.startKey])})` });
          dlg.close();
          ctx.toast('Booking cancelled');
        });
      },
    });
  }

  const offs = [
    on(el, 'click', '[data-mode]', (e, b) => { mode = b.dataset.mode; draw(); }),
    on(el, 'click', '[data-step]', (e, b) => { anchor = new Date(anchor.getTime() + Number(b.dataset.step) * (mode === 'day' ? 1 : 7) * DAY); draw(); }),
    on(el, 'click', '[data-today]', () => { anchor = startOfDay(new Date()); draw(); }),
    on(el, 'change', '[data-res]', (e, s) => { weekResource = s.value; draw(); }),
    on(el, 'click', '[data-slot]', (e, b) => { const [ci, m] = b.dataset.slot.split(':').map(Number); book(ci, m); }),
    on(el, 'click', '[data-event]', (e, b) => openEvent(b.dataset.event)),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
