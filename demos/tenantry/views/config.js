// Tenantry module configs: Portfolio (analytics), Rent roll (ledger) for this month's charges and payments, and
// Maintenance (pipeline) where assigning asks for a vendor and closing asks for the fix and its cost.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { BUILDINGS, VENDORS, STAGES, usd, bName, unitOf, unitLabel, openOrders, daysLate } from '../store.js';

const monthName = () => new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

export const portfolio = (ctx) => ({
  kpis: (s) => {
    const occ = s.units.filter((u) => u.tenant).length;
    const due = s.rent.reduce((a, r) => a + r.rent, 0); const got = s.rent.reduce((a, r) => a + r.paid, 0);
    const open = openOrders(s);
    const renew = s.units.filter((u) => u.leaseEnd && new Date(u.leaseEnd) - Date.now() < 60 * 864e5);
    return [
      { label: 'Occupancy', value: `${((occ / s.units.length) * 100).toFixed(1)}%`, note: `${occ} of ${s.units.length} units let · ${s.units.length - occ} vacant` },
      { label: 'Rent collected', value: `${Math.round((got / due) * 100)}%`, note: `${usd(got)} of ${usd(due)} for ${monthName()}`, tone: got / due < 0.95 ? 'warn' : '' },
      { label: 'Open work orders', value: String(open.length), note: `${open.filter((o) => o.priority === 'Urgent').length} urgent · ${open.filter((o) => o.stage === 'New').length} not assigned`, tone: open.some((o) => o.priority === 'Urgent') ? 'danger' : '' },
      { label: 'Leases ending in 60 days', value: String(renew.length), note: renew.map((u) => unitLabel(u)).join(', ') || 'none' },
    ];
  },
  charts: (s) => {
    const coll = BUILDINGS.map((b) => { const rs = s.rent.filter((r) => r.building === b.id); return { label: b.name, value: Math.round((rs.reduce((a, r) => a + r.paid, 0) / rs.reduce((a, r) => a + r.rent, 0)) * 100) }; });
    const wo = BUILDINGS.map((b) => ({ label: b.name, value: openOrders(s).filter((o) => o.unitId.startsWith(b.id)).length }));
    return [
      { title: 'Rent collected by building, %', note: monthName(), svg: barChart({ values: coll, max: 100, width: 460, height: 210, title: `Rent collected by building: ${coll.map((c) => `${c.label} ${c.value}%`).join('; ')}` }) },
      { title: 'Open work orders by building', note: 'not closed', svg: hBarChart({ values: wo, labelWidth: 120, width: 460, title: `Open work orders: ${wo.map((c) => `${c.label} ${c.value}`).join('; ')}` }) },
    ];
  },
  below: (s) => html`<div class="tn-below">
    <section class="panel" aria-labelledby="tn-open-h"><div class="panel-head"><h2 class="h4" id="tn-open-h">Open work orders</h2><a class="t-sm" href="#/maintenance">Maintenance</a></div>
      <ul class="tn-list" data-open-list>${openOrders(s).sort((a, b) => ['Urgent', 'High', 'Normal', 'Low'].indexOf(a.priority) - ['Urgent', 'High', 'Normal', 'Low'].indexOf(b.priority)).map((o) => html`<li><a href="#/maintenance/${o.id}">${o.id}</a><span>${unitLabel(unitOf(s, o.unitId))}: ${o.title}</span><span class="chip" data-tone="${o.priority === 'Urgent' ? 'danger' : o.priority === 'High' ? 'warn' : 'neutral'}">${o.priority}</span></li>`)}</ul></section>
    <section class="panel" aria-labelledby="tn-vac-h"><div class="panel-head"><h2 class="h4" id="tn-vac-h">Vacancies</h2><a class="t-sm" href="#/units">Units</a></div>
      <ul class="tn-list">${s.units.filter((u) => !u.tenant).map((u) => html`<li><a href="#/units/${u.id}">${unitLabel(u)}</a><span class="num">${Math.round((Date.now() - new Date(u.vacantSince)) / 864e5)} days vacant</span><span class="t-xs muted">${u.readyIn ? `ready in ${u.readyIn} d` : 'ready to let'}</span></li>`)}</ul></section></div>`,
  ctx,
});

