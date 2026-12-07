// ledger: invoices, payments or payroll with totals, row actions and an optional bulk run. All simulated.
import { html, setHTML, $, on, icon, fmt } from '../core/utils.js';
import { formatValue, statusChip } from './records-workspace.js';

export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const idField = o.idField || 'id';
  let filter = '';
  const rows = () => (store.state[o.collection] || []).filter((r) => !o.filterFn || o.filterFn(r, ctx));
  const money = (v) => fmt.money(v, o.currency || 'USD', o.decimals ?? 0, o.locale);

  function draw() {
    const all = rows();
    const list = all.filter((r) => !filter || r[o.statusKey || 'status'] === filter);
    const statuses = Array.from(new Set(all.map((r) => r[o.statusKey || 'status'])));
    const totals = o.totals ? o.totals(all, ctx) : [];
    const bulkOn = o.bulk && o.bulk.when(all, ctx);
    setHTML(el, html`
      ${totals.length ? html`<div class="kpis" style="margin-bottom:var(--gap)">${totals.map((t) => html`<div class="kpi"><span class="label">${t.label}</span><span class="kpi-value">${t.value}</span>${t.note ? html`<div class="t-xs muted">${t.note}</div>` : ''}</div>`)}</div>` : ''}
      <div class="flex flex-wrap items-center gap-3" style="margin-bottom:var(--gap)">
        <div class="seg" role="group" aria-label="Filter by status">
          <button type="button" data-f="" aria-pressed="${!filter}">All</button>
          ${statuses.map((s) => html`<button type="button" data-f="${s}" aria-pressed="${filter === s}">${s}</button>`)}
        </div>
        <span class="sim-label">${icon('info', 'icon-sm')} Simulated — no real transaction</span>
        ${o.bulk ? html`<button type="button" class="btn btn-primary" data-bulk style="margin-left:auto" ${bulkOn ? '' : html`disabled`}>${o.bulk.label}</button>` : ''}
      </div>
      <div class="table-wrap"><table class="table cards"><caption class="sr-only">${o.caption || 'Ledger'}</caption>
        <thead><tr>${o.columns.map((c) => html`<th scope="col" class="${c.align === 'r' ? 'r' : ''}">${c.label}</th>`)}<th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody>${list.length ? list.map((r) => {
          const acts = (o.actions || []).filter((a) => !a.when || a.when(r, ctx));
          return html`<tr data-row="${r[idField]}">${o.columns.map((c) => html`<td data-label="${c.label}" class="${c.align === 'r' ? 'r' : ''}">
            ${c.render ? c.render(r, ctx) : c.key === (o.statusKey || 'status') ? statusChip(r[c.key], o.tones) : (c.format === 'money' ? money(r[c.key]) : formatValue(r[c.key], c.format, r, o))}</td>`)}
            <td class="r" data-label="Actions">${acts.map((a, i) => html`<button type="button" class="btn btn-sm ${a.primary ? 'btn-primary' : ''}" data-act="${i}" data-id="${r[idField]}">${a.label}</button>`)}</td></tr>`;
        }) : html`<tr><td colspan="${o.columns.length + 1}"><div class="empty"><strong>Nothing here</strong>No entries with this status.</div></td></tr>`}</tbody>
      </table></div>`);
  }

  const offs = [
    on(el, 'click', '[data-f]', (e, b) => { filter = b.dataset.f; draw(); }),
    on(el, 'click', '[data-act]', async (e, b) => {
      const r = rows().find((x) => String(x[idField]) === b.dataset.id);
      const acts = (o.actions || []).filter((a) => !a.when || a.when(r, ctx));
      const a = acts[Number(b.dataset.act)];
      if (a.confirm && !(await ctx.confirmDialog(a.confirm.title, a.confirm.message(r), a.label))) return;
      if (a.run) a.run(r, ctx);
      else store.dispatch('record:update', { collection: o.collection, id: r[idField], idField, patch: typeof a.patch === 'function' ? a.patch(r) : a.patch, label: o.label || 'entry', event: a.event, log: a.log ? a.log(r) : undefined });
      ctx.toast(a.toast ? a.toast(r) : `${a.label}: ${r[idField]}`);
    }),
    on(el, 'click', '[data-bulk]', async () => {
      const all = rows();
      if (o.bulk.confirm && !(await ctx.confirmDialog(o.bulk.label, o.bulk.confirm(all, ctx), o.bulk.label))) return;
      o.bulk.run(all, ctx);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
