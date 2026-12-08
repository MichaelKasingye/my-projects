// Units (custom): each building as a stack of floors, every unit a tile with its badge from rent and repairs. The side
// panel shows the tenant, lease, this month's rent and open requests, and logs a new request.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { BUILDINGS, VENDORS, badge, BADGE_TEXT, unitOf, unitLabel, openOrders, balanceOf, usd, daysLate } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  let sel = ctx.params?.[0] || store.state.units.find((u) => badge(store.state, u) === 'red')?.id || null;

  function draw() {
    const s = store.state;
    const u = sel && unitOf(s, sel);
    const count = (k) => s.units.filter((x) => badge(s, x) === k).length;
    setHTML(el, html`<div class="tn-units">
      <ul class="tn-key" aria-label="Badge counts">${['red', 'amber', 'green', 'vacant'].map((k) => html`<li><i data-b="${k}"></i>${BADGE_TEXT[k]} <strong class="num">${count(k)}</strong></li>`)}</ul>
      <div class="tn-grid">
        <div class="tn-stacks">${BUILDINGS.map((b) => html`<section class="panel tn-stack" aria-labelledby="tn-b-${b.id}"><div class="panel-head"><h2 class="h4" id="tn-b-${b.id}">${b.name}</h2><span class="t-xs muted">${b.floors * b.units.length} units</span></div>
          <div class="panel-body"><table class="tn-floors"><caption class="sr-only">${b.name} units by floor, top floor first</caption><tbody>
          ${Array.from({ length: b.floors }, (_, i) => b.floors - i).map((f) => html`<tr><th scope="row" class="t-xs muted">Floor ${f}</th>${b.units.map((x) => {
            const unit = unitOf(s, `${b.id}-${f}${x}`); const k = badge(s, unit);
            return html`<td><button type="button" class="tn-unit" data-unit="${unit.id}" data-b="${k}" aria-pressed="${unit.id === sel}" aria-label="${unitLabel(unit)}: ${unit.tenant || 'vacant'}, ${BADGE_TEXT[k]}">
              <strong>${unit.unit}</strong><span class="t-xs">${unit.tenant ? unit.tenant.split(' ').at(-1) : 'Vacant'}</span></button></td>`;
          })}</tr>`)}</tbody></table></div></section>`)}</div>
        <aside class="panel tn-side" data-unit-panel aria-labelledby="tn-u-h">
          ${u ? html`<div class="panel-head"><h2 class="h4" id="tn-u-h">${unitLabel(u)}</h2><span class="tn-badge" data-b="${badge(s, u)}" data-badge>${BADGE_TEXT[badge(s, u)]}</span></div>
            <div class="panel-body">
              ${u.tenant ? html`<dl class="kv"><dt>Tenant</dt><dd>${u.tenant}</dd><dt>Lease ends</dt><dd>${fmt.date(u.leaseEnd)}</dd><dt>Rent</dt><dd>${usd(u.rent)} a month · ${u.beds} bed</dd>
                <dt>Balance</dt><dd data-balance>${balanceOf(s, u.id) ? html`<strong class="tn-owed">${usd(balanceOf(s, u.id))}</strong>${daysLate() ? `, ${daysLate()} days late` : ''}` : 'Paid this month'}</dd></dl>`
                : html`<p class="t-sm">Vacant since ${fmt.dateShort(u.vacantSince)}. ${u.readyIn ? `Turn work done in ${u.readyIn} days.` : 'Ready to let.'}</p><p class="t-sm muted">Advertised at ${usd(u.rent)} a month.</p>`}
              <h3 class="h5" style="margin-top:1rem">Open requests</h3>
              ${openOrders(s, u.id).length ? html`<ul class="tn-wo">${openOrders(s, u.id).map((o) => html`<li><a href="#/maintenance/${o.id}">${o.id}</a> ${o.title}<br><span class="t-xs muted">${o.priority} · ${o.stage}${o.vendor ? ` · ${o.vendor}` : ''}</span></li>`)}</ul>` : html`<p class="t-sm muted" data-no-orders>None.</p>`}
              ${openOrders(s, u.id).find((o) => o.note && /rent/i.test(o.note)) ? html`<p class="t-sm tn-note">${openOrders(s, u.id).find((o) => /rent/i.test(o.note)).note}</p>` : ''}
              <button type="button" class="btn" data-new style="margin-top:1rem">Log a request</button>
            </div>`
            : html`<div class="panel-body t-sm muted" id="tn-u-h">Choose a unit to see its tenant, rent and requests.</div>`}
        </aside>
      </div></div>`);
  }

  function newRequest() {
    const fid = 'tn-new';
    const f = [
      { key: 'title', label: 'What needs fixing', required: true, maxLength: 80 },
      { key: 'priority', label: 'Priority', type: 'select', required: true, options: ['Normal', 'Urgent', 'High', 'Low'], hint: 'Urgent: water, heat, power, security. Respond the same day.' },
      { key: 'trade', label: 'Trade', type: 'select', required: true, options: VENDORS.map((v) => v.trade) },
      { key: 'note', label: 'Note', type: 'textarea', maxLength: 240 },
    ];
    ctx.openDialog({
      title: `Log a request for ${unitLabel(unitOf(store.state, sel))}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div><div style="display:grid;gap:.9rem">${renderFields(fid, f, { priority: 'Normal' })}</div></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Log request</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        form.querySelector('input')?.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const v = readForm(form, f);
          if (!showErrors(form, validate(f, v), fid)) return;
          store.dispatch('wo:create', { unitId: sel, title: v.title.trim(), priority: v.priority, trade: v.trade, note: v.note.trim() });
          dlg.close();
          ctx.toast('Request logged');
        });
      },
    });
  }

  const offs = [
    on(el, 'click', '[data-unit]', (_e, b) => { sel = b.dataset.unit; draw(); $(`[data-unit="${sel}"]`, el)?.focus(); }),
    on(el, 'click', '[data-new]', newRequest),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
