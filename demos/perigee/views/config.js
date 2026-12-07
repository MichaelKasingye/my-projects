// Module configurations: Ground tracks, Schedule, Satellites.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { upcomingPasses, utc, utcDay, compass, periodMinutes } from '../orbit.js';

export const tracks = (ctx) => ({
  collection: 'satellites',
  station: (s) => s.station,
  elementsEpoch: ctx.store.state.epoch,
  initialSelection: 'HALO3',
  onSelect: (id, c) => c.store.dispatch(`select:${id}`),
  detailExtra: (sat, c) => {
    const next = upcomingPasses(c.store.state).find((p) => p.satId === sat.id && p.aos * 1000 > Date.now());
    return html`<div style="margin-top:1rem;border-top:1px solid var(--brand-border);padding-top:.75rem">
      <p class="label">Next pass over ${c.store.state.station.name}</p>
      ${next ? html`<p class="num" style="margin:.3rem 0 .6rem"><strong>${utc(next.aos)} UTC</strong> · max ${next.maxEl}° · ${next.durationMin} min · rises ${compass(next.riseAz)}</p>
        <a class="btn btn-sm btn-primary" href="#/passes?sat=${sat.id}" data-next-link>Passes for ${sat.name}</a>` : html`<p class="t-sm muted">No pass above the mask in 24 h.</p>`}
      <p class="t-xs muted" style="margin-top:.6rem">${sat.operator} · ${sat.mission} · ${sat.status}</p></div>`;
  },
  ctx,
});

const TONES = { Scheduled: 'ok', Cancelled: 'danger', Completed: 'info' };

export const schedule = (ctx) => ({
  collection: 'bookings',
  label: 'booking',
  labelPlural: 'bookings',
  titleField: 'satName',
  search: ['satName', 'antenna', 'purpose', 'id'],
  columns: [
    { key: 'id', label: 'Booking', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'satName', label: 'Satellite', render: (r) => html`<strong>${r.satName}</strong>` },
    { key: 'aos', label: 'Window (UTC)', render: (r) => html`<span class="num">${utcDay(r.aos)} ${utc(r.aos).slice(0, 5)}–${utc(r.los).slice(0, 5)}</span>`, sortValue: (r) => r.aos },
    { key: 'maxEl', label: 'Max el.', align: 'r', render: (r) => html`<span class="num">${r.maxEl}°</span>` },
    { key: 'antenna', label: 'Antenna', render: (r) => r.antenna.split(' ·')[0] },
    { key: 'purpose', label: 'Purpose' },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'antenna', label: 'Antenna' }, { key: 'status', label: 'Status', options: ['Scheduled', 'Cancelled'] }],
  defaultSort: { key: 'aos', dir: 'asc' },
  emptyTitle: 'No passes scheduled',
  emptyText: html`Pick a pass on <a href="#/passes">Passes</a> and schedule it.`,
  detail: {
    title: (r) => `${r.satName} · ${utc(r.aos).slice(0, 5)} UTC`,
    fields: [
      { key: 'id', label: 'Booking' }, { key: 'aos', label: 'AOS', render: (r) => `${utcDay(r.aos)} ${utc(r.aos)} UTC` },
      { key: 'los', label: 'LOS', render: (r) => `${utc(r.los)} UTC` }, { key: 'maxEl', label: 'Max elevation', render: (r) => `${r.maxEl}°` },
      { key: 'antenna', label: 'Antenna' }, { key: 'purpose', label: 'Purpose' }, { key: 'bookedBy', label: 'Booked by' }, { key: 'status', label: 'Status' },
    ],
    actions: [{ label: 'Cancel booking', when: (r) => r.status === 'Scheduled', toast: 'Booking cancelled; the pass is free again',
      run: (r, c) => c.store.dispatch('record:update', { collection: 'bookings', id: r.id, patch: { status: 'Cancelled' }, label: 'booking', log: `Cancelled ${r.satName} pass ${utc(r.aos)} UTC` }) }],
  },
  ctx,
});

