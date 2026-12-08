// Storefront (custom): the shop as customers see it, drawn from the same products. Prices, compare-at prices, sold-out
// and low-stock notes come from live state, so a change in Products shows here at once. Buying is off in the preview.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { SHOP, CATEGORIES, LOW, money, productOf, available, stockStatus } from '../store.js';
import { productArt } from './art.js';

const FRESH = 10 * 60 * 1000;

export function render(el, ctx) {
  const { store } = ctx;
  let cat = 'All';
  let open = ctx.params?.[0] && productOf(store.state, ctx.params[0]) ? ctx.params[0] : '';
  let device = 'desktop';

  function card(s, p) {
    const st = stockStatus(s, p); const a = available(s, p);
    const fresh = p.priceChanged && Date.now() - new Date(p.priceChanged) < FRESH;
    return html`<li class="cp-card" data-product="${p.id}" data-fresh="${fresh ? 'true' : 'false'}">
      <button type="button" class="cp-card-btn" data-open="${p.id}" aria-label="${p.name}, ${money(p.price)}${st === 'Sold out' ? ', sold out' : ''}">
        <span class="cp-card-art">${productArt(p, 160)}${p.compareAt ? html`<span class="cp-badge">Sale</span>` : ''}${st === 'Sold out' ? html`<span class="cp-badge cp-badge-out">Sold out</span>` : ''}</span>
        <span class="cp-card-name">${p.name}</span>
        <span class="cp-card-price" data-price><span class="num">${money(p.price)}</span>${p.compareAt ? html` <s class="num">${money(p.compareAt)}</s>` : ''}</span>
        ${st === 'Low stock' ? html`<span class="cp-card-note">Only ${a} left</span>` : ''}
      </button></li>`;
  }

  function detail(s, p) {
    const st = stockStatus(s, p); const a = available(s, p);
    return html`<section class="cp-pdp" aria-labelledby="cp-pdp-h" data-pdp="${p.id}">
      <div class="cp-pdp-art">${productArt(p, 280)}</div>
      <div class="cp-pdp-body">
        <button type="button" class="link-btn t-sm" data-back>All products</button>
        <h2 class="cp-pdp-title" id="cp-pdp-h" tabindex="-1">${p.name}</h2>
        <p class="cp-pdp-price" data-price><span class="num">${money(p.price)}</span>${p.compareAt ? html` <s class="num">${money(p.compareAt)}</s> <span class="cp-badge cp-badge-inline">Save ${money(p.compareAt - p.price)}</span>` : ''}</p>
        <p>${p.description || 'Description coming soon.'}</p>
        <p class="t-sm" data-stock-note>${st === 'Sold out' ? 'Sold out. Back soon.' : a <= LOW ? `Only ${a} left in stock.` : 'In stock, ships within two working days.'}</p>
        <button type="button" class="btn btn-primary" disabled aria-describedby="cp-preview-note">${st === 'Sold out' ? 'Sold out' : 'Add to bag'}</button>
        <p class="t-xs muted" id="cp-preview-note">Buying is turned off in the preview.</p>
      </div></section>`;
  }

  function draw() {
    const s = store.state;
    const live = s.products.filter((p) => p.status !== 'Draft');
    const list = live.filter((p) => cat === 'All' || p.category === cat);
    const p = open && productOf(s, open);
    setHTML(el, html`<div class="cp-preview-bar">
        <p class="t-sm"><strong>Preview</strong> of ${SHOP.domain}. Customers see the same products, prices and stock. ${s.products.length - live.length} draft ${s.products.length - live.length === 1 ? 'product is' : 'products are'} hidden.</p>
        <div class="cp-devices" role="group" aria-label="Preview width"><button type="button" class="btn btn-sm" data-device="desktop" aria-pressed="${device === 'desktop'}">Desktop</button><button type="button" class="btn btn-sm" data-device="phone" aria-pressed="${device === 'phone'}">Phone</button></div>
      </div>
      <div class="cp-shop" data-width="${device}">
        <header class="cp-shop-head"><span class="cp-shop-name">${SHOP.name}</span><span class="t-xs">Free shipping over ${money(SHOP.freeOver)}</span></header>
        ${p && p.status !== 'Draft' ? detail(s, p) : html`
          <nav class="cp-cats" aria-label="Collections">${['All', ...CATEGORIES].map((c) => html`<button type="button" class="cp-cat" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`)}</nav>
          <ul class="cp-grid" data-grid aria-label="${cat === 'All' ? 'All products' : cat}">${list.map((x) => card(s, x))}</ul>`}
      </div>`);
  }

  const offs = [
    on(el, 'click', '[data-open]', (_e, b) => { open = b.dataset.open; draw(); $('#cp-pdp-h', el)?.focus(); }),
    on(el, 'click', '[data-back]', () => { const was = open; open = ''; draw(); $(`[data-open="${was}"]`, el)?.focus(); }),
    on(el, 'click', '[data-cat]', (_e, b) => { cat = b.dataset.cat; draw(); $(`[data-cat="${cat}"]`, el)?.focus(); }),
    on(el, 'click', '[data-device]', (_e, b) => { device = b.dataset.device; draw(); $(`[data-device="${device}"]`, el)?.focus(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
