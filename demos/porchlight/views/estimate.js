// Estimate a home (custom): any address on a Linden Park street, with the home's size and rooms, valued from the same
// comparable sales as the listings, with the sales and the adjustments shown.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { STREETS, estimate, usd, usdK, miles, AREA } from '../store.js';

const FIELDS = [
  { key: 'number', label: 'House number', type: 'number', required: true, min: 1, max: 400 },
  { key: 'street', label: 'Street', type: 'select', required: true, options: [{ value: '', label: 'Choose a street' }, ...STREETS.map((s) => s.name)] },
  { key: 'type', label: 'Type', type: 'select', required: true, options: ['House', 'Townhouse', 'Condo'] },
  { key: 'beds', label: 'Bedrooms', type: 'number', required: true, min: 0, max: 8 },
  { key: 'baths', label: 'Bathrooms', type: 'number', required: true, min: 1, max: 6, step: '0.5' },
  { key: 'sqft', label: 'Floor area, sq ft', type: 'number', required: true, min: 300, max: 8000 },
];

/** A street address to a map point: the number runs along the street, odd numbers on one side. */
function place(number, street) {
  const s = STREETS.find((x) => x.name === street);
  const along = 40 + ((number * 3) % 720);
  const side = number % 2 ? -14 : 14;
  return s.y !== undefined ? { x: along, y: s.y + side } : { x: s.x + side, y: Math.min(420, 40 + ((number * 2) % 380)) };
}

export function render(el, ctx) {
  let result = null;
  setHTML(el, html`<div class="pc-estimate">
    <form id="pc-est" class="panel" novalidate aria-labelledby="pc-est-form-h"><div class="panel-head"><h2 class="h4" id="pc-est-form-h">Your home in ${AREA.name}</h2></div>
      <div class="panel-body"><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div class="pc-est-fields">${renderFields('pc-est', FIELDS, { type: 'House', beds: 3, baths: 2 })}</div>
        <button type="submit" class="btn btn-primary" style="margin-top:1rem">Estimate</button></div></form>
    <section aria-live="polite" data-result></section></div>`);
  const out = $('[data-result]', el);
  function draw() {
    if (!result) { setHTML(out, html`<p class="t-sm muted">Enter a home to see its estimate and the sales it is built from.</p>`); return; }
    const { h, e } = result;
    setHTML(out, html`<div class="panel"><div class="panel-head"><h2 class="h4">${h.address}</h2><span class="chip" data-tone="${e.confidence === 'High' ? 'ok' : 'warn'}">${e.confidence} confidence</span></div>
      <div class="panel-body"><p class="pc-est"><span class="num" data-est-value>${usd(e.value)}</span><span class="t-sm muted">likely range ${usdK(e.low)} to ${usdK(e.high)}</span></p>
        <ol class="pc-comp-list">${e.comps.map((c) => html`<li><span>${c.address}<br><span class="t-xs muted">${c.beds} bed, ${c.sqft.toLocaleString('en-US')} sq ft · ${miles(c.dist)} away · sold ${fmt.dateShort(c.soldAt)}</span></span>
          <span class="num r">${usd(c.price)}<br><span class="t-xs muted">adjusted ${usd(c.adjusted)}</span></span></li>`)}</ol>
        <p class="t-xs muted">Simulated estimate from fictional sales; not an appraisal.</p></div></div>`);
  }
  const offs = [
    on(el, 'submit', '#pc-est', (ev, form) => {
      ev.preventDefault();
      const v = readForm(form, FIELDS);
      const errs = validate(FIELDS, v);
      if (v.type !== 'Condo' && v.beds === 0) errs.beds = 'A house or townhouse needs at least one bedroom.';
      if (!showErrors(form, errs, 'pc-est')) return;
      const h = { ...place(v.number, v.street), ...v, address: `${v.number} ${v.street}` };
      result = { h, e: estimate(h) };
      ctx.store.dispatch('estimate:run', { log: `Estimated ${h.address}: ${usd(result.e.value)}` });
      draw();
      ctx.toast(`Estimate ready for ${h.address}`);
    }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
