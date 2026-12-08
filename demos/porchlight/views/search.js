// Search (map-ops): listings on the Linden Park street map with price labels, filters for price, bedrooms and type, and
// a side panel with the estimate, save and viewing request for the selected home.
import { mount } from '../../../assets/js/modules/map-ops.js';
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { filtered, estimateFor, listingOf, savedOf, usd, usdK, AREA } from '../store.js';
import { streetMap, viewingDialog } from './shared.js';

const PRICES = [300000, 400000, 500000, 600000, 750000];

export function render(el, ctx) {
  const { store } = ctx;
  setHTML(el, html`<div class="pc-filters" data-filters role="group" aria-label="Filters"></div><div data-map></div>`);
  const bar = $('[data-filters]', el);
  function drawBar() {
    const f = store.state.filters;
    setHTML(bar, html`
      <div class="field"><label class="label" for="pc-max">Max price</label><select class="select" id="pc-max" data-f="max"><option value="">Any</option>${PRICES.map((p) => html`<option value="${p}" ${String(p) === f.max ? html`selected` : ''}>${usd(p)}</option>`)}</select></div>
      <div class="field"><label class="label" for="pc-beds">Bedrooms</label><select class="select" id="pc-beds" data-f="beds"><option value="">Any</option>${[1, 2, 3, 4].map((b) => html`<option value="${b}" ${String(b) === f.beds ? html`selected` : ''}>${b}+</option>`)}</select></div>
      <div class="field"><label class="label" for="pc-type">Type</label><select class="select" id="pc-type" data-f="type"><option value="">Any</option>${['House', 'Townhouse', 'Condo'].map((t) => html`<option ${t === f.type ? html`selected` : ''}>${t}</option>`)}</select></div>
      <p class="t-sm muted" aria-live="polite" data-found>${filtered(store.state).length} homes in ${AREA.name}</p>`);
  }
  drawBar();
  const off = mount($('[data-map]', el), {
    ctx,
    clock: false,
    mapTitle: `${AREA.name}, ${AREA.city}`,
    width: 800,
    height: 480,
    ariaLabel: `Map of ${AREA.name} with homes for sale`,
    listTitle: 'Homes for sale',
    alwaysLabel: true,
    legend: html`<span><span class="pc-dot"></span> For sale</span><span><span class="pc-dot" data-k="pending"></span> Pending</span><span><span class="pc-dot" data-k="saved"></span> Saved</span>`,
    background: () => streetMap(),
    assets: (s) => filtered(s).map((l) => ({
      id: l.id, x: l.x, y: l.y, r: 8,
      label: `${l.address}, ${usd(l.price)}, ${l.beds} bed${savedOf(s, l.id) ? ', saved' : ''}`,
      short: usdK(l.price),
      status: l.status === 'Pending' ? 'Pending' : `${l.beds} bed`,
      tone: l.status === 'Pending' ? 'warn' : undefined,
      fill: savedOf(s, l.id) ? 'var(--brand-secondary)' : undefined,
    })),
    onSelect: () => store.dispatch('listing:select', {}),
    emptyPanel: 'Select a home on the map or in the list.',
    panel: (a, _c, s) => {
      const l = listingOf(a.id); const e = estimateFor(l); const sv = savedOf(s, l.id);
      return html`<p class="pc-price num">${usd(l.price)}</p>
        <p class="t-sm">${l.beds} bed · ${l.baths} bath · ${l.sqft.toLocaleString('en-US')} sq ft · ${l.type}</p>
        <p class="t-sm" style="margin-top:.5rem">Estimate <strong class="num">${usd(e.value)}</strong> <span class="t-xs muted">(${usdK(e.low)} to ${usdK(e.high)}, from 5 sales)</span></p>
        ${sv?.viewing ? html`<p class="t-sm pc-viewing" style="margin-top:.5rem">Viewing requested ${fmt.dateShort(`${sv.viewing.date}T12:00`)} at ${sv.viewing.time}</p>` : ''}`;
    },
    panelActions: (a, c) => {
      const sv = savedOf(c.store.state, a.id);
      const l = listingOf(a.id);
      return [
        { label: 'Open listing', primary: true, run: () => c.navigate('listing', a.id) },
        { label: sv ? 'Saved' : 'Save', run: () => { if (sv) return; c.store.dispatch('home:save', { id: a.id }); c.toast(`${l.address} saved`); } },
        ...(l.status === 'For sale' ? [{ label: sv?.viewing ? 'Change viewing' : 'Request viewing', run: () => viewingDialog(a.id, c) }] : []),
      ];
    },
  });
  const offs = [
    on(bar, 'change', '[data-f]', (_e, sel) => { store.dispatch('filters:set', { [sel.dataset.f]: sel.value }); drawBar(); $(`[data-f="${sel.dataset.f}"]`, bar)?.focus(); }),
  ];
  return () => { off(); offs.forEach((f) => f()); };
}
