// Reorder (custom): delivered orders with each product's sell-through (sold ÷ bought). Products that sold 60% or more
// are suggested again, topped up to what sold in whole packs; one click fills that brand's cart and opens its page.
import { html, setHTML, on } from '../../../assets/js/core/utils.js';
import { RETAILER, money, brandOf, productOf, isBrand, sellThrough, reorderLines, orderTotal } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    if (isBrand(ctx)) { setHTML(el, html`<div class="empty"><strong>Reorders are for retailers</strong>Switch to the Retailer persona to see suggested reorders.</div>`); return; }
    const done = store.state.orders.filter((o) => o.retailer === RETAILER.name && o.status === 'Delivered');
    setHTML(el, html`<p class="t-sm" style="margin-bottom:var(--gap)">Sell-through is what you sold of what you bought, from your till. Products at 60% or more are suggested again.</p>
      <div class="tl-reorders">${done.map((o) => { const b = brandOf(o.brand); const sug = reorderLines(o); const tot = sug.reduce((a, l) => a + productOf(l.pid).price * l.qty, 0); return html`<section class="panel" data-reorder="${o.brand}" aria-labelledby="tl-r-${o.id}">
        <div class="panel-head"><div><h2 class="h4" id="tl-r-${o.id}">${b.name}</h2><span class="t-xs muted">${o.id} · ${money(orderTotal(o))} · delivered</span></div>
          <button type="button" class="btn btn-sm btn-primary" data-fill="${o.id}" ${sug.length ? '' : html`disabled`}>Reorder ${sug.length} · ${money(tot)}</button></div>
        <div class="table-wrap"><table class="table cards"><caption class="sr-only">Sell-through for ${b.name}</caption><thead><tr><th scope="col">Product</th><th scope="col" class="r">Bought</th><th scope="col" class="r">Sold</th><th scope="col">Sell-through</th><th scope="col" class="r">Suggest</th></tr></thead>
          <tbody>${o.lines.map((l) => { const st = sellThrough(l); const s = sug.find((x) => x.pid === l.pid); return html`<tr><th scope="row" data-label="Product">${productOf(l.pid).name}</th><td class="r num" data-label="Bought">${l.qty}</td><td class="r num" data-label="Sold">${l.sold}</td>
            <td data-label="Sell-through"><span class="tl-st" role="img" aria-label="${Math.round(st * 100)}% sold"><i data-hot="${st >= 0.6}" style="width:${Math.round(st * 100)}%"></i></span> <span class="num t-xs">${Math.round(st * 100)}%</span></td>
            <td class="r num" data-label="Suggest">${s ? s.qty : '—'}</td></tr>`; })}</tbody></table></div>
        ${sug.length && tot < b.minimum ? html`<p class="t-xs muted" style="padding:.5rem var(--cell-x)">${money(b.minimum - tot)} under the ${money(b.minimum)} minimum: add more on the brand page.</p>` : ''}</section>`; })}</div>`);
  }
  const offs = [
    on(el, 'click', '[data-fill]', (_e, btn) => {
      const o = store.state.orders.find((x) => x.id === btn.dataset.fill);
      store.dispatch('cart:fill', { brand: o.brand, lines: reorderLines(o) });
      ctx.toast(`${brandOf(o.brand).name} cart filled from ${o.id}`);
      ctx.navigate('brand', o.brand);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
