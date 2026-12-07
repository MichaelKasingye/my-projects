// Module configurations: My bookings (records-workspace) and Slot alerts (feed).
import { html, fmt } from '../../../assets/js/core/utils.js';

const TONES = { Confirmed: 'ok', Attended: 'info', Cancelled: 'danger' };

export const bookings = (ctx) => ({
  collection: 'bookings',
  label: 'booking',
  labelPlural: 'bookings',
  titleField: 'doctorName',
  search: ['doctorName', 'specialty', 'reason', 'id'],
  searchPlaceholder: 'Doctor, specialty or reference',
  columns: [
    { key: 'start', label: 'When', render: (r) => html`<span class="num">${fmt.dateShort(r.start)} ${fmt.time(r.start)}</span>`, sortValue: (r) => r.start },
    { key: 'doctorName', label: 'Doctor', render: (r) => html`<strong>${r.doctorName}</strong>` },
    { key: 'specialty', label: 'Specialty' },
    { key: 'reason', label: 'Reason' },
    { key: 'cost', label: 'You pay', align: 'r', render: (r) => html`<span class="num">${r.cost ? `€${r.cost}` : 'Covered'}</span>`, sortValue: (r) => r.cost },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'status', label: 'Status', options: ['Confirmed', 'Attended', 'Cancelled'] }, { key: 'specialty', label: 'Specialty' }],
  defaultSort: { key: 'start', dir: 'desc' },
  emptyTitle: 'No bookings',
  emptyText: html`<a href="#/search">Find a doctor</a> and pick a free slot.`,
  detail: {
    title: (r) => `${r.doctorName} · ${fmt.dateShort(r.start)}`,
    fields: [
      { key: 'start', label: 'When', render: (r) => html`<span data-when>${fmt.dateTime(r.start)}</span>` },
      { key: 'practice', label: 'Where' }, { key: 'specialty', label: 'Specialty' }, { key: 'reason', label: 'Reason' },
      { key: 'cost', label: 'You pay', render: (r) => (r.cost ? `About €${r.cost} at the practice` : 'Covered by your plan') },
      { key: 'id', label: 'Reference' }, { key: 'status', label: 'Status' },
    ],
    actions: [
      { label: 'Doctor profile', run: (r, c) => c.navigate('doctor', r.doctorId) },
      { label: 'Cancel booking', when: (r) => r.status === 'Confirmed' && new Date(r.start) > new Date(), toast: 'Booking cancelled; the slot is back in the doctor’s calendar',
        run: (r, c) => c.store.dispatch('booking:cancel', { id: r.id }) },
    ],
  },
  ctx,
});

export const alerts = (ctx) => ({
  collection: 'alerts',
  reactionLabel: 'Useful',
  reactionIcon: 'thumbs-up',
  emptyText: 'Book a slot and tick “Offer me an earlier slot” to get alerts here.',
  extra: (p) => (p.doctorId ? html`<p style="margin-top:.5rem"><a class="btn btn-sm" href="#/doctor/${p.doctorId}">See ${p.title.split(':')[0].replace('Watching for earlier slots with ', '')}’s calendar</a></p>` : ''),
  ctx,
});
