// Estimate (custom): one line per damaged panel with a repair/replace switch, parts, labour and paint, the deductible,
// a total-loss check against the vehicle's value, and approve or send-for-inspection.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { RATES, DEDUCTIBLE, TOTAL_LOSS, claimOf, detections, actionFor, estimate } from '../store.js';
import { carSvg, legend } from './car.js';

const money = (v) => fmt.money(v, 'USD', 0);
const OPEN = ['Assessed', 'Estimate draft'];

export function render(el, ctx) {
  const { store } = ctx;
  let id = ctx.params?.[0] || 'MC-2087';

  function draw() {
    const s = store.state;
    const c = claimOf(s, id);
    const ready = c.status !== 'New' && c.status !== 'Photos missing';
    const editable = OPEN.includes(c.status);
    const e = ready ? estimate(c) : null;
    const actions = ready ? Object.fromEntries(detections(id).map((d) => [d.panel, actionFor(c, d)])) : {};
    const total = e && e.ratio > TOTAL_LOSS;
    setHTML(el, html`<div class="pw-est">
      <div class="pw-top">
        <div class="field pw-pick"><label class="label" for="pw-eclaim">Claim</label>
          <select class="select" id="pw-eclaim" data-claim>${s.claims.filter((x) => detections(x.id).length).map((x) => html`<option value="${x.id}" ${x.id === id ? html`selected` : ''}>${x.id} · ${x.vehicle.year} ${x.vehicle.make} ${x.vehicle.model} · ${x.status}</option>`)}</select></div>
        ${ready ? html`<span class="chip" data-tone="${c.status === 'Approved' ? 'ok' : editable ? 'info' : 'warn'}" data-status>${c.status}</span>` : ''}
      </div>
      ${!ready ? html`<div class="empty"><strong>Not assessed yet</strong><p>Run the photo assessment first.</p><a class="btn btn-sm" href="#/assess/${c.id}">Open Assessment</a></div>` : html`
      <div class="pw-est-grid">
        <section aria-labelledby="pw-lines-h">
          <h2 class="sr-only" id="pw-lines-h">Estimate lines</h2>
          <div class="table-wrap"><table class="table cards pw-lines" data-lines><caption class="sr-only">Estimate for ${c.id}</caption>
            <thead><tr><th scope="col">Panel</th><th scope="col">Action</th><th scope="col" class="r">Parts</th><th scope="col" class="r">Labour</th><th scope="col" class="r">Paint</th><th scope="col" class="r">Line</th></tr></thead>
            <tbody>${e.lines.map((l) => {
              const d = detections(id).find((x) => x.panel === l.panel);
              const changed = l.action !== d.suggest;
              return html`<tr data-line="${l.panel}">
                <td data-label="Panel"><div><strong>${l.label}</strong><br><span class="t-xs muted">${l.damage}</span></div></td>
                <td data-label="Action"><div>${editable && d.panel !== 'l-mirror' && d.panel !== 'r-mirror'
                  ? html`<div class="seg" role="radiogroup" aria-label="${l.label}: repair or replace">${['Repair', 'Replace'].map((a) => html`<button type="button" role="radio" aria-checked="${l.action === a}" data-act="${a}" data-panel="${l.panel}">${a}</button>`)}</div>`
                  : html`<span>${l.action}</span>`}
                  <div class="t-xs ${changed ? '' : 'muted'}">${changed ? `Changed from suggested ${d.suggest}` : 'As suggested'}</div></div></td>
                <td data-label="Parts" class="r num">${l.parts ? money(l.parts) : '—'}</td>
                <td data-label="Labour" class="r num"><div>${money(l.labour)}<div class="t-xs muted">${l.labourH} h</div></div></td>
                <td data-label="Paint" class="r num">${money(l.paint)}</td>
                <td data-label="Line" class="r num"><strong>${money(l.total)}</strong></td></tr>`;
            })}</tbody>
          </table></div>
          <p class="t-xs muted" style="margin-top:.5rem">Labour ${money(RATES.labour)}/h. Paint ${money(RATES.paint)}/h plus ${money(RATES.materials)}/h materials. Repair labour scales with severity.</p>
        </section>
        <aside class="pw-sum" aria-labelledby="pw-sum-h">
          <figure class="pw-map pw-map-sm">${carSvg({ found: detections(id), actions, label: `Estimate actions on ${c.id}` })}${legend(true)}</figure>
          <h2 class="h4" id="pw-sum-h">${c.vehicle.year} ${c.vehicle.make} ${c.vehicle.model}</h2>
          <dl class="pw-totals" data-totals>
            <div><dt>Parts</dt><dd class="num">${money(e.parts)}</dd></div>
            <div><dt>Labour</dt><dd class="num">${money(e.labour)}</dd></div>
            <div><dt>Paint and materials</dt><dd class="num">${money(e.paint)}</dd></div>
            <div class="pw-gross"><dt>Repair cost</dt><dd class="num" data-gross>${money(e.gross)}</dd></div>
            <div><dt>Deductible</dt><dd class="num">−${money(DEDUCTIBLE)}</dd></div>
            <div class="pw-pay"><dt>Payable to repairer</dt><dd class="num" data-payable>${money(e.payable)}</dd></div>
          </dl>
          <div class="pw-ratio" data-ratio data-over="${total}"><span>${Math.round(e.ratio * 100)}% of the vehicle's ${money(c.vehicle.value)} value</span>
            <div class="meter" role="img" aria-label="${Math.round(e.ratio * 100)}% of vehicle value; total-loss review above ${TOTAL_LOSS * 100}%"><span style="width:${Math.min(100, (e.ratio / TOTAL_LOSS) * 100)}%"></span></div></div>
          ${editable ? html`${total ? html`<p class="disclaimer">Above ${TOTAL_LOSS * 100}% of value: this car needs a total-loss review, not a repair approval.</p>
              <button type="button" class="btn btn-primary" data-inspect="total">Send to total-loss review</button>`
            : html`<button type="button" class="btn btn-primary btn-lg" data-approve>${icon('check', 'icon-sm')} Approve estimate</button>
              <button type="button" class="btn" data-inspect="physical">Send for physical inspection</button>`}
            ${simLabel()}`
          : html`<p class="t-sm" data-outcome>${c.status === 'Approved' ? `Approved ${fmt.ago(c.approvedAt)}, ${c.minutes} minutes from report.` : `${c.status}.`} <a href="#/performance">Performance</a></p>`}
        </aside>
      </div>`}
    </div>`);
    tidyRadios(el);
  }

  const offs = [
    on(el, 'change', '[data-claim]', (_e, s) => { id = s.value; history.replaceState(null, '', `#/estimate/${id}`); draw(); }),
    on(el, 'click', '[data-act]', (_e, b) => {
      store.dispatch('estimate:action', { id, panel: b.dataset.panel, action: b.dataset.act });
      $(`[data-panel="${b.dataset.panel}"][data-act="${b.dataset.act}"]`, el)?.focus();
    }),
    radioKeys(el),
    on(el, 'click', '[data-approve]', () => {
      store.dispatch('estimate:approve', { id });
      ctx.toast(`${id} approved (simulated)`);
      $('[data-outcome]', el)?.setAttribute('tabindex', '-1');
      $('[data-outcome]', el)?.focus();
    }),
    on(el, 'click', '[data-inspect]', (_e, b) => {
      store.dispatch('estimate:inspect', { id, reason: b.dataset.inspect });
      ctx.toast(b.dataset.inspect === 'total' ? `${id} sent to total-loss review` : `${id} booked for physical inspection`);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => typeof f === 'function' && f());
}