export const rent = (ctx) => ({
  collection: 'rent',
  caption: `Rent roll, ${monthName()}`,
  label: 'charge',
  columns: [
    { key: 'unit', label: 'Unit', render: (r) => html`<strong>${r.unit}</strong><br><span class="t-xs muted">${bName(r.building)}</span>` },
    { key: 'tenant', label: 'Tenant', render: (r) => html`${r.tenant}${r.reminded ? html`<br><span class="t-xs muted">reminded ${fmt.ago(r.reminded)}</span>` : ''}` },
    { key: 'rent', label: 'Rent', align: 'r', render: (r) => html`<span class="num">${usd(r.rent)}</span>` },
    { key: 'paid', label: 'Paid', align: 'r', render: (r) => html`<span class="num">${usd(r.paid)}</span>` },
    { key: 'balance', label: 'Balance', align: 'r', render: (r, c) => { const urgent = openOrders(c.store.state, r.id).some((o) => o.priority === 'Urgent'); return html`<span class="num ${r.rent - r.paid ? 'tn-owed' : ''}">${usd(r.rent - r.paid)}</span>${r.rent - r.paid && urgent ? html`<br><span class="t-xs tn-hold">open urgent repair</span>` : ''}`; } },
    { key: 'status', label: 'Status' },
  ],
  tones: { Paid: 'ok', Partial: 'warn', Unpaid: 'danger' },
  totals: (all) => {
    const due = all.reduce((a, r) => a + r.rent, 0); const got = all.reduce((a, r) => a + r.paid, 0);
    return [
      { label: 'Charged', value: usd(due), note: `${all.length} occupied units` },
      { label: 'Collected', value: usd(got), note: `${Math.round((got / due) * 100)}%` },
      { label: 'Outstanding', value: usd(due - got), note: `${all.filter((r) => r.paid < r.rent).length} units${daysLate() ? ` · ${daysLate()} days past the grace period` : ''}` },
    ];
  },
  actions: [
    { label: 'Record payment', primary: true, when: (r) => r.paid < r.rent, confirm: { title: 'Record payment', message: (r) => `Record ${usd(r.rent - r.paid)} received from ${r.tenant} for ${bName(r.building)} ${r.unit}.` }, run: (r, c) => c.store.dispatch('rent:pay', { id: r.id }), toast: (r) => `Payment recorded for ${r.unit}` },
    { label: 'Remind', when: (r) => r.paid < r.rent && !r.reminded, run: (r, c) => c.store.dispatch('rent:remind', { ids: [r.id] }), toast: (r) => `Reminder sent to ${r.tenant}` },
  ],
  bulk: {
    label: 'Remind everyone with a balance',
    when: (all) => all.some((r) => r.paid < r.rent && !r.reminded),
    confirm: (all) => `Send a rent reminder to ${all.filter((r) => r.paid < r.rent && !r.reminded).length} tenants. Tenants with an open urgent repair get a note that the repair is in hand.`,
    run: (all, c) => { const ids = all.filter((r) => r.paid < r.rent && !r.reminded).map((r) => r.id); c.store.dispatch('rent:remind', { ids }); c.toast(`${ids.length} reminders sent`); },
  },
});

function stageDialog(o, to, ctx) {
  const fid = 'tn-wo';
  const assign = to === 'Assigned' || (to === 'In progress' && !o.vendor);
  const f = assign
    ? [{ key: 'vendor', label: 'Vendor', type: 'select', required: true, options: [{ value: '', label: 'Choose a vendor' }, ...VENDORS.map((v) => ({ value: v.name, label: `${v.name}, ${v.trade.toLowerCase()}${v.trade === o.trade ? ' (matches)' : ''}` }))] }]
    : [{ key: 'resolution', label: 'What was done', type: 'textarea', required: true, maxLength: 200 }, { key: 'cost', label: 'Vendor invoice, USD', type: 'number', required: true, min: 0, max: 20000 }];
  ctx.openDialog({
    title: assign ? `Assign ${o.id}` : `Close ${o.id}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${unitLabel(unitOf(ctx.store.state, o.unitId))}: ${o.title} (${o.priority.toLowerCase()}, ${o.trade.toLowerCase()})</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, assign ? { vendor: VENDORS.find((v) => v.trade === o.trade)?.name || '' } : {})}</div>
      ${assign ? '' : html`<p class="sim-label" style="margin-top:1rem">Simulated — no real transaction</p>`}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">${assign ? 'Assign' : 'Close request'}</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('select, textarea')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        if (!showErrors(form, validate(f, v), fid)) return;
        ctx.store.dispatch('wo:move', { id: o.id, to, vendor: v.vendor, resolution: v.resolution?.trim(), cost: v.cost });
        dlg.close();
        ctx.toast(assign ? `${o.id} assigned to ${v.vendor}` : `${o.id} closed`);
      });
    },
  });
}

export const maintenance = (ctx) => ({
  collection: 'orders',
  stages: STAGES,
  ariaLabel: 'Maintenance requests by stage',
  label: 'work order',
  titleOf: (o) => `${o.id} · ${o.title}`,
  meta: (o, c) => html`${unitLabel(unitOf(c.store.state, o.unitId))}<br><span class="tn-pri" data-p="${o.priority}">${o.priority}</span> · ${o.vendor || 'no vendor yet'}${o.stage === 'Closed' ? html` · ${usd(o.cost)}` : html` · ${fmt.ago(o.reported)}`}`,
  laneTotal: (cards) => (cards.some((o) => o.priority === 'Urgent' && o.stage !== 'Closed') ? 'urgent inside' : ''),
  // a closed request keeps its resolution and cost; a recurrence is a new request (Batch 3 review)
  guard: (o) => (o.stage === 'Closed' ? `${o.id} is closed. Log a new request if the problem comes back.` : null),
  onMove: (o, from, to, c) => {
    if ((to === 'Assigned' || to === 'In progress') && !o.vendor) { stageDialog(o, to, c); return false; }
    if (to === 'Closed') { stageDialog(o, to, c); return false; }
    c.store.dispatch('wo:move', { id: o.id, to });
    return undefined;
  },
  detail: (o, c) => html`<dl class="kv"><dt>Unit</dt><dd>${unitLabel(unitOf(c.store.state, o.unitId))}, ${unitOf(c.store.state, o.unitId).tenant || 'vacant'}</dd>
    <dt>Priority</dt><dd>${o.priority}</dd><dt>Trade</dt><dd>${o.trade}</dd><dt>Vendor</dt><dd>${o.vendor || 'Not assigned'}</dd>
    <dt>Reported</dt><dd>${fmt.dateTime(o.reported)}</dd>${o.closedAt ? html`<dt>Closed</dt><dd>${fmt.dateTime(o.closedAt)}: ${o.resolution} (${usd(o.cost)})</dd>` : ''}
    <dt>Note</dt><dd>${o.note || '—'}</dd></dl>`,
  ctx,
});
