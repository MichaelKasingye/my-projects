// Checkout (custom): settle a visit with retail products and a tip. Simulated: no card data, nothing is charged.
import { html, setHTML, icon, fmt, on } from '../../../assets/js/core/utils.js';
import { eur, CLIENT } from '../store.js';

const TIPS = [0, 10, 15, 20];

export function render(el, ctx) {
  const { store } = ctx;
  const salonPersona = ctx.persona === 'Salon';
  const ui = { bookingId: ctx.params?.[0] || '', products: new Set(), tip: 10, paid: null };

  function draw() {
    const s = store.state;
    // pay after the visit: only today's visits (and any earlier unpaid ones) can be checked out
    const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999);
    const open = s.bookings.filter((b) => b.status === 'Booked' && new Date(b.start) <= endOfToday && (salonPersona || b.client === CLIENT))
      .sort((a, b) => new Date(a.start) - new Date(b.start));
    if (!ui.bookingId || !open.some((b) => b.id === ui.bookingId)) ui.bookingId = ui.paid ? ui.bookingId : (open[0]?.id || '');
    const b = s.bookings.find((x) => x.id === ui.bookingId);
    const stylist = b && s.stylists.find((x) => x.id === b.resource);
    const extras = s.products.filter((p) => ui.products.has(p.id));
    const tip = b ? Math.round((b.price * ui.tip) / 100) : 0;
    const total = b ? b.price + extras.reduce((sum, p) => sum + p.price, 0) + tip : 0;
    const receipt = ui.paid && s.receipts.find((r) => r.id === ui.paid);

    if (receipt) {
      setHTML(el, html`<section class="vc-receipt" data-receipt aria-labelledby="vc-rc-h">
        <p class="sim-label">${icon('info', 'icon-sm')} Simulated — no real transaction</p>
        <h2 class="h2" id="vc-rc-h" style="margin-top:.75rem">Paid ${eur(receipt.total)}</h2>
        <p class="muted t-sm">Receipt ${receipt.id} · ${fmt.dateTime(receipt.at)}</p>
        <table class="table" style="margin-top:1rem"><caption class="sr-only">Receipt lines</caption><tbody>
          ${receipt.lines.map((l) => html`<tr><td>${l.name}</td><td class="r num">${eur(l.price)}</td></tr>`)}
          <tr><td>Tip</td><td class="r num">${eur(receipt.tip)}</td></tr>
          <tr><th scope="row">Total</th><td class="r num"><strong>${eur(receipt.total)}</strong></td></tr></tbody></table>
        <div class="flex gap-2" style="margin-top:1.25rem"><a class="btn" href="#/appointments">My appointments</a>
          <button class="btn btn-primary" type="button" data-again>Check out another visit</button></div></section>`);
      return;
    }
    if (!b) {
      setHTML(el, html`<div class="empty"><strong>Nothing to check out today</strong>Visits appear here on the day, so you pay after the appointment, not before.
        <p style="margin-top:1rem"><a class="btn btn-primary" href="#/book">Book a visit</a></p></div>`);
      return;
    }
    setHTML(el, html`<div class="vc-checkout">
      <section aria-labelledby="vc-co-h">
        <div class="field" style="max-width:28rem"><label class="label" for="vc-visit">Visit</label>
          <select class="select" id="vc-visit" data-visit>${open.map((x) => html`<option value="${x.id}" ${x.id === ui.bookingId ? html`selected` : ''}>${fmt.dateShort(x.start)} ${fmt.time(x.start)} · ${x.title} · ${x.client}</option>`)}</select></div>
        <h2 class="h3" id="vc-co-h" style="margin-top:1.5rem">${b.title} with ${stylist.name}</h2>
        <p class="t-sm muted">${fmt.dateTime(b.start)} · ${b.duration} min · ${b.id}</p>
        <h3 class="label" style="margin-top:1.75rem">Take home</h3>
        <div class="vc-options">${s.products.map((p) => html`<button type="button" class="vc-opt" role="checkbox" aria-checked="${ui.products.has(p.id)}" data-product-add="${p.id}">
          <span class="vc-opt-name">${p.name}</span><strong class="num">${eur(p.price)}</strong></button>`)}</div>
        <h3 class="label" style="margin-top:1.75rem">Tip for ${stylist.name.split(' ')[0]}</h3>
        <div class="seg" role="group" aria-label="Tip">${TIPS.map((t) => html`<button type="button" data-tip="${t}" aria-pressed="${t === ui.tip}">${t ? `${t}%` : 'No tip'}</button>`)}</div>
      </section>
      <aside class="vc-summary" aria-labelledby="vc-tot-h">
        <h3 class="h4" id="vc-tot-h">Total</h3>
        <table class="table"><caption class="sr-only">Checkout total</caption><tbody>
          <tr><td>${b.title}</td><td class="r num">${eur(b.price)}</td></tr>
          ${extras.map((p) => html`<tr><td>${p.name}</td><td class="r num">${eur(p.price)}</td></tr>`)}
          <tr><td>Tip (${ui.tip}%)</td><td class="r num">${eur(tip)}</td></tr>
          <tr><th scope="row">To pay</th><td class="r num"><strong data-total>${eur(total)}</strong></td></tr></tbody></table>
        <p class="sim-label" style="margin-top:1rem">${icon('info', 'icon-sm')} Simulated — no real transaction</p>
        <button class="btn btn-primary btn-lg" type="button" data-pay style="width:100%;margin-top:1rem">Take payment · ${eur(total)}</button>
        <p class="t-xs muted" style="margin-top:.5rem">No card details are collected in this demo.</p>
      </aside></div>`);
  }

  const offs = [
    on(el, 'change', '[data-visit]', (e, sel) => { ui.bookingId = sel.value; draw(); }),
    on(el, 'click', '[data-product-add]', (e, btn) => { const id = btn.dataset.productAdd; if (ui.products.has(id)) ui.products.delete(id); else ui.products.add(id); draw(); el.querySelector(`[data-product-add="${id}"]`)?.focus(); }),
    on(el, 'click', '[data-tip]', (e, btn) => { ui.tip = Number(btn.dataset.tip); draw(); el.querySelector(`[data-tip="${ui.tip}"]`)?.focus(); }),
    on(el, 'click', '[data-pay]', () => {
      store.dispatch('checkout:paid', { bookingId: ui.bookingId, products: [...ui.products], tipPct: ui.tip });
      ui.paid = store.state.receipts[0].id;
      ui.products.clear();
      draw();
      ctx.toast('Payment recorded (simulated)');
    }),
    on(el, 'click', '[data-again]', () => { ui.paid = null; ui.bookingId = ''; draw(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
