// catalogue: listing grid with search and filters, detail dialog, cart/selection and simulated checkout.
import { html, setHTML, $, on, icon, fmt, debounce } from '../core/utils.js';

export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const idField = o.idField || 'id';
  const cartKey = o.cart?.collection || 'cart';
  const state = { q: '', filters: {} };
  const items = () => (store.state[o.collection] || []).filter((r) => !o.filterFn || o.filterFn(r, ctx));
  const money = (v) => (o.formatPrice ? o.formatPrice(v) : fmt.money(v, o.currency || 'USD', o.decimals ?? 2, o.locale));
  if (o.cart && !Array.isArray(store.state[cartKey])) store.state[cartKey] = [];

  setHTML(el, html`
    <div class="flex flex-wrap items-end gap-3" style="margin-bottom:var(--gap)">
      <div class="field" style="flex:1 1 14rem;max-width:22rem"><label class="label" for="cat-q">Search</label>
        <input class="input" id="cat-q" type="search" data-q placeholder="${o.searchPlaceholder || 'Search'}"></div>
      ${(o.filters || []).map((f) => html`<div class="field" style="min-width:10rem"><label class="label" for="cat-f-${f.key}">${f.label}</label>
        <select class="select" id="cat-f-${f.key}" data-filter="${f.key}"><option value="">All</option>
        ${Array.from(new Set(items().map((r) => r[f.key]))).map((v) => html`<option>${v}</option>`)}</select></div>`)}
      <span class="t-sm muted" data-count aria-live="polite" style="padding-bottom:.55rem"></span>
      ${o.cart ? html`<button type="button" class="btn" data-open-cart style="margin-left:auto">${icon(o.cart.icon || 'shopping-bag', 'icon-sm')} <span data-cart-label></span></button>` : ''}
    </div>
    <div data-grid style="display:grid;gap:var(--gap);grid-template-columns:repeat(auto-fill,minmax(${o.minWidth || '14rem'},1fr))"></div>`);

  const cart = () => store.state[cartKey] || [];
  const cartCount = () => cart().reduce((s, c) => s + c.qty, 0);
  const cartTotal = () => cart().reduce((s, c) => { const it = (store.state[o.collection] || []).find((x) => x[idField] === c.id); return s + (it ? o.price(it) * c.qty : 0); }, 0);

  function draw() {
    const q = state.q.toLowerCase();
    const list = items().filter((r) => (!q || (o.search || ['name']).some((k) => String(r[k] ?? '').toLowerCase().includes(q)))
      && Object.entries(state.filters).every(([k, v]) => !v || String(r[k]) === v));
    $('[data-count]', el).textContent = `${list.length} ${o.noun || 'items'}`;
    if (o.cart) $('[data-cart-label]', el).textContent = `${o.cart.name || 'Bag'} (${cartCount()})`;
    setHTML($('[data-grid]', el), list.length ? html`${list.map((r) => html`<article class="panel" style="display:flex;flex-direction:column" data-item="${r[idField]}">
      ${o.image ? html`<div style="border-bottom:1px solid var(--brand-border)">${o.image(r, ctx)}</div>` : ''}
      <div style="padding:.85rem var(--cell-x);display:grid;gap:.3rem;flex:1">
        <h2 class="h4" style="font-size:var(--fs-base)"><button type="button" class="link-btn" style="text-decoration:none;color:var(--brand-text);font-weight:700;text-align:left" data-detail="${r[idField]}">${o.title(r)}</button></h2>
        ${o.subtitle ? html`<p class="t-sm muted">${o.subtitle(r, ctx)}</p>` : ''}
        ${o.meta ? html`<div class="t-xs muted">${o.meta(r, ctx)}</div>` : ''}
      </div>
      <div class="flex items-center justify-between gap-2" style="padding:.6rem var(--cell-x);border-top:1px solid var(--brand-border)">
        <strong class="num">${o.price ? money(o.price(r)) : ''}</strong>
        ${o.cart ? html`<button type="button" class="btn btn-sm btn-primary" data-add="${r[idField]}" ${o.available && !o.available(r) ? html`disabled` : ''}>${o.cart.addLabel || 'Add'}</button>` : ''}
        ${o.select ? html`<button type="button" class="btn btn-sm btn-primary" data-select="${r[idField]}" ${o.select.disabled?.(r, ctx) ? html`disabled` : ''}>${typeof o.select.label === 'function' ? o.select.label(r, ctx) : o.select.label}</button>` : ''}
      </div></article>`)}`
      : html`<div class="empty" style="grid-column:1/-1"><strong>Nothing matches</strong>Try another search or <button type="button" class="link-btn" data-clear>clear the filters</button>.</div>`);
  }

  function detail(id) {
    const r = items().find((x) => String(x[idField]) === String(id));
    if (!r) return;
    ctx.openDialog({
      title: o.title(r),
      body: html`${o.image ? o.image(r, ctx, true) : ''}<div style="margin-top:1rem">${o.detail ? o.detail(r, ctx) : (o.subtitle ? o.subtitle(r, ctx) : '')}</div>`,
      actions: o.cart ? html`<button class="btn" type="button" data-close>Close</button><button class="btn btn-primary" type="button" data-add-d>${o.cart.addLabel || 'Add'} · ${money(o.price(r))}</button>`
        : (o.select ? html`<button class="btn" type="button" data-close>Close</button><button class="btn btn-primary" type="button" data-select-d>${typeof o.select.label === 'function' ? o.select.label(r, ctx) : o.select.label}</button>` : null),
      onMount: (dlg) => {
        dlg.querySelector('[data-add-d]')?.addEventListener('click', () => { add(r[idField]); dlg.close(); });
        dlg.querySelector('[data-select-d]')?.addEventListener('click', () => { o.select.run(r, ctx); dlg.close(); });
      },
    });
  }

  function add(id) {
    const c = cart();
    const line = c.find((x) => x.id === id);
    if (line) line.qty += 1; else c.push({ id, qty: 1 });
    const it = items().find((x) => x[idField] === id);
    store.dispatch(o.cart.addEvent || 'cart:add', { id, log: o.cart.log === false ? undefined : `Added ${o.title(it)} to ${o.cart.name || 'bag'}` });
    ctx.toast(`${o.title(it)} added`);
  }

  function openCart() {
    const lines = cart().map((c) => ({ ...c, item: (store.state[o.collection] || []).find((x) => x[idField] === c.id) })).filter((l) => l.item);
    ctx.openDialog({
      title: o.cart.name || 'Bag',
      label: 'cart',
      body: lines.length ? html`<table class="table"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Total</th><th><span class="sr-only">Remove</span></th></tr></thead><tbody>
        ${lines.map((l) => html`<tr><td>${o.title(l.item)}</td><td class="r num">${l.qty}</td><td class="r num">${money(o.price(l.item) * l.qty)}</td>
          <td class="r"><button type="button" class="btn btn-sm btn-quiet" data-remove="${l.id}" aria-label="Remove ${o.title(l.item)}">${icon('x', 'icon-sm')}</button></td></tr>`)}</tbody></table>
        <p class="flex justify-between" style="margin-top:1rem"><strong>Total</strong><strong class="num">${money(cartTotal())}</strong></p>
        <p class="sim-label" style="margin-top:1rem">Simulated — no real transaction</p>`
        : html`<div class="empty"><strong>Your ${(o.cart.name || 'bag').toLowerCase()} is empty</strong>Add something from the list.</div>`,
      actions: lines.length ? html`<button class="btn" type="button" data-close>Keep browsing</button><button class="btn btn-primary" type="button" data-checkout>${o.cart.checkoutLabel || 'Check out (simulated)'}</button>` : null,
      onMount: (dlg) => {
        dlg.addEventListener('click', (e) => {
          const rm = e.target.closest('[data-remove]');
          if (rm) { store.state[cartKey] = cart().filter((c) => c.id !== rm.dataset.remove); store.dispatch('cart:remove', {}); dlg.close(); openCart(); }
          if (e.target.closest('[data-checkout]')) {
            const result = o.cart.onCheckout(lines, cartTotal(), ctx);
            store.state[cartKey] = [];
            store.dispatch(o.cart.checkoutEvent || 'cart:checkout', { log: result?.log || `Checked out ${lines.length} items, ${money(cartTotal())} (simulated)` });
            dlg.close();
            ctx.toast(result?.toast || 'Order placed (simulated)');
            if (result?.navigate) ctx.navigate(...result.navigate);
          }
        });
      },
    });
  }

  const offs = [
    on(el, 'input', '[data-q]', debounce((e) => { state.q = e.target.value; draw(); }, 80)),
    on(el, 'change', '[data-filter]', (e, s) => { state.filters[s.dataset.filter] = s.value; draw(); }),
    on(el, 'click', '[data-clear]', () => { state.q = ''; state.filters = {}; $('[data-q]', el).value = ''; el.querySelectorAll('[data-filter]').forEach((s) => { s.value = ''; }); draw(); }),
    on(el, 'click', '[data-detail]', (e, b) => detail(b.dataset.detail)),
    on(el, 'click', '[data-add]', (e, b) => add(b.dataset.add)),
    on(el, 'click', '[data-select]', (e, b) => { const r = items().find((x) => String(x[idField]) === b.dataset.select); o.select.run(r, ctx); }),
    on(el, 'click', '[data-open-cart]', openCart),
    store.subscribe(draw),
  ];
  draw();
  if (ctx.params?.[0]) detail(ctx.params[0]);
  return () => offs.forEach((f) => f());
}
