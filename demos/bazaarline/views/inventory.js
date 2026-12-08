// Inventory (custom): days of cover per listing against its supplier lead time. A bar shows cover at today's sales rate,
// a tick marks lead time plus a 7-day safety buffer, and stock on the way shows when it lands. Plan a restock from here.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { SAFETY, listingOf, dailyUnits, cover, needsReorder, gapDays, suggestQty, wins } from '../store.js';

const MAX = 60;

function restockDialog(l, ctx, done) {
  const fid = 'bz-restock';
  const fields = [{ key: 'qty', label: 'Units to order', type: 'number', required: true, min: 10, max: 10000, hint: `Suggested ${suggestQty(l)}: ${dailyUnits(l)} a day for the ${l.lead}-day lead time plus 30 days, less stock and stock on the way.` }];
  ctx.openDialog({
    title: `Restock ${l.name}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <div style="display:grid;gap:.9rem">${renderFields(fid, fields, { qty: suggestQty(l) || 100 })}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Place purchase order</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); form.querySelector('input')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        if (!showErrors(form, validate(fields, v), fid)) return;
        ctx.store.dispatch('restock:plan', { id: l.id, qty: v.qty });
        dlg.close(); ctx.toast(`${v.qty} ${l.name} ordered, arriving in ${l.lead} days`); done?.();
      });
    },
  });
}

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const rows = [...s.listings].sort((a, b) => (cover(a) - a.lead) - (cover(b) - b.lead));
    const flagged = rows.filter(needsReorder);
    setHTML(el, html`<p class="t-sm" style="margin-bottom:var(--gap)" data-reorder-sum>${flagged.length ? html`<strong>${flagged.length} ${flagged.length === 1 ? 'listing runs' : 'listings run'} out before new stock could land:</strong> ${flagged.map((l) => l.name).join(', ')}.` : 'Every listing has cover past its lead time, or stock on order.'}${rows.some(gapDays) ? html` ${rows.filter(gapDays).length} on order will still run out before the stock lands.` : ''} Cover uses today's sales rate; winning a buy box sells five times faster.</p>
      <section class="panel"><div class="panel-head"><strong class="t-sm">Days of cover</strong><span class="t-xs muted bz-legend"><span><i class="bz-k bz-k-cover"></i>cover</span><span><i class="bz-k bz-k-lead"></i>lead time + ${SAFETY} days</span><span><i class="bz-k bz-k-in"></i>stock on the way lands</span></span></div>
        <ul class="bz-cover" data-cover>${rows.map((l) => { const c = cover(l); const need = needsReorder(l); return html`<li data-sku="${l.id}" data-need="${need}">
          <div class="bz-cover-name"><strong>${l.name}</strong><span class="t-xs muted"><span class="num">${l.stock}</span> in stock · <span class="num">${dailyUnits(l)}</span> a day${wins(l) ? '' : ' (buy box lost)'}${l.inbound ? html` · <span class="num">${l.inbound}</span> on the way, ${l.eta} days` : ''}</span></div>
          <div class="bz-bar" role="img" aria-label="${Math.round(c)} days of cover; lead time ${l.lead} days${l.inbound ? `; ${l.inbound} units land in ${l.eta} days` : ''}">
            <i class="bz-fill" data-short="${need}" style="width:${Math.min(100, (c / MAX) * 100)}%"></i>
            <i class="bz-lead" style="left:${Math.min(100, ((l.lead + SAFETY) / MAX) * 100)}%"></i>
            ${l.inbound ? html`<i class="bz-in" style="left:${Math.min(100, (l.eta / MAX) * 100)}%"></i>` : ''}</div>
          <span class="num bz-days" data-days>${c >= MAX ? `${MAX}+` : Math.round(c)} d</span>
          ${need ? html`<button type="button" class="btn btn-sm btn-primary" data-plan="${l.id}">Plan restock</button>` : gapDays(l) ? html`<span class="t-xs bz-gap" data-gap>out of stock ${gapDays(l)} ${gapDays(l) === 1 ? 'day' : 'days'} before the restock lands</span>` : html`<span class="t-xs muted">${l.inbound ? 'restock on the way' : 'ok'}</span>`}</li>`; })}</ul></section>`);
  }
  const offs = [
    on(el, 'click', '[data-plan]', (_e, b) => restockDialog(listingOf(store.state, b.dataset.plan), ctx, () => $('[data-cover]', el)?.querySelector('[data-plan]')?.focus())),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
