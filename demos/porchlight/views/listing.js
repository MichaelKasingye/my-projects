// Listing (custom): one home with facts, a floor plan sketch, price history, and the value estimate with the five sales
// it was built from and each adjustment shown; save the home and request a viewing.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { LISTINGS, AGENT, ADJ, listingOf, savedOf, estimateFor, usd, usdK, miles } from '../store.js';
import { floorPlan, viewingDialog } from './shared.js';

const sgn = (v) => (v === 0 ? '—' : `${v > 0 ? '+' : '−'}${usd(Math.abs(v))}`);

export function render(el, ctx) {
  const { store } = ctx;
  const id = ctx.params?.[0] && listingOf(ctx.params[0]) ? ctx.params[0] : (store.state.saved[0]?.id || LISTINGS[0].id);
  function draw() {
    const s = store.state;
    const l = listingOf(id); const e = estimateFor(l); const sv = savedOf(s, id);
    const diff = l.price - e.value;
    const hist = l.history || [[-l.dom, 'Listed', l.price]];
    setHTML(el, html`<div class="pc-listing">
      <header class="pc-lhead">
        <div><h2 class="h2" data-address>${l.address}</h2><p class="muted">${l.type} · built ${l.year} · ${l.dom} days on market${l.status === 'Pending' ? ' · offer accepted, pending' : ''}</p></div>
        <div class="pc-lprice"><span class="num pc-price" data-price>${usd(l.price)}</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn ${sv ? '' : 'btn-primary'}" data-save aria-pressed="${!!sv}">${sv ? 'Saved' : 'Save home'}</button>
            ${l.status === 'For sale' ? html`<button type="button" class="btn ${sv ? 'btn-primary' : ''}" data-book>${sv?.viewing ? 'Change viewing' : 'Request viewing'}</button>` : ''}
          </div>
          ${sv?.viewing ? html`<p class="t-sm pc-viewing" data-viewing>Viewing requested ${fmt.date(`${sv.viewing.date}T12:00`)} at ${sv.viewing.time}. ${AGENT.name} confirms.</p>` : ''}
        </div>
      </header>
      <div class="pc-lgrid">
        <section class="panel" aria-labelledby="pc-facts-h"><div class="panel-head"><h3 class="h4" id="pc-facts-h">The home</h3></div>
          <div class="panel-body">
            <dl class="pc-facts"><div><dt>Bedrooms</dt><dd>${l.beds}</dd></div><div><dt>Bathrooms</dt><dd>${l.baths}</dd></div><div><dt>Floor area</dt><dd>${l.sqft.toLocaleString('en-US')} sq ft</dd></div><div><dt>Price per sq ft</dt><dd>${usd(l.price / l.sqft)}</dd></div></dl>
            ${floorPlan(l)}
            <h4 class="h5" style="margin-top:1rem">Price history</h4>
            <ul class="pc-hist">${hist.map(([d, what, p]) => html`<li><span class="num">${fmt.dateShort(new Date(Date.now() + d * 864e5))}</span><span>${what}</span><span class="num">${usd(p)}</span></li>`)}</ul>
          </div></section>
        <section class="panel" aria-labelledby="pc-est-h" data-estimate><div class="panel-head"><h3 class="h4" id="pc-est-h">Porchlight estimate</h3><span class="chip" data-tone="${e.confidence === 'High' ? 'ok' : 'warn'}">${e.confidence} confidence</span></div>
          <div class="panel-body">
            <p class="pc-est"><span class="num" data-est-value>${usd(e.value)}</span><span class="t-sm muted">likely range ${usdK(e.low)} to ${usdK(e.high)}</span></p>
            <p class="t-sm" data-vs>Asking price is <strong>${diff === 0 ? 'the same as' : `${usd(Math.abs(diff))} (${Math.abs((diff / e.value) * 100).toFixed(1)}%) ${diff > 0 ? 'above' : 'below'}`}</strong> the estimate.</p>
            <div class="table-wrap" style="margin-top:1rem"><table class="table cards pc-comps" data-comps><caption class="t-sm" style="text-align:left;font-weight:700;padding-bottom:.4rem">The five sales behind the estimate</caption>
              <thead><tr><th scope="col">Sale</th><th scope="col" class="r">Sold</th><th scope="col" class="r">Size</th><th scope="col" class="r">Rooms</th><th scope="col" class="r">Market</th><th scope="col" class="r">Adjusted</th><th scope="col" class="r">Weight</th></tr></thead>
              <tbody>${e.comps.map((c) => html`<tr data-comp="${c.id}">
                <th scope="row" data-label="Sale"><span>${c.address}</span><br><span class="t-xs muted">${c.beds} bed, ${c.sqft.toLocaleString('en-US')} sq ft · ${miles(c.dist)} · ${fmt.dateShort(c.soldAt)}</span></th>
                <td class="r num" data-label="Sold">${usd(c.price)}</td><td class="r num" data-label="Size">${sgn(c.size)}</td><td class="r num" data-label="Rooms">${sgn(c.rooms)}</td><td class="r num" data-label="Market">${sgn(c.time)}</td>
                <td class="r num" data-label="Adjusted"><strong>${usd(c.adjusted)}</strong></td><td class="r num" data-label="Weight">${Math.round(c.weight * 100)}%</td></tr>`)}</tbody></table></div>
            <p class="t-xs muted" style="margin-top:.75rem">Each sale is adjusted to this home: ${usd(ADJ.sqft)} per sq ft, ${usd(ADJ.bed)} per bedroom, ${usd(ADJ.bath)} per bathroom, and ${(ADJ.monthly * 100).toFixed(1)}% a month of market change since the sale. Closer, more similar and more recent sales weigh more. Simulated estimate from fictional sales; not an appraisal.</p>
          </div></section>
      </div></div>`);
  }
  const offs = [
    on(el, 'click', '[data-save]', () => {
      const l = listingOf(id);
      if (savedOf(store.state, id)) { store.dispatch('home:unsave', { id }); ctx.toast(`${l.address} removed from saved homes`); } else { store.dispatch('home:save', { id }); ctx.toast(`${l.address} saved`); }
      $('[data-save]', el)?.focus();
    }),
    on(el, 'click', '[data-book]', () => viewingDialog(id, ctx)),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
