// Porchlight Saved homes (records-workspace): the shortlist with price changes since saving, the estimate, and viewings.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { listingOf, estimateFor, usd, AGENT } from '../store.js';
import { viewingDialog } from './shared.js';

const L = (r) => listingOf(r.id);
const change = (r) => L(r).price - r.savedPrice;

export const saved = (ctx) => ({
  collection: 'saved',
  label: 'saved home',
  labelPlural: 'saved homes',
  titleField: 'id',
  search: ['id'],
  searchPlaceholder: 'Listing number',
  caption: 'Saved homes',
  emptyTitle: 'No saved homes yet',
  emptyText: 'Save a home from the map or a listing.',
  summary: (rows) => {
    const drops = rows.filter((r) => change(r) < 0);
    const views = rows.filter((r) => r.viewing);
    return html`<div class="pc-alerts" data-alerts>${drops.length ? drops.map((r) => html`<p><strong>Price cut:</strong> ${L(r).address} is now ${usd(L(r).price)}, ${usd(-change(r))} less than when you saved it.</p>`) : html`<p class="muted">No price changes on your saved homes.</p>`}
      <p>${views.length ? `${views.length} ${views.length === 1 ? 'viewing' : 'viewings'} requested.` : 'No viewings requested yet.'}</p></div>`;
  },
  columns: [
    { key: 'address', label: 'Home', render: (r) => html`<div><strong>${L(r).address}</strong><br><span class="t-xs muted">${L(r).beds} bed · ${L(r).baths} bath · ${L(r).sqft.toLocaleString('en-US')} sq ft</span></div>`, sortValue: (r) => L(r).address },
    { key: 'price', label: 'Price', align: 'r', render: (r) => html`<div class="num">${usd(L(r).price)}${change(r) ? html`<br><span class="t-xs pc-drop">${change(r) < 0 ? '−' : '+'}${usd(Math.abs(change(r)))} since saved</span>` : ''}</div>`, sortValue: (r) => L(r).price },
    { key: 'estimate', label: 'Estimate', align: 'r', render: (r) => html`<span class="num">${usd(estimateFor(L(r)).value)}</span>`, sortValue: (r) => estimateFor(L(r)).value },
    { key: 'viewing', label: 'Viewing', render: (r) => (r.viewing ? html`<span class="num">${fmt.dateShort(`${r.viewing.date}T12:00`)}, ${r.viewing.time}</span><br><span class="t-xs muted">requested</span>` : html`<span class="muted">—</span>`), sortValue: (r) => (r.viewing ? `${r.viewing.date}${r.viewing.time}` : 'z') },
    { key: 'status', label: 'Status', render: (r) => html`<span class="chip" data-tone="${L(r).status === 'Pending' ? 'warn' : 'ok'}">${L(r).status}</span>`, sortable: false },
    { key: 'savedAt', label: 'Saved', render: (r) => html`<span class="num">${fmt.dateShort(r.savedAt)}</span>`, sortValue: (r) => new Date(r.savedAt).getTime() },
  ],
  defaultSort: { key: 'savedAt', dir: 'desc' },
  detail: {
    title: (r) => L(r).address,
    fields: [
      { label: 'Price', render: (r) => `${usd(L(r).price)}${change(r) ? ` (saved at ${usd(r.savedPrice)})` : ''}` },
      { label: 'Estimate', render: (r) => usd(estimateFor(L(r)).value) },
      { label: 'Viewing', render: (r) => (r.viewing ? `${fmt.date(`${r.viewing.date}T12:00`)} at ${r.viewing.time}, waiting for ${AGENT.name} to confirm` : 'None') },
      { label: 'Your note', render: (r) => r.note || '—' },
    ],
    actions: [
      { label: 'Open listing', primary: true, run: (r, c) => { c.navigate('listing', r.id); return true; } },
      { label: 'Request viewing', when: (r) => !r.viewing && L(r).status === 'For sale', run: (r, c) => { viewingDialog(r.id, c); return true; } },
      { label: 'Cancel viewing', when: (r) => !!r.viewing, run: (r, c) => c.store.dispatch('viewing:cancel', { id: r.id }), toast: 'Viewing cancelled' },
      { label: 'Remove', run: (r, c) => c.store.dispatch('home:unsave', { id: r.id }), toast: 'Removed from saved homes' },
    ],
  },
});
