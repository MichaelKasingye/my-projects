// Module configurations: Discover (catalogue), Salon calendar (scheduler), My appointments (records-workspace).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { HOURS } from '../seed.js';
import { eur, CLIENT } from '../store.js';

// Original typographic block in the salon's own tone; no photography.
// Salon name set large and cropped by the tile, like a shopfront sign; alternate salons hang the name from the top.

export const discover = (ctx) => ({
  collection: 'salons',
  noun: 'salons',
  search: ['name', 'area', 'focus'],
  searchPlaceholder: 'Salon, area or speciality',
  filters: [{ key: 'area', label: 'Area' }, { key: 'priceLevel', label: 'Price' }],
  minWidth: '16rem',
  image: (r, c, large) => html`<div class="vc-tile${large ? ' vc-tile-lg' : ''}" data-v="${c.store.state.salons.indexOf(r) % 2}" style="--salon:${r.tone}" aria-hidden="true">
    <span class="vc-t-meta">${r.area} · since ${2009 + (r.reviews % 11)}</span><span class="vc-t-name">${r.name}</span></div>`,
  title: (r) => r.name,
  subtitle: (r) => r.focus,
  meta: (r, c) => {
    const n = c.store.state.services.filter((s) => s.salonId === r.id);
    const from = Math.min(...n.map((s) => s.price));
    return html`${r.area} · ${r.priceLevel} · ${r.rating} (${r.reviews}) · ${n.length} ${n.length === 1 ? 'service' : 'services'} from ${eur(from)}`;
  },
  detail: (r, c) => {
    const s = c.store.state;
    return html`<p>${r.focus}. ${r.address}, ${r.area}.</p>
      <h3 class="label" style="margin-top:1rem">Services</h3>
      <table class="table"><caption class="sr-only">Services at ${r.name}</caption><tbody>${s.services.filter((x) => x.salonId === r.id).map((x) => html`<tr><td>${x.name}</td><td class="r num">${x.minutes} min</td><td class="r num">${eur(x.price)}</td></tr>`)}</tbody></table>
      <p class="t-sm muted" style="margin-top:.75rem">Stylists: ${s.stylists.filter((x) => x.salonId === r.id).map((x) => x.name).join(', ')}</p>`;
  },
  select: {
    label: 'View salon',
    run: (r, c) => { c.store.dispatch('salon:open', { id: r.id }); c.navigate('book'); },
  },
  ctx,
});

const atSalon = (c) => c.store.state.draft.salonId || 'atelier-nouveau';

export const calendar = (ctx) => {
  const salon = ctx.persona === 'Salon';
  const own = (ev) => ev.client === CLIENT;
  return {
  collection: 'bookings',
  // clients see live availability only; names and the booking controls are for salon staff
  readOnly: !salon,
  canOpen: (ev) => salon || own(ev),
  resources: (c) => c.store.state.stylists.filter((x) => x.salonId === atSalon(c)).map((x) => ({ id: x.id, name: x.name })),
  resourceLabel: 'Stylist',
  startDate: () => { const d = new Date(); d.setDate(d.getDate() + 1); return d; },
  hours: HOURS,
  slotMinutes: 30,
  days: 6,
  isActive: (ev) => ev.status !== 'Cancelled',
  title: (ev) => (salon || own(ev) ? ev.title : 'Booked'),
  subtitle: (ev) => (salon ? (ev.status === 'Paid' ? `${ev.client} · paid` : ev.client) : own(ev) ? 'Your appointment' : ''),
  hint: salon ? 'The same calendar clients book into. Choose an empty slot to add a phone or walk-in booking; overlapping a stylist is refused.'
    : 'Live availability at the salon. Your own appointments are named; to book, use Book. (Switch to the Salon view to manage the diary.)',
  ariaLabel: 'Salon calendar',
  eventFields: [{ key: 'client', label: 'Client' }, { key: 'id', label: 'Reference' }],
  booking: {
    title: 'Add a booking',
    fields: [
      { key: 'client', label: 'Client name', required: true, maxLength: 40, placeholder: 'e.g. J. Weber' },
      { key: 'service', label: 'Service', type: 'select', required: true, options: ctx.store.state.services.filter((x) => x.salonId === atSalon(ctx)).map((x) => x.name) },
    ],
    durations: [30, 60, 90, 150],
    defaults: () => ({ service: 'Cut and finish' }),
    prefix: 'VC',
    build: (v, c) => {
      const svc = c.store.state.services.find((x) => x.salonId === atSalon(c) && x.name === v.service);
      return { salonId: atSalon(c), title: v.service, client: v.client, price: svc ? svc.price : 0 };
    },
    log: (rec, who) => `Added ${rec.title} for ${rec.client} with ${who.split(' ')[0]}, ${fmt.dateTime(rec.start)}`,
  },
  ctx,
  };
};

