// Register (custom): product tiles, a size picker that shows stock at every store, and the basket. A size sold out here
// can be ordered from another store: the line is marked with the store it ships from and becomes a transfer when the
// sale completes. Discounts are capped by persona; payment is simulated (card, or cash with change).
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { STORES, HERE, PRODUCTS, skuOf, money, storeName, skuLabel, productOfSku, discountLimit, onHand, inBasket, subtotal, totalOf } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  let q = '';
  let receipt = null;

  const freeHere = (s, sku) => onHand(s, sku) - inBasket(s, sku, HERE);

  function sizeDialog(p) {
    const s = store.state;
    ctx.openDialog({
      title: p.name,
      body: html`<p class="t-sm" style="margin-bottom:.75rem">${money(p.price)}. Stock at each store; choose where this one comes from.</p>
        <div class="tt-sizes" data-sizes>${p.sizes.map((size) => { const sku = skuOf(p.id, size); const here = freeHere(s, sku); return html`<section class="tt-size" aria-label="${size ? `Size ${size}` : p.name}">
          <h3 class="tt-size-h">${size || 'One size'}</h3>
          <button type="button" class="btn ${here > 0 ? 'btn-primary' : ''}" data-add="${sku}" data-from="${HERE}" ${here > 0 ? '' : html`disabled`}>${here > 0 ? `Add from ${storeName(HERE)} (${here})` : `Sold out at ${storeName(HERE)}`}</button>
          ${here > 0 ? '' : html`<div class="tt-remote">${STORES.filter((x) => x.id !== HERE).map((x) => { const n = onHand(s, sku, x.id) - inBasket(s, sku, x.id); return html`<button type="button" class="btn btn-sm" data-add="${sku}" data-from="${x.id}" ${n > 0 ? '' : html`disabled`}>${n > 0 ? `Order from ${x.name} (${n})` : `${x.name}: none`}</button>`; })}</div>`}
        </section>`; })}</div>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button>`,
      onMount: (dlg) => {
        dlg.querySelector('[data-add]:not([disabled])')?.focus();
        dlg.addEventListener('click', (e) => {
          const b = e.target.closest('[data-add]'); if (!b || b.disabled) return;
          store.dispatch('basket:add', { sku: b.dataset.add, from: b.dataset.from });
          dlg.close();
          ctx.toast(b.dataset.from === HERE ? `${skuLabel(b.dataset.add)} added` : `${skuLabel(b.dataset.add)} ordered from ${storeName(b.dataset.from)}; a transfer is raised when you take payment`);
        });
      },
    });
  }

  function payDialog(method) {
    const s = store.state; const total = totalOf(s.basket, s.discount);
    ctx.openDialog({
      title: `${method} payment · ${money(total)}`,
      body: html`<form id="tt-pay" novalidate>${method === 'Cash' ? html`<div class="field"><label class="label" for="tt-pay-tendered">Cash tendered, $</label>
          <input class="input" id="tt-pay-tendered" type="number" min="0" step="0.01" inputmode="decimal" aria-describedby="tt-pay-tendered-err"><p class="field-error" id="tt-pay-tendered-err" hidden></p></div>
          <p class="t-sm" data-change aria-live="polite" style="margin-top:.5rem"></p>`
        : html`<p class="t-sm">Ask the customer to tap or insert their card on the reader.</p>`}${simLabel()}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="tt-pay">${method === 'Cash' ? 'Take cash' : 'Card approved'}</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form'); const inp = form.querySelector('#tt-pay-tendered');
        (inp || dlg.querySelector('[type="submit"]')).focus();
        inp?.addEventListener('input', () => { const t = Number(inp.value); $('[data-change]', dlg).textContent = t >= total ? `Change due: ${money(t - total)}` : ''; });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          let tendered = null;
          if (inp) {
            tendered = Number(inp.value); const err = $('#tt-pay-tendered-err', dlg);
            const msg = !(tendered >= total) ? `At least ${money(total)}.` : '';
            err.textContent = msg; err.hidden = !msg; inp.setAttribute('aria-invalid', String(!!msg));
            if (msg) { inp.focus(); return; }
          }
          const lines = s.basket.map((l) => ({ ...l })); const discount = s.discount;
          store.dispatch('sale:complete', { method, tendered });
          const sale = store.state.sales[store.state.sales.length - 1];
          receipt = { ...sale, lines, discount, change: tendered ? tendered - total : 0 };
          dlg.close(); draw(); $('#tt-receipt-h', el)?.focus();
          ctx.toast(`Sale ${sale.id} complete${sale.transfers.length ? `; ${sale.transfers.join(', ')} requested` : ''}`);
        });
      },
    });
  }

  function draw() {
    const s = store.state; const lim = discountLimit(ctx);
    const list = PRODUCTS.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
    const sub = subtotal(s.basket); const tot = totalOf(s.basket, s.discount);
    setHTML(el, html`<div class="tt-reg">
      <section aria-labelledby="tt-items-h">
        <h2 class="sr-only" id="tt-items-h">Products</h2>
        <div class="field" style="margin-bottom:.75rem"><label class="label" for="tt-q">Find a product</label><input class="input" id="tt-q" type="search" value="${q}" placeholder="Name"></div>
        <ul class="tt-tiles">${list.map((p) => { const here = p.sizes.reduce((a, size) => a + (p.service ? 1 : onHand(s, skuOf(p.id, size))), 0); return html`<li><button type="button" class="tt-tile" data-product="${p.id}">
          <span class="tt-tile-name">${p.name}</span><span class="tt-tile-price num">${money(p.price)}</span>
          <span class="t-xs muted">${p.service ? 'service' : `${here} here${p.sizes[0] ? ` · ${p.sizes.join(' ')}` : ''}`}</span></button></li>`; })}</ul>
      </section>
      <section class="panel tt-basket" aria-labelledby="tt-basket-h" data-basket>
        ${receipt ? html`<div class="panel-head"><h2 class="h4" id="tt-receipt-h" tabindex="-1">Sale ${receipt.id} complete</h2></div>
          <div class="panel-body" data-receipt><ul class="tt-lines">${receipt.lines.map((l) => html`<li><span>${l.qty} × ${skuLabel(l.sku)}${l.from !== HERE ? html`<br><span class="t-xs">ships from ${storeName(l.from)}</span>` : ''}</span><span class="num">${money(l.qty * l.price)}</span></li>`)}</ul>
            <p class="tt-total"><span>${receipt.method}${receipt.discount ? `, ${receipt.discount}% off` : ''}</span><strong class="num">${money(totalOf(receipt.lines, receipt.discount))}</strong></p>
            ${receipt.change ? html`<p class="t-sm">Change given: <strong class="num">${money(receipt.change)}</strong></p>` : ''}
            ${receipt.transfers.length ? html`<p class="t-sm tt-note">Transfer ${receipt.transfers.join(', ')} raised. <a href="#/transfers">Track it</a>; the customer is told when it arrives.</p>` : ''}
            <button type="button" class="btn btn-primary" style="width:100%;margin-top:.75rem" data-new>New sale</button></div>`
        : html`<div class="panel-head"><h2 class="h4" id="tt-basket-h">Basket</h2>${s.basket.length ? html`<button type="button" class="btn btn-sm btn-quiet" data-clear>Clear</button>` : ''}</div>
          <div class="panel-body">
            ${s.basket.length ? html`<ul class="tt-lines" data-lines>${s.basket.map((l, i) => html`<li data-line="${l.sku}" data-from="${l.from}">
              <span><strong>${skuLabel(l.sku)}</strong>${l.from !== HERE ? html`<br><span class="chip" data-tone="info">from ${storeName(l.from)}</span>` : ''}</span>
              <span class="tt-step"><button type="button" class="btn btn-sm btn-icon" data-qty="${i}" data-d="-1" aria-label="One fewer ${skuLabel(l.sku)}">−</button><span class="num">${l.qty}</span>
                <button type="button" class="btn btn-sm btn-icon" data-qty="${i}" data-d="1" aria-label="One more ${skuLabel(l.sku)}" ${productOfSku(l.sku).service || onHand(s, l.sku, l.from) - inBasket(s, l.sku, l.from) > 0 ? '' : html`disabled`}>+</button></span>
              <span class="num">${money(l.qty * l.price)}</span></li>`)}</ul>` : html`<p class="t-sm muted">Tap a product to add it.</p>`}
            <div class="tt-disc"><label class="label" for="tt-disc">Discount, %</label><input class="input" id="tt-disc" type="number" min="0" max="${lim}" step="1" value="${s.discount}" aria-describedby="tt-disc-hint"><span class="t-xs muted" id="tt-disc-hint">Up to ${lim}% for a ${ctx.persona.toLowerCase()}</span></div>
            <p class="tt-sub"><span>Subtotal</span><span class="num">${money(sub)}</span></p>
            ${s.discount ? html`<p class="tt-sub"><span>Discount ${s.discount}%</span><span class="num">−${money(sub - tot)}</span></p>` : ''}
            <p class="tt-total"><span>Total</span><strong class="num" data-total>${money(tot)}</strong></p>
            <div class="tt-pay"><button type="button" class="btn btn-primary" data-pay="Card" ${s.basket.length ? '' : html`disabled`}>Card</button><button type="button" class="btn" data-pay="Cash" ${s.basket.length ? '' : html`disabled`}>Cash</button></div>
            <p class="t-xs muted" style="margin-top:.5rem">Prices include tax.</p>
          </div>`}
      </section></div>`);
  }

  const offs = [
    on(el, 'input', '#tt-q', (e) => { q = e.target.value; draw(); const i = $('#tt-q', el); i.focus(); i.setSelectionRange(q.length, q.length); }),
    on(el, 'click', '[data-product]', (_e, b) => { receipt = null; const p = PRODUCTS.find((x) => x.id === b.dataset.product); if (p.sizes.length === 1 && (p.service || onHand(store.state, skuOf(p.id, p.sizes[0])) - inBasket(store.state, skuOf(p.id, p.sizes[0]), HERE) > 0)) { store.dispatch('basket:add', { sku: skuOf(p.id, p.sizes[0]), from: HERE }); ctx.toast(`${p.name} added`); } else sizeDialog(p); }),
    on(el, 'click', '[data-qty]', (_e, b) => { const i = Number(b.dataset.qty); const l = store.state.basket[i]; store.dispatch('basket:qty', { i, qty: l.qty + Number(b.dataset.d) }); ($(`[data-qty="${i}"][data-d="${b.dataset.d}"]`, el) || $('#tt-q', el))?.focus(); }),
    on(el, 'change', '#tt-disc', (e) => {
      const lim = discountLimit(ctx); const v = Math.round(Number(e.target.value) || 0);
      if (v < 0 || v > lim) { ctx.toast(`A ${ctx.persona.toLowerCase()} can give up to ${lim}%.${lim < 30 ? ' Ask a store manager for more.' : ''}`); e.target.value = String(store.state.discount); return; }
      store.dispatch('basket:discount', { pct: v }); $('#tt-disc', el)?.focus();
    }),
    on(el, 'click', '[data-clear]', () => { store.dispatch('basket:clear'); $('#tt-q', el)?.focus(); }),
    on(el, 'click', '[data-pay]', (_e, b) => payDialog(b.dataset.pay)),
    on(el, 'click', '[data-new]', () => { receipt = null; draw(); $('#tt-q', el)?.focus(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