export const satellites = (ctx) => ({
  collection: 'satellites',
  label: 'satellite',
  labelPlural: 'satellites',
  titleField: 'name',
  search: ['name', 'norad', 'operator', 'mission'],
  columns: [
    { key: 'name', label: 'Name', render: (r) => html`<strong>${r.name}</strong>` },
    { key: 'norad', label: 'Catalogue no.', render: (r) => html`<span class="num">${r.norad}</span>` },
    { key: 'altitudeKm', label: 'Altitude', align: 'r', render: (r) => html`<span class="num">${r.altitudeKm} km</span>`, sortValue: (r) => r.altitudeKm },
    { key: 'inclinationDeg', label: 'Incl.', align: 'r', render: (r) => html`<span class="num">${r.inclinationDeg}°</span>`, sortValue: (r) => r.inclinationDeg },
    { key: 'period', label: 'Period', align: 'r', render: (r) => html`<span class="num">${fmt.num(periodMinutes(r), 1)} min</span>`, sortValue: (r) => r.altitudeKm },
    { key: 'operator', label: 'Operator' },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: { Active: 'ok', 'Safe mode': 'warn', Decommissioned: 'danger' } },
  filters: [{ key: 'operator', label: 'Operator' }, { key: 'status', label: 'Status' }],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { key: 'norad', label: 'Catalogue no.' }, { key: 'operator', label: 'Operator' }, { key: 'mission', label: 'Mission' },
      { key: 'altitudeKm', label: 'Altitude', render: (r) => `${r.altitudeKm} km` }, { key: 'inclinationDeg', label: 'Inclination', render: (r) => `${r.inclinationDeg}°` },
      { key: 'raanDeg', label: 'RAAN', render: (r) => `${r.raanDeg}°` }, { key: 'phaseDeg', label: 'Argument of latitude at epoch', render: (r) => `${r.phaseDeg}°` },
      { key: 'status', label: 'Status' },
    ],
    actions: [{ label: 'Show on map', primary: true, run: (r, c) => c.navigate('tracks', r.id) }],
  },
  create: {
    label: 'Add satellite',
    intro: 'Enter circular-orbit elements. The satellite appears on the map and in pass predictions straight away.',
    fields: [
      { key: 'name', label: 'Name', required: true, maxLength: 24, placeholder: 'e.g. TERN-2' },
      { key: 'norad', label: 'Catalogue number', required: true, pattern: '^[0-9]{5}$', hint: 'Five digits', maxLength: 5 },
      { key: 'altitudeKm', label: 'Altitude (km)', type: 'number', required: true, min: 300, max: 2000 },
      { key: 'inclinationDeg', label: 'Inclination (°)', type: 'number', required: true, min: 0, max: 180, step: '0.1' },
      { key: 'raanDeg', label: 'RAAN (°)', type: 'number', required: true, min: 0, max: 360 },
      { key: 'operator', label: 'Operator', required: true, maxLength: 40 },
    ],
    defaults: () => ({ altitudeKm: 550, inclinationDeg: 97.5, raanDeg: 90 }),
    check: (v, c) => (c.store.state.satellites.some((x) => x.name.toLowerCase() === String(v.name).toLowerCase()) ? { name: 'A satellite with that name is already tracked.' } : {}),
    build: (v) => ({ id: v.name.toUpperCase().replace(/[^A-Z0-9]/g, ''), name: v.name.toUpperCase(), norad: v.norad, altitudeKm: Number(v.altitudeKm),
      inclinationDeg: Number(v.inclinationDeg), raanDeg: Number(v.raanDeg), phaseDeg: 0, operator: v.operator, mission: 'Added in demo', status: 'Active' }),
    log: (r) => `Added ${r.name} (${r.altitudeKm} km, ${r.inclinationDeg}°)`,
    toast: (r) => `${r.name} is now tracked`,
  },
  ctx,
});
