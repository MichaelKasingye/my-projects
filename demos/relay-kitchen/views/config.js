// Relay Kitchen module configs: Orders (pipeline) from every channel in one queue, where accepting an order with a
// snoozed item asks whether to accept without it or reject; Channels (records-workspace) with reconnect, pause and
// markup; Report (analytics) of gross, fees and net by channel.
import { html, fmt, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { hBarChart } from '../../../assets/js/core/chart.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { STAGES, CHANNELS, channelOf, itemOf, priceOn, orderTotal, feeOf, money } from '../store.js';

const recent = (o) => o.stage !== 'Picked up' || Date.now() - new Date(o.placedAt).getTime() < 60 * 60e3;
const itemsText = (s, o) => o.items.map((l) => `${l.qty} × ${itemOf(s, l.item).name}`).join(', ');
const clock = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function snoozedDialog(o, snoozed, ctx) {
  const s = ctx.store.state;
  const names = snoozed.map((l) => itemOf(s, l.item).name).join(', ');
  const rest = o.items.filter((l) => !snoozed.includes(l));
  ctx.openDialog({
    title: `${o.id} includes a snoozed item`,
    body: html`<p>${names} ${snoozed.length === 1 ? 'is' : 'are'} snoozed. ${rest.length ? `Accept the rest (${rest.map((l) => `${l.qty} × ${itemOf(s, l.item).name}`).join(', ')}) and refund the missing item on ${channelOf(s, o.channel).name}, or reject the order.` : 'Nothing else is on the order, so it has to be rejected.'}</p>${simLabel()}`,
    actions: html`<button class="btn" type="button" data-close>Back</button><button class="btn" type="button" data-reject>Reject order</button>${rest.length ? html`<button class="btn btn-primary" type="button" data-accept-without>Accept without ${names}</button>` : ''}`,
    onMount: (dlg) => {
      dlg.querySelector('[data-reject]').addEventListener('click', () => { ctx.store.dispatch('order:reject', { id: o.id, reason: `${names} sold out` }); dlg.close(); ctx.toast(`${o.id} rejected; ${channelOf(s, o.channel).name} refunds the customer (simulated)`); });
      dlg.querySelector('[data-accept-without]')?.addEventListener('click', () => { ctx.store.dispatch('order:accept-without', { id: o.id, items: snoozed.map((l) => l.item) }); dlg.close(); ctx.toast(`${o.id} accepted without ${names}. Refund sent on ${channelOf(s, o.channel).name} (simulated).`); });
      (dlg.querySelector('[data-accept-without]') || dlg.querySelector('[data-reject]')).focus();
    },
  });
}

export const orders = (ctx) => ({
  collection: 'orders',
  stages: STAGES,
  filterFn: (o) => o.stage !== 'Rejected' && recent(o),
  ariaLabel: 'Orders by stage',
  label: 'order',
  titleOf: (o) => o.id,
  meta: (o, c) => { const s = c.store.state; return html`<span class="rk-ch" data-ch="${o.channel}">${channelOf(s, o.channel).name}</span> · ${money(orderTotal(s, o))}<br>${itemsText(s, o)}${o.removed?.length ? html`<br><span class="rk-removed">Without ${o.removed.map((l) => itemOf(s, l.item).name).join(', ')}</span>` : ''}<br>Due ${clock(o.dueAt)}`; },
  header: (_list, c) => { const s = c.store.state; const n = s.orders.filter((o) => o.stage === 'New').length; const rej = s.orders.filter((o) => o.stage === 'Rejected').length; return html`<p class="t-sm" style="margin-bottom:.4rem" data-queue-summary><strong>${n} new</strong> from ${new Set(s.orders.filter((o) => o.stage === 'New').map((o) => o.channel)).size} channels. Accept within 5 minutes or the channel cancels.${rej ? ` ${rej} rejected today.` : ''}</p>`; },
  guard: (o, to) => {
    if (o.stage === 'Picked up') return `${o.id} has been picked up.`;
    if (STAGES.indexOf(to) !== STAGES.indexOf(o.stage) + 1) return 'Orders move forward one stage at a time.';
    return null;
  },
  onMove: (o, from, to, c) => {
    const s = c.store.state;
    if (to === 'Accepted') {
      const snoozed = o.items.filter((l) => itemOf(s, l.item).snoozed);
      if (snoozed.length) { snoozedDialog(o, snoozed, c); return false; }
    }
    c.store.dispatch('order:move', { id: o.id, to });
    return undefined;
  },
  detail: (o, c) => {
    const s = c.store.state; const ch = channelOf(s, o.channel); const total = orderTotal(s, o); const fee = feeOf(s, o);
    return html`<ul class="rk-lines">${o.items.map((l) => html`<li><span>${l.qty} × ${itemOf(s, l.item).name}</span><span class="num">${money(l.qty * priceOn(s, l.item, o.channel))}</span></li>`)}</ul>
      <dl class="kv" style="margin-top:.75rem"><dt>Channel</dt><dd>${ch.name}</dd><dt>Total</dt><dd>${money(total)}</dd><dt>Channel fee</dt><dd>${money(fee)} (${ch.commission}%)</dd><dt>Net to the kitchen</dt><dd><strong>${money(total - fee)}</strong></dd><dt>Placed</dt><dd>${clock(o.placedAt)}</dd><dt>Due</dt><dd>${clock(o.dueAt)}</dd></dl>`;
  },
});

function markupDialog(ch, ctx) {
  const fid = 'rk-markup';
  const fields = [{ key: 'markup', label: 'Markup on this channel, %', type: 'number', required: true, min: 0, max: 30, step: '1', hint: `Covers part of the ${ch.commission}% commission. 0 to 30.` }];
  ctx.openDialog({
    title: `${ch.name} prices`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${renderFields(fid, fields, { markup: ch.markup })}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save and push prices</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); $(`#${fid}-markup`, form).select();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (!errs.markup && !Number.isInteger(v.markup)) errs.markup = 'Use a whole number.';
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('channel:markup', { id: ch.id, markup: v.markup });
        dlg.close(); ctx.toast(`${ch.name} prices now +${v.markup}%`);
      });
    },
  });
}

