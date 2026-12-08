// Brand (custom): a brand's page with its story, terms and wholesale products. The retailer sets quantities in case-pack
// steps; the order panel shows progress to the brand's minimum and places the order once it is met (net 60, simulated).
// The Brand persona sees its own page as retailers see it, without ordering.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { BRANDS, MY_BRAND, TERMS_DAYS, money, money0, brandOf, productOf, isBrand, cartOf, cartTotal } from '../store.js';
import { brandMark } from './art.js';

export function render(el, ctx) {
  const { store } = ctx;
  const id = ctx.params?.[0] && brandOf(ctx.params[0]) ? ctx.params[0] : (isBrand(ctx) ? MY_BRAND : BRANDS[0].id);
  const b = brandOf(id);

  function draw() {
    const s = store.state; const cart = cartOf(s, id); const tot = cartTotal(s, id);
    const brandView = isBrand(ctx);
    const left = Math.max(0, b.minimum - tot);
    setHTML(el, html`<div class="tl-brand">
      <header class="tl-brand-head" style="--mark:${b.mark}">${brandMark(b, 88)}
        <div><h2 class="tl-brand-name" id="tl-brand-h">${b.name}</h2><p class="t-sm">${b.location} · ${b.category}</p>
          <ul class="tl-facts"><li><span class="label">Minimum</span><strong class="num">${money0(b.minimum)}</strong></li><li><span class="label">Ships in</span><strong class="num">${b.lead} days</strong></li><li><span class="label">Terms</span><strong>Net ${TERMS_DAYS}</strong></li><li><span class="label">Values</span><strong>${b.value}</strong></li></ul></div></header>
      <p class="tl-story">${b.story}</p>
      ${brandView && id === MY_BRAND ? html`<p class="t-sm tl-note">This is your page as retailers see it. Orders arrive in Orders.</p>` : ''}
      <div class="tl-shop">
        <section aria-labelledby="tl-prod-h"><h3 class="h4" id="tl-prod-h" style="margin-bottom:.75rem">Wholesale products</h3>
          <ul class="tl-products">${b.products.map((p) => { const q = cart[p.id] || 0; return html`<li class="panel" data-item="${p.id}">
            <div class="tl-pimg" style="--mark:${b.mark}" aria-hidden="true"><span>${p.name.split(' ').map((w) => w[0].toUpperCase()).join('').slice(0, 2)}</span></div>
            <div class="tl-pbody"><strong>${p.name}</strong>
              <span class="t-sm"><span class="num">${money(p.price)}</span> wholesale · <span class="num">${money(p.msrp)}</span> retail</span>
              <span class="t-xs muted">Sold in packs of ${p.pack} · ${Math.round((1 - p.price / p.msrp) * 100)}% margin at retail</span>
              ${brandView ? '' : html`<div class="tl-qty" role="group" aria-label="Quantity of ${p.name}">
                <button type="button" class="btn btn-sm btn-icon" data-step="${p.id}" data-d="-1" aria-label="Remove a pack of ${p.name}" ${q ? '' : html`disabled`}>−</button>
                <output class="num" data-qty="${p.id}" aria-live="polite">${q}</output>
                <button type="button" class="btn btn-sm btn-icon" data-step="${p.id}" data-d="1" aria-label="Add a pack of ${p.name} (${p.pack})">+</button>
                <span class="t-xs muted">${q ? money(q * p.price) : `+${p.pack} per pack`}</span></div>`}
            </div></li>`; })}</ul></section>
        ${brandView ? '' : html`<aside class="panel tl-order" aria-labelledby="tl-order-h" data-order-panel>
          <div class="panel-head"><h3 class="h4" id="tl-order-h">Opening order</h3></div>
          <div class="panel-body">
            ${Object.keys(cart).length ? html`<ul class="tl-lines">${Object.entries(cart).map(([pid, q]) => html`<li><span>${q} × ${productOf(pid).name}</span><span class="num">${money(q * productOf(pid).price)}</span></li>`)}</ul>` : html`<p class="t-sm muted">Add packs to start an order.</p>`}
            <p class="tl-total"><span>Subtotal</span><strong class="num" data-subtotal>${money(tot)}</strong></p>
            <div class="tl-progress" role="progressbar" aria-label="Progress to the ${money0(b.minimum)} minimum" aria-valuemin="0" aria-valuemax="${b.minimum}" aria-valuenow="${Math.min(b.minimum, Math.round(tot))}"><i style="width:${Math.min(100, (tot / b.minimum) * 100)}%"></i></div>
            <p class="t-sm" data-to-go>${left > 0 ? html`<strong class="num">${money(left)}</strong> to go to the ${money0(b.minimum)} minimum.` : html`Minimum met. Ships in ${b.lead} days; pay ${TERMS_DAYS} days after it ships.`}</p>
            <button type="button" class="btn btn-primary" style="width:100%" data-place ${left > 0 ? html`disabled aria-describedby="tl-min-note"` : ''}>Place order${tot ? ` · ${money(tot)}` : ''}</button>
            ${left > 0 ? html`<p class="t-xs muted" id="tl-min-note">The button turns on at the minimum.</p>` : ''}
            ${simLabel()}
          </div></aside>`}
      </div></div>`);
  }

  const offs = [
    on(el, 'click', '[data-step]', (_e, btn) => {
      const p = b.products.find((x) => x.id === btn.dataset.step);
      const q = Math.max(0, (cartOf(store.state, id)[p.id] || 0) + Number(btn.dataset.d) * p.pack);
      store.dispatch('cart:set', { brand: id, pid: p.id, qty: q });
      const again = $(`[data-step="${p.id}"][data-d="${btn.dataset.d}"]`, el);
      (again && !again.disabled ? again : $(`[data-step="${p.id}"][data-d="1"]`, el))?.focus();
    }),
    on(el, 'click', '[data-place]', async () => {
      const tot = cartTotal(store.state, id);
      if (tot < b.minimum) return;
      if (!(await ctx.confirmDialog(`Place order with ${b.name}`, `${money(tot)} on net ${TERMS_DAYS} terms: you pay ${TERMS_DAYS} days after it ships. Simulated — no real transaction.`, 'Place order'))) return;
      store.dispatch('order:place', { brand: id });
      ctx.toast(`Order placed with ${b.name}`);
      ctx.navigate('orders');
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