const TONES = { Booked: 'info', Paid: 'ok', Cancelled: 'danger' };

export const appointments = (ctx) => {
  const mine = ctx.persona !== 'Salon';
  const stylist = (r, c) => c.store.state.stylists.find((x) => x.id === r.resource)?.name || '';
  const salon = (r, c) => c.store.state.salons.find((x) => x.id === r.salonId)?.name || '';
  return {
    collection: 'bookings',
    label: 'appointment',
    labelPlural: mine ? 'appointments' : 'bookings',
    titleField: 'title',
    filterFn: (r) => !mine || r.client === CLIENT,
    search: ['title', 'client', 'id'],
    columns: [
      { key: 'start', label: 'When', render: (r) => html`<span class="num">${fmt.dateShort(r.start)} ${fmt.time(r.start)}</span>`, sortValue: (r) => r.start },
      { key: 'title', label: 'Service', render: (r) => html`<strong>${r.title}</strong>` },
      { key: 'resource', label: 'Stylist', render: (r) => stylist(r, ctx) },
      { key: 'salonId', label: 'Salon', render: (r) => salon(r, ctx) },
      ...(mine ? [] : [{ key: 'client', label: 'Client' }]),
      { key: 'price', label: 'Price', align: 'r', render: (r) => html`<span class="num">${eur(r.price)}</span>`, sortValue: (r) => r.price },
      { key: 'status', label: 'Status' },
    ],
    status: { key: 'status', tones: TONES },
    filters: [{ key: 'status', label: 'Status', options: ['Booked', 'Paid', 'Cancelled'] }],
    defaultSort: { key: 'start', dir: 'desc' },
    emptyTitle: 'No appointments yet',
    emptyText: html`<a href="#/discover">Find a salon</a> and book a time.`,
    detail: {
      title: (r) => `${r.title} · ${fmt.dateShort(r.start)}`,
      fields: [
        { key: 'id', label: 'Reference' }, { key: 'start', label: 'When', render: (r) => `${fmt.dateTime(r.start)} · ${r.duration} min` },
        { key: 'resource', label: 'Stylist', render: (r) => stylist(r, ctx) }, { key: 'salonId', label: 'Salon', render: (r) => salon(r, ctx) },
        { key: 'client', label: 'Client' }, { key: 'price', label: 'Price', render: (r) => eur(r.price) }, { key: 'status', label: 'Status' },
      ],
      actions: [
        { label: 'Check out', primary: true, when: (r) => r.status === 'Booked', run: (r, c) => c.navigate('checkout', r.id) },
        { label: 'Cancel appointment', when: (r) => r.status === 'Booked' && new Date(r.start) > new Date(), toast: 'Appointment cancelled; the slot is free again',
          run: (r, c) => c.store.dispatch('record:update', { collection: 'bookings', id: r.id, patch: { status: 'Cancelled' }, label: 'appointment', log: `Cancelled ${r.title}, ${fmt.dateTime(r.start)}` }) },
      ],
    },
    ctx,
  };
};