const STATUS_TONE = { Connected: 'ok', 'Needs reconnect': 'danger' };
export const channels = (ctx) => ({
  collection: 'channels',
  label: 'channel',
  labelPlural: 'channels',
  titleField: 'name',
  search: ['name', 'kind'],
  searchPlaceholder: 'Channel',
  status: { key: 'status', tones: STATUS_TONE },
  summary: (rows) => { const bad = rows.filter((r) => r.status !== 'Connected'); return html`<p class="t-sm">${bad.length ? html`<strong>${bad.map((r) => r.name).join(', ')} needs reconnecting.</strong> Menu changes are not reaching it.` : 'All channels connected.'} Connections are simulated.</p>`; },
  columns: [
    { key: 'name', label: 'Channel', render: (r) => html`<strong>${r.name}</strong><br><span class="t-xs muted">${r.kind}</span>` },
    { key: 'status', label: 'Connection', render: (r) => html`<span class="chip" data-tone="${STATUS_TONE[r.status]}">${r.status}</span>${r.paused ? html` <span class="chip" data-tone="warn">Paused</span>` : ''}` },
    { key: 'commission', label: 'Fee', align: 'r', render: (r) => `${r.commission}%` },
    { key: 'markup', label: 'Markup', align: 'r', render: (r) => html`<span data-markup>${r.markup}%</span>` },
    { key: 'orders', label: 'Orders today', align: 'r', render: (r, c) => String(c.store.state.orders.filter((o) => o.channel === r.id && o.stage !== 'Rejected').length), sortValue: (r) => ctx.store.state.orders.filter((o) => o.channel === r.id).length },
    { key: 'lastSync', label: 'Last sync', render: (r) => fmt.ago(r.lastSync) },
  ],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    onOpen: (_r, _dl, c) => c.store.dispatch('channel:open'),
    fields: [
      { label: 'Type', render: (r) => r.kind },
      { label: 'Connection', render: (r) => r.status },
      { label: 'Taking orders', render: (r) => (r.paused ? 'No, paused' : 'Yes') },
      { label: 'Fee', render: (r) => `${r.commission}% of each order` },
      { label: 'Markup', render: (r) => `${r.markup}% on menu prices` },
      { label: 'Last sync', render: (r) => fmt.ago(r.lastSync) },
      { label: 'Out of sync', render: (r, c) => { const m = c.store.state.menu.filter((x) => x.sync[r.id] === 'failed'); return m.length ? m.map((x) => `${x.name} (${x.snoozed ? 'still on sale here' : 'still sold out here'})`).join(', ') : 'Nothing'; } },
    ],
    actions: [
      { label: 'Reconnect', primary: true, when: (r) => r.status !== 'Connected', run: (r, c) => { c.store.dispatch('channel:reconnect', { id: r.id }); }, toast: (r) => `${r.name} reconnected (simulated). Retrying menu changes.` },
      { label: 'Pause new orders', when: (r) => !r.paused && r.status === 'Connected', run: (r, c) => { c.store.dispatch('channel:pause', { id: r.id }); }, toast: (r) => `${r.name} paused` },
      { label: 'Resume orders', when: (r) => r.paused, run: (r, c) => { c.store.dispatch('channel:pause', { id: r.id }); }, toast: (r) => `${r.name} taking orders again` },
      { label: 'Change markup', when: (r) => r.markup !== undefined, run: (r, c) => { markupDialog(r, c); return true; } },
    ],
  },
});

