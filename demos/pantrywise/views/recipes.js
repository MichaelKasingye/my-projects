// Recipes (custom): every dish's plate cost at today's prices, its food cost against the 28% target and how much it
// moved with the latest price changes. Open a dish for the line-by-line cost; a manager can reprice it, with the
// price that would bring it back to target shown alongside.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { TARGET, itemOf, priceNow, priceBefore, plateCost, foodCostPct, margin, money, qtyText, isManager } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  const open = new Set(ctx.params?.[0] ? [ctx.params[0]] : []);

  function repriceDialog(r) {
    const s = store.state; const cost = plateCost(s, r);
    const fid = 'pw-reprice';
    const atTarget = Math.ceil((cost / (TARGET / 100)) * 2) / 2;
    const fields = [{ key: 'price', label: 'Menu price, $', type: 'number', required: true, min: 1, max: 200, step: '0.5', hint: `Plate cost ${money(cost)}. ${money(atTarget)} brings it to ${TARGET}% or under.` }];
    ctx.openDialog({
      title: `Reprice ${r.name}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${renderFields(fid, fields, { price: r.price })}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save price</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form'); $(`#${fid}-price`, form).select();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const v = readForm(form, fields);
          const errs = { ...validate(fields, v) };
          if (!errs.price && v.price <= cost) errs.price = `That is below the plate cost of ${money(cost)}.`;
          if (!errs.price && Math.round(v.price * 2) !== v.price * 2) errs.price = 'Use whole or half dollars.';
          if (!showErrors(form, errs, fid)) return;
          store.dispatch('recipe:price', { id: r.id, price: v.price });
          dlg.close(); ctx.toast(`${r.name} now ${money(v.price)}: food cost ${foodCostPct(store.state, store.state.recipes.find((x) => x.id === r.id)).toFixed(1)}%`);
          $(`[data-reprice="${r.id}"]`, el)?.focus();
        });
      },
    });
  }

  function draw() {
    const s = store.state;
    const focused = el.contains(document.activeElement) ? (document.activeElement.dataset.dish || null) : null;
    const over = s.recipes.filter((r) => foodCostPct(s, r) > TARGET);
    setHTML(el, html`<p class="t-sm" style="margin-bottom:.75rem" data-recipes-summary>Target food cost <strong>${TARGET}%</strong> (margin ${100 - TARGET}%). <strong>${over.length} of ${s.recipes.length}</strong> dishes are over target at today's prices.${isManager(ctx) ? '' : ' A manager sets menu prices.'}</p>
      <ul class="pw-dishes">${s.recipes.map((r) => {
        const cost = plateCost(s, r); const fc = foodCostPct(s, r); const fcBefore = foodCostPct(s, r, priceBefore); const isOpen = open.has(r.id); const d = fc - fcBefore;
        return html`<li class="panel pw-dish ${fc > TARGET ? 'is-over' : ''}" data-recipe="${r.id}">
          <div class="pw-dish-row">
            <button type="button" class="pw-dish-name" data-dish="${r.id}" aria-expanded="${isOpen}" aria-controls="pw-lines-${r.id}">${r.name}</button>
            <span class="pw-fig"><span class="t-xs muted">Menu</span><span class="num">${money(r.price)}</span></span>
            <span class="pw-fig"><span class="t-xs muted">Plate cost</span><span class="num" data-cost>${money(cost)}</span></span>
            <span class="pw-fig"><span class="t-xs muted">Food cost</span><span class="num pw-fc" data-fc>${fc.toFixed(1)}%</span></span>
            <span class="pw-fig"><span class="t-xs muted">Margin</span><span class="num" data-margin>${margin(s, r).toFixed(1)}%</span></span>
            <span class="pw-fig"><span class="t-xs muted">Last change</span><span class="num ${d > 0.05 ? 'pw-up' : ''}" data-delta>${Math.abs(d) < 0.05 ? 'none' : `${d > 0 ? '+' : ''}${d.toFixed(1)} pts`}</span></span>
            <span class="pw-bar" aria-hidden="true"><span style="width:${Math.min(100, (fc / 50) * 100)}%"></span><i style="left:${(TARGET / 50) * 100}%"></i></span>
          </div>
          <div id="pw-lines-${r.id}" ${isOpen ? '' : html`hidden`}>
            <div class="table-wrap"><table class="table cards pw-lines"><caption class="sr-only">Cost lines for ${r.name}</caption>
              <thead><tr><th scope="col">Ingredient</th><th scope="col" class="r">Per plate</th><th scope="col" class="r">Price</th><th scope="col" class="r">Line cost</th></tr></thead>
              <tbody>${r.lines.map((l) => { const it = itemOf(s, l.item); const up = priceNow(it) > priceBefore(it); return html`<tr data-line="${l.item}"><td data-label="Ingredient">${it.name}${up ? html` <span class="pw-up t-xs">price up</span>` : ''}</td><td data-label="Per plate" class="r num">${qtyText(l.qty, it.unit)}</td><td data-label="Price" class="r num">${money(priceNow(it))}/${it.unit}</td><td data-label="Line cost" class="r num">${money(l.qty * priceNow(it))}</td></tr>`; })}</tbody></table></div>
            <p class="t-sm" style="margin-top:.5rem">${r.weekly} sold a week · food cost ${money(cost * r.weekly)} a week${isManager(ctx) ? html` · <button type="button" class="btn btn-sm" data-reprice="${r.id}">Reprice</button>` : ''}</p>
          </div>
        </li>`;
      })}</ul>`);
    if (focused) $(`[data-dish="${focused}"]`, el)?.focus();
  }

  const offs = [
    on(el, 'click', '[data-dish]', (_e, b) => { const id = b.dataset.dish; if (open.has(id)) open.delete(id); else { open.add(id); store.dispatch('recipe:open'); } draw(); $(`[data-dish="${id}"]`, el)?.focus(); }),
    on(el, 'click', '[data-reprice]', (_e, b) => repriceDialog(store.state.recipes.find((x) => x.id === b.dataset.reprice))),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
