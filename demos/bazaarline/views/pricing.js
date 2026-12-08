// Pricing (custom): every listing's price against the lowest rival offer, buy box won or lost. Choosing a listing shows
// the offers and a repricing rule (match or beat the lowest offer, with a margin floor) with a live preview of the
// price, margin and buy-box outcome before it is applied. A simulated suggestion fills in a sensible rule.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { SELLER, money, pct, listingOf, lowest, margin, wins, rulePrice, floorPrice } from '../store.js';

const TYPES = ['Beat lowest by', 'Match lowest'];

export function render(el, ctx) {
  const { store } = ctx;
  let sel = ctx.params?.[0] && listingOf(store.state, ctx.params[0]) ? ctx.params[0] : (store.state.listings.find((l) => !wins(l)) || store.state.listings[0]).id;
  let form = null; // {type, amount, floor} being edited
  let err = '';

  const ruleOf = (l) => form || l.rule || { type: 'Beat lowest by', amount: 0.01, floor: 20 };

  function preview(l, r) {
    const p = rulePrice(l, r); const w = wins(l, p.price);
    return html`<div class="bz-preview" data-preview aria-live="polite">
      <div><span class="label">New price</span><strong class="num" data-new-price>${money(p.price)}</strong><span class="t-xs muted">now ${money(l.price)}</span></div>
      <div><span class="label">Margin</span><strong class="num">${pct(margin(l, p.price), 1)}</strong><span class="t-xs muted">floor price ${money(p.floor)}</span></div>
      <div><span class="label">Buy box</span><strong data-outcome="${w ? 'won' : 'lost'}">${w ? 'Won' : 'Still lost'}</strong><span class="t-xs muted">lowest rival ${money(lowest(l))}</span></div>
      ${p.held ? html`<p class="t-sm bz-warn" style="grid-column:1/-1">The rule stops at the floor: ${money(p.floor)} keeps a ${r.floor}% margin, above the lowest rival offer. Lower the floor or accept losing the buy box on this listing.</p>` : ''}
    </div>`;
  }

  function draw() {
    const s = store.state; const l = listingOf(s, sel); const r = ruleOf(l);
    setHTML(el, html`<div class="bz-pricing">
      <section class="panel" aria-labelledby="bz-pos-h"><div class="panel-head"><h2 class="h4" id="bz-pos-h">Price position</h2><span class="t-xs muted">${s.listings.filter((x) => !wins(x)).length} buy boxes lost</span></div>
        <div class="table-wrap"><table class="table cards"><caption class="sr-only">Your price against the lowest rival offer</caption>
          <thead><tr><th scope="col">Listing</th><th scope="col" class="r">Your price</th><th scope="col" class="r">Lowest rival</th><th scope="col" class="r">Margin</th><th scope="col">Buy box</th></tr></thead>
          <tbody>${s.listings.map((x) => html`<tr data-row="${x.id}" data-on="${x.id === sel}">
            <th scope="row" data-label="Listing"><button type="button" class="link-btn" data-pick="${x.id}" aria-pressed="${x.id === sel}">${x.name}</button>${x.rule ? html`<br><span class="t-xs muted">rule: ${x.rule.type === 'Match lowest' ? 'match' : `beat by ${money(x.rule.amount)}`}, floor ${x.rule.floor}%</span>` : ''}</th>
            <td class="r num" data-label="Your price">${money(x.price)}</td><td class="r num" data-label="Lowest rival">${money(lowest(x))}</td>
            <td class="r num" data-label="Margin">${pct(margin(x), 1)}</td>
            <td data-label="Buy box"><span class="chip" data-tone="${wins(x) ? 'ok' : 'danger'}" data-bb>${wins(x) ? 'Won' : 'Lost'}</span></td></tr>`)}</tbody></table></div>
      </section>
      <section class="panel" aria-labelledby="bz-rule-h" data-rule-panel="${l.id}">
        <div class="panel-head"><div><h2 class="h4" id="bz-rule-h" tabindex="-1">${l.name}</h2><span class="t-xs muted">cost ${money(l.cost)} · fee ${pct(SELLER.fee)} · ${l.sessions.toLocaleString('en-US')} visits a day</span></div>
          <span class="chip" data-tone="${wins(l) ? 'ok' : 'danger'}">${wins(l) ? 'Buy box won' : 'Buy box lost'}</span></div>
        <div class="panel-body">
          <h3 class="t-sm" style="font-weight:700;margin-bottom:.4rem">Offers</h3>
          <ul class="bz-offers">${[{ seller: `${SELLER.name} (you)`, price: l.price, prime: true, me: true }, ...l.offers].sort((a, b) => a.price - b.price).map((o) => html`<li data-me="${o.me ? 'true' : 'false'}"><span>${o.seller}</span><span class="t-xs muted">${o.prime ? 'fast delivery' : 'standard delivery'}</span><span class="num">${money(o.price)}</span></li>`)}</ul>
          <form id="bz-rule" class="bz-rule" novalidate>
            <h3 class="t-sm" style="font-weight:700;grid-column:1/-1">Repricing rule</h3>
            <div class="field"><label class="label" for="bz-rule-type">Rule</label><select class="select" id="bz-rule-type">${TYPES.map((t) => html`<option ${t === r.type ? html`selected` : ''}>${t}</option>`)}</select></div>
            <div class="field"><label class="label" for="bz-rule-amount">Beat by, $</label><input class="input" id="bz-rule-amount" type="number" min="0.01" max="5" step="0.01" value="${r.amount}" ${r.type === 'Match lowest' ? html`disabled` : ''} aria-describedby="bz-rule-err"></div>
            <div class="field"><label class="label" for="bz-rule-floor">Margin floor, %</label><input class="input" id="bz-rule-floor" type="number" min="0" max="60" step="1" value="${r.floor}" aria-describedby="bz-rule-err"></div>
            <p class="field-error" id="bz-rule-err" ${err ? '' : html`hidden`} style="grid-column:1/-1">${err}</p>
            ${preview(l, r)}
            <div class="flex flex-wrap gap-2" style="grid-column:1/-1">
              <button type="submit" class="btn btn-primary" data-apply>Apply rule</button>
              <button type="button" class="btn" data-suggest>Suggest a rule</button>
            </div>
            <p class="t-xs muted" style="grid-column:1/-1">Suggestions are simulated: beat the lowest offer by a cent while keeping at least a 22% margin, the account target. Floor at ${r.floor}%: ${money(floorPrice(l, r.floor / 100))}.</p>
          </form>
        </div></section></div>`);
  }

  function readRule() {
    const type = $('#bz-rule-type', el).value;
    const amount = Number($('#bz-rule-amount', el).value); const floor = Number($('#bz-rule-floor', el).value);
    err = type !== 'Match lowest' && !(amount >= 0.01 && amount <= 5) ? 'Beat by between $0.01 and $5.00.' : !(floor >= 0 && floor <= 60) ? 'Margin floor between 0% and 60%.' : '';
    return { type, amount: type === 'Match lowest' ? 0 : amount, floor };
  }
  const refresh = (focusId) => { form = readRule(); draw(); if (focusId) { const f = $(`#${focusId}`, el); f?.focus(); } };

  const offs = [
    on(el, 'click', '[data-pick]', (_e, b) => { sel = b.dataset.pick; form = null; err = ''; draw(); $('#bz-rule-h', el)?.focus(); }),
    on(el, 'change', '#bz-rule-type', () => refresh('bz-rule-type')),
    on(el, 'change', '#bz-rule-amount, #bz-rule-floor', (e) => refresh(e.target.id)),
    on(el, 'click', '[data-suggest]', () => { form = { type: 'Beat lowest by', amount: 0.01, floor: 22 }; err = ''; draw(); $('[data-apply]', el)?.focus(); ctx.toast('Suggested: beat by $0.01, floor 22% (simulated)'); }),
    on(el, 'submit', '#bz-rule', (e) => {
      e.preventDefault();
      const r = readRule();
      if (err) { form = r; draw(); $('#bz-rule-amount', el)?.focus(); return; }
      const l = listingOf(store.state, sel); const before = wins(l);
      store.dispatch('price:rule', { id: sel, ...r });
      form = null;
      const now = wins(listingOf(store.state, sel));
      ctx.toast(`${l.name} now ${money(listingOf(store.state, sel).price)}${now && !before ? ': buy box won' : now ? '' : ': buy box still lost'}`);
      $('[data-apply]', el)?.focus();
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
