// Budget (custom): cost codes with original, approved changes, revised budget, pending changes and forecast at
// completion, a cost-to-date bar per code, and the change events a project manager approves or voids.
import { simLabel } from '../../../assets/js/core/notices.js';
import { html, setHTML, on, fmt } from '../../../assets/js/core/utils.js';
import { budget, codeOf, usd, usdK, usdM, PROJECT } from '../store.js';

const isPM = (c) => c.persona === 'Project manager';

export function render(el, ctx) {
  const { store } = ctx;
  let flash = '';
  function draw() {
    const s = store.state;
    const b = budget(s);
    const pend = s.changes.filter((c) => c.status === 'Pending');
    const done = s.changes.filter((c) => c.status !== 'Pending');
    setHTML(el, html`<div class="tr-budget">
      <div class="kpis" data-budget-kpis>
        <div class="kpi"><span class="label">Contract</span><span class="kpi-value num">${usdM(b.contract)}</span><div class="t-xs muted">incl. ${usdK(b.contract - PROJECT.contract)} in owner change orders</div></div>
        <div class="kpi"><span class="label">Revised budget</span><span class="kpi-value num">${usdM(b.revised)}</span><div class="t-xs muted">original ${usdM(b.original)}</div></div>
        <div class="kpi" data-forecast><span class="label">Forecast at completion</span><span class="kpi-value num">${usdM(b.forecast)}</span><div class="${b.variance < 0 ? 'delta-down' : 'delta-up'}">${usd(-b.variance)} ${b.variance < 0 ? 'over' : 'under'} revised</div></div>
        <div class="kpi"><span class="label">Contingency left</span><span class="kpi-value num">${usdK(b.contingency)}</span><div class="t-xs muted">${usdK(b.contUsed)} drawn</div></div>
      </div>
      <div class="table-wrap"><table class="table tr-table" data-budget><caption class="sr-only">Budget by cost code, US dollars</caption>
        <thead><tr><th scope="col">Cost code</th><th scope="col" class="r">Original</th><th scope="col" class="r">Approved changes</th><th scope="col" class="r">Revised</th><th scope="col" class="r">Pending changes</th><th scope="col" class="r">Forecast</th><th scope="col" class="r">Variance</th><th scope="col">Spent</th></tr></thead>
        <tbody>${b.rows.map((r) => html`<tr data-code="${r.id}" data-flash="${flash === r.id}">
          <th scope="row"><span class="num">${r.id}</span> ${r.name}</th>
          <td class="r num">${usd(r.budget)}</td><td class="r num">${r.approved ? usd(r.approved) : '—'}</td><td class="r num">${usd(r.revised)}</td>
          <td class="r num" data-pending>${r.pending ? usd(r.pending) : '—'}</td><td class="r num"><strong>${usd(r.forecast)}</strong></td>
          <td class="r num tr-var" data-dir="${r.variance < 0 ? 'over' : r.variance > 0 ? 'under' : 'flat'}">${r.variance ? usd(r.variance) : '—'}</td>
          <td><span class="tr-spent" role="img" aria-label="${Math.round((r.toDate / r.forecast) * 100)}% of forecast spent"><i style="width:${Math.min(100, (r.toDate / r.forecast) * 100)}%"></i></span><span class="t-xs muted num">${Math.round((r.toDate / r.forecast) * 100)}%</span></td></tr>`)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td class="r num">${usd(b.original)}</td><td class="r num">${usd(b.approved)}</td><td class="r num">${usd(b.revised)}</td><td class="r num" data-pending-total>${usd(b.pending)}</td>
          <td class="r num" data-forecast-total><strong>${usd(b.forecast)}</strong></td><td class="r num tr-var" data-dir="${b.variance < 0 ? 'over' : 'under'}">${usd(b.variance)}</td><td><span class="t-xs muted num">${usdM(b.toDate)} spent</span></td></tr></tfoot>
      </table></div>
      <p class="t-xs muted">Forecast = revised budget + pending changes + projected over or under on work not yet bought. Variance is revised minus forecast; negative is over.</p>
      <section class="panel" aria-labelledby="tr-ce-h"><div class="panel-head"><h2 class="h4" id="tr-ce-h">Change events</h2><span class="t-xs muted">${pend.length} pending, ${usd(pend.reduce((a, c) => a + c.amount, 0))}</span></div>
        ${pend.length && isPM(ctx) ? html`<div style="padding:.5rem var(--cell-x) 0">${simLabel()}</div>` : ''}
        <ul class="tr-ce" data-changes>${[...pend, ...done].map((c) => html`<li data-ce="${c.id}">
          <div><strong class="num">${c.id}</strong> ${c.title}<br><span class="t-xs muted">${c.code} ${codeOf(c.code).name} · from ${c.source.startsWith('RFI') ? html`<a href="#/rfis/${c.source}">${c.source}</a>` : c.source} · ${fmt.dateShort(c.at)}</span></div>
          <span class="num tr-amt">${usd(c.amount)}</span>
          ${c.status === 'Pending' ? (isPM(ctx) ? html`<div class="flex flex-wrap gap-2 tr-ce-acts"><button type="button" class="btn btn-sm btn-primary" data-approve="${c.id}" data-funding="Owner change order">Owner change order</button><button type="button" class="btn btn-sm" data-approve="${c.id}" data-funding="Contingency">From contingency</button><button type="button" class="btn btn-sm btn-quiet" data-void="${c.id}">Void</button></div>` : html`<span class="chip" data-tone="warn">Pending</span>`)
          : html`<span class="chip" data-tone="${c.status === 'Approved' ? 'ok' : 'neutral'}">${c.status === 'Approved' ? c.funding : c.status}</span>`}</li>`)}</ul></section>
    </div>`);
    flash = '';
  }
  const offs = [
    on(el, 'click', '[data-approve]', async (_e, b) => {
      const c = store.state.changes.find((x) => x.id === b.dataset.approve);
      const f = b.dataset.funding;
      const left = budget(store.state).contingency;
      if (f === 'Contingency' && c.amount > left) { ctx.toast(`${c.id} is ${usd(c.amount)}; only ${usdK(left)} of contingency is left. Fund it by owner change order.`); return; }
      const msg = f === 'Contingency' ? `${usd(c.amount)} comes out of the contingency (${usdK(left)} left) and onto ${c.code} ${codeOf(c.code).name}.` : `${usd(c.amount)} is added to the contract and to ${c.code} ${codeOf(c.code).name}. The owner signs the change order.`;
      if (!(await ctx.confirmDialog(`Approve ${c.id}`, msg, 'Approve'))) return;
      flash = c.code;
      store.dispatch('ce:approve', { id: c.id, funding: f });
      ctx.toast(`${c.id} approved`);
    }),
    on(el, 'click', '[data-void]', async (_e, b) => {
      if (!(await ctx.confirmDialog(`Void ${b.dataset.void}`, 'The change event is kept for the record but no longer counts in the forecast.', 'Void'))) return;
      store.dispatch('ce:void', { id: b.dataset.void });
      ctx.toast(`${b.dataset.void} voided`);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