export const report = (ctx) => ({
  kpis: (s) => {
    const live = s.orders.filter((o) => o.stage !== 'Rejected');
    const gross = live.reduce((a, o) => a + orderTotal(s, o), 0); const fees = live.reduce((a, o) => a + feeOf(s, o), 0);
    return [
      { label: 'Orders today', value: String(live.length), note: `${s.orders.filter((o) => o.stage === 'Rejected').length} rejected` },
      { label: 'Gross sales', value: money(gross), note: 'all channels, before fees' },
      { label: 'Channel fees', value: money(fees), note: `${((fees / Math.max(1, gross)) * 100).toFixed(1)}% of gross` },
      { label: 'Net to the kitchen', value: money(gross - fees) },
    ];
  },
  charts: (s) => {
    const rows = CHANNELS.map((c) => { const os = s.orders.filter((o) => o.channel === c && o.stage !== 'Rejected'); const g = os.reduce((a, o) => a + orderTotal(s, o), 0); const f = os.reduce((a, o) => a + feeOf(s, o), 0); return { c, n: os.length, g, f }; });
    const net = rows.map((r) => ({ label: channelOf(s, r.c).name, value: Math.round(r.g - r.f), display: money(r.g - r.f) }));
    const feeShare = rows.map((r) => ({ label: channelOf(s, r.c).name, value: Math.round((r.f / Math.max(1, r.g)) * 1000) / 10, display: `${((r.f / Math.max(1, r.g)) * 100).toFixed(1)}%`, amount: money(r.f) }));
    return [
      { title: 'Net to the kitchen by channel', svg: hBarChart({ values: net, width: 460, labelWidth: 90, title: `Net by channel: ${net.map((x) => `${x.label} ${x.display}`).join('; ')}` }) },
      { title: 'Fees as a share of gross', note: 'amounts in the table below', svg: hBarChart({ values: feeShare, width: 460, labelWidth: 90, title: `Fees as a share of gross: ${feeShare.map((x) => `${x.label} ${x.display} (${x.amount})`).join('; ')}` }) },
    ];
  },
  below: (s) => html`<section class="panel" aria-labelledby="rk-rep-h"><div class="panel-head"><h2 class="h4" id="rk-rep-h">By channel, today</h2></div>
    <div class="panel-body table-wrap"><table class="table cards"><thead><tr><th scope="col">Channel</th><th scope="col" class="r">Orders</th><th scope="col" class="r">Gross</th><th scope="col" class="r">Fees</th><th scope="col" class="r">Net</th></tr></thead>
    <tbody>${CHANNELS.map((c) => { const os = s.orders.filter((o) => o.channel === c && o.stage !== 'Rejected'); const g = os.reduce((a, o) => a + orderTotal(s, o), 0); const f = os.reduce((a, o) => a + feeOf(s, o), 0); return html`<tr data-ch-row="${c}"><td data-label="Channel"><strong>${channelOf(s, c).name}</strong></td><td data-label="Orders" class="r num">${os.length}</td><td data-label="Gross" class="r num">${money(g)}</td><td data-label="Fees" class="r num">${money(f)}</td><td data-label="Net" class="r num">${money(g - f)}</td></tr>`; })}</tbody></table>
    <p class="t-xs muted" style="margin-top:.5rem">Web orders pay a 2% card fee and no commission. Fictional data.</p></div></section>`,
  ctx,
});
