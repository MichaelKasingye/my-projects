// Policy admin (custom): policy terms, the vehicle schedule with per-vehicle premium, endorsement history,
// and an add-vehicle endorsement that re-rates live and bills the pro-rata difference.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { VEHICLE_TYPES, RADIUS, vehiclePremium, policyPremium, quoteEndorsement, policyOf, accountOf } from '../store.js';

const VIN = /^[A-HJ-NPR-Z0-9]{17}$/;
const money = (v) => fmt.money(v, 'USD', 0);
const TONE = { 'In force': 'ok', Lapsed: 'danger' };

export function render(el, ctx) {
  const { store } = ctx;
  let id = ctx.params?.[0] || 'CA-20417';
  const form = { year: '', make: '', type: '', radius: '', zip: '', vin: '' };
  let errors = {};
  let adding = false;

  function candidate() {
    const year = Number(form.year);
    if (!form.type || !form.radius || !(year >= 1990 && year <= new Date().getFullYear() + 1)) return null;
    return { vin: form.vin.toUpperCase(), year, make: form.make.trim(), type: form.type, radius: form.radius, zip: form.zip };
  }

  function quotePanel(p) {
    const v = candidate();
    if (!v) return html`<p class="t-sm muted" data-quote>Choose year, type and radius to see the premium change.</p>`;
    const q = quoteEndorsement(p, v);
    return html`<dl class="bw-rerate" data-quote>
      <div><dt>Annual premium now</dt><dd class="num">${money(q.before)}</dd></div>
      <div><dt>With this vehicle</dt><dd class="num">${money(q.after)}</dd></div>
      <div><dt>Annual change</dt><dd class="num">+${money(q.annualChange)}</dd></div>
      <div class="bw-charge"><dt>Billed now, ${q.days} of ${q.term} days left</dt><dd class="num" data-charge>${money(q.charge)}</dd></div></dl>
      ${p.vehicles.length === 4 ? html`<p class="t-xs muted">This is the fifth vehicle, so the 5% fleet credit now applies to the whole schedule.</p>` : ''}`;
  }

  function err(k) { return html`<span class="field-error" id="bw-${k}-err">${errors[k] || ''}</span>`; }

  function draw() {
    const s = store.state;
    const p = policyOf(s, id) || s.policies[0];
    id = p.id;
    const a = accountOf(s, p.account);
    const underwriter = ctx.persona === 'Underwriter' || !ctx.persona;
    const prem = policyPremium(p);
    setHTML(el, html`<div class="bw-pol">
      <div class="bw-pick">
        <label class="label" for="bw-policy">Policy</label>
        <select class="select" id="bw-policy" data-policy>${s.policies.map((x) => html`<option value="${x.id}" ${x.id === id ? html`selected` : ''}>${x.id} · ${accountOf(s, x.account).name} · ${x.line}</option>`)}</select>
      </div>

      <section class="panel" aria-labelledby="bw-terms-h">
        <div class="panel-head"><h2 class="h4" id="bw-terms-h">${p.line} <span class="num">${p.id}</span></h2><span class="chip" data-tone="${TONE[p.status]}">${p.status}</span></div>
        <div class="panel-body"><dl class="bw-terms">
          <div><dt>Insured</dt><dd><a href="#/accounts/${a.id}">${a.name}</a></dd></div>
          <div><dt>Term</dt><dd>${fmt.date(p.effective)} – ${fmt.date(p.expires)}</dd></div>
          <div><dt>Annual premium</dt><dd class="num" data-premium>${money(prem)}</dd></div>
          <div><dt>Billing plan</dt><dd>${p.billing}</dd></div>
          ${p.lapsedOn ? html`<div><dt>Lapsed</dt><dd>${fmt.date(p.lapsedOn)}, non-payment</dd></div>` : ''}
        </dl></div>
      </section>

      ${p.vehicles ? html`<section class="panel" aria-labelledby="bw-sched-h">
        <div class="panel-head"><h2 class="h4" id="bw-sched-h">Vehicle schedule <span class="muted t-sm">(${p.vehicles.length})</span></h2>
          ${p.status === 'In force' && underwriter && !adding ? html`<button type="button" class="btn btn-primary btn-sm" data-add>${icon('plus', 'icon-sm')} Add vehicle</button>` : ''}</div>
        <div class="table-wrap"><table class="table cards" data-schedule><caption class="sr-only">Scheduled vehicles</caption>
          <thead><tr><th scope="col">Vehicle</th><th scope="col">VIN</th><th scope="col">Type</th><th scope="col">Radius</th><th scope="col">Garaged</th><th scope="col" class="r">Annual</th></tr></thead>
          <tbody>${p.vehicles.map((x) => html`<tr><td data-label="Vehicle"><strong>${x.year} ${x.make}</strong></td><td data-label="VIN" class="num t-xs">${x.vin}</td><td data-label="Type">${x.type}</td>
            <td data-label="Radius">${x.radius}</td><td data-label="Garaged" class="num">${x.zip}</td><td data-label="Annual" class="r num">${money(vehiclePremium(x))}</td></tr>`)}</tbody>
          ${p.vehicles.length >= 5 ? html`<tfoot><tr><td colspan="5">Fleet credit, 5% from five vehicles</td><td class="r num">−${money(p.vehicles.reduce((t, x) => t + vehiclePremium(x), 0) - prem)}</td></tr></tfoot>` : ''}
        </table></div>
        ${p.status !== 'In force' ? html`<p class="disclaimer" style="margin:var(--cell-x)">This policy lapsed, so it cannot be endorsed. Reinstate it from Billing once the past-due installment is paid.</p>` : ''}
        ${!underwriter && p.status === 'In force' ? html`<p class="t-sm muted" style="margin:var(--cell-x)">Endorsements are issued by underwriters. Switch persona to Underwriter to add a vehicle.</p>` : ''}
      </section>` : html`<p class="t-sm muted">${p.line} is rated as a flat premium in this demo; endorsements are available on Commercial auto policies.</p>`}

      ${adding ? html`<form class="panel bw-endorse" data-endorse novalidate aria-labelledby="bw-end-h">
        <div class="panel-head"><h2 class="h4" id="bw-end-h">Endorsement: add a vehicle</h2><span class="t-xs muted">Effective today</span></div>
        <div class="panel-body bw-endorse-grid">
          <div class="bw-fields">
            <div class="field"><label class="label" for="bw-year">Model year</label><input class="input" id="bw-year" data-f="year" inputmode="numeric" maxlength="4" value="${form.year}" aria-describedby="bw-year-err">${err('year')}</div>
            <div class="field"><label class="label" for="bw-make">Make and model</label><input class="input" id="bw-make" data-f="make" maxlength="40" value="${form.make}" aria-describedby="bw-make-err">${err('make')}</div>
            <div class="field"><label class="label" for="bw-type">Vehicle type</label><select class="select" id="bw-type" data-f="type" aria-describedby="bw-type-err"><option value="">Choose</option>${Object.keys(VEHICLE_TYPES).map((t) => html`<option ${form.type === t ? html`selected` : ''}>${t}</option>`)}</select>${err('type')}</div>
            <div class="field"><label class="label" for="bw-radius">Operating radius</label><select class="select" id="bw-radius" data-f="radius" aria-describedby="bw-radius-err"><option value="">Choose</option>${Object.keys(RADIUS).map((t) => html`<option ${form.radius === t ? html`selected` : ''}>${t}</option>`)}</select>${err('radius')}</div>
            <div class="field"><label class="label" for="bw-zip">Garaging ZIP</label><input class="input" id="bw-zip" data-f="zip" inputmode="numeric" maxlength="5" value="${form.zip}" aria-describedby="bw-zip-err">${err('zip')}</div>
            <div class="field"><label class="label" for="bw-vin">VIN</label><input class="input num" id="bw-vin" data-f="vin" maxlength="17" value="${form.vin}" aria-describedby="bw-vin-hint bw-vin-err"><span class="field-hint" id="bw-vin-hint">17 characters, no I, O or Q.</span>${err('vin')}</div>
          </div>
          <div class="bw-side" aria-live="polite"><p class="label">Premium recalculation</p>${quotePanel(p)}</div>
        </div>
        <div class="dialog-foot bw-foot"><button type="button" class="btn" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Issue endorsement</button>${simLabel()}</div>
      </form>` : ''}

      <section aria-labelledby="bw-hist-h">
        <h2 class="h4" id="bw-hist-h" style="margin-bottom:.5rem">Endorsements</h2>
        ${p.endorsements.length ? html`<ol class="bw-hist" data-history>${p.endorsements.map((e) => html`<li><span class="num">${e.id}</span><span>${e.text}</span>
          <span class="t-xs muted">${fmt.date(e.at)}${e.change ? ` · +${money(e.change)} a year, ${money(e.charge)} billed` : ' · no premium change'}</span></li>`)}</ol>` : html`<p class="t-sm muted">No endorsements this term.</p>`}
      </section>
    </div>`);
  }

  function refreshQuote() {
    const p = policyOf(store.state, id);
    const box = $('[data-quote]', el);
    if (!box) return;
    const wrap = box.closest('.bw-side');
    setHTML(wrap, html`<p class="label">Premium recalculation</p>${quotePanel(p)}`);
  }

  function validate() {
    const e = {};
    const y = Number(form.year);
    if (!(y >= 1990 && y <= new Date().getFullYear() + 1)) e.year = `Enter a year from 1990 to ${new Date().getFullYear() + 1}.`;
    if (form.make.trim().length < 2) e.make = 'Enter the make and model.';
    if (!form.type) e.type = 'Choose the vehicle type.';
    if (!form.radius) e.radius = 'Choose how far it operates.';
    if (!/^\d{5}$/.test(form.zip)) e.zip = 'Enter a 5-digit ZIP.';
    const vin = form.vin.toUpperCase();
    if (!VIN.test(vin)) e.vin = /[IOQ]/.test(vin) ? 'VINs never use I, O or Q.' : 'A VIN is 17 letters and digits.';
    else if (store.state.policies.some((p) => p.vehicles?.some((x) => x.vin === vin))) e.vin = 'This VIN is already scheduled on a policy.';
    return e;
  }

  const offs = [
    on(el, 'change', '[data-policy]', (_e, s) => { id = s.value; adding = false; history.replaceState(null, '', `#/policy/${id}`); draw(); }),
    on(el, 'click', '[data-add]', () => { adding = true; draw(); $('#bw-year', el).focus(); }),
    on(el, 'click', '[data-cancel]', () => { adding = false; errors = {}; draw(); $('[data-add]', el)?.focus(); }),
    on(el, 'input', '[data-f]', (_e, f) => { form[f.dataset.f] = f.value; refreshQuote(); }),
    on(el, 'change', 'select[data-f]', (_e, f) => { form[f.dataset.f] = f.value; refreshQuote(); }),
    on(el, 'submit', '[data-endorse]', (e) => {
      e.preventDefault();
      errors = validate();
      if (Object.keys(errors).length) { draw(); $(`#bw-${Object.keys(errors)[0]}`, el).focus(); return; }
      store.dispatch('policy:endorse', { policyId: id, vehicle: candidate() });
      const le = store.state.lastEndorsement;
      adding = false; errors = {};
      Object.keys(form).forEach((k) => { form[k] = ''; });
      draw();
      ctx.toast(`${le.id} issued; ${le.invoice} added to Billing`);
      $('[data-history] li', el)?.setAttribute('tabindex', '-1');
      $('[data-history] li', el)?.focus();
    }),
    store.subscribe((_s, ev) => { if (ev !== 'policy:endorse') draw(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
