// Inbox: the shared inbox module (oldest ticket first) with Replyroom's order sidebar beside each ticket. Macros are
// filled from the ticket's customer and order; a reply that still has a {placeholder} in it is stopped before it goes.
// Refunds are simulated and capped by persona.
import { html, on, $, fmt } from '../../../assets/js/core/utils.js';
import { mount } from '../../../assets/js/modules/inbox.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { AGENTS, customerOf, orderOf, fillMacro, unfilled, refundLimit, isLead, usd } from '../store.js';

const STATUS_TONE = { Shipped: 'info', Delivered: 'ok', Unfulfilled: 'warn' };

function side(t, ctx) {
  const s = ctx.store.state;
  const c = customerOf(s, t.customer);
  const orders = s.orders.filter((o) => o.customer === t.customer).sort((a, b) => b.at.localeCompare(a.at));
  const spend = orders.reduce((a, o) => a + o.total - o.refunded, 0);
  const sugg = s.macros.findIndex((m) => m.intent === t.intent);
  return html`<div class="panel-head"><strong class="t-sm">${c.name}</strong><span class="t-xs muted">${c.city}</span></div>
    <div class="panel-body rr-side">
      <p class="t-xs muted">${c.email} · ${orders.length} order${orders.length === 1 ? '' : 's'} · ${usd(spend)} spent</p>
      <p class="t-sm" data-intent>Intent: <span class="tag">${t.intent}</span> <span class="t-xs muted">scripted tagging</span></p>
      ${sugg >= 0 && t.status !== 'Solved' ? html`<div class="rr-sugg" data-suggestion><p class="t-xs muted">Suggested macro (scripted)</p><button type="button" class="btn btn-sm" data-suggest-macro="${sugg}">${s.macros[sugg].name}</button></div>` : ''}
      <h2 class="rr-side-h">Orders</h2>
      <ul class="rr-orders">${orders.map((o) => html`<li class="rr-order ${o.id === t.order ? 'is-ticket' : ''}" data-order="${o.id}">
        <p class="flex justify-between gap-2"><strong class="t-sm">${o.id}</strong><span class="chip" data-tone="${STATUS_TONE[o.status] || ''}">${o.status}</span></p>
        <p class="t-xs">${o.items}</p>
        <p class="t-xs muted">${fmt.date(o.at)} · ${usd(o.total)}${o.refunded ? html` · <strong>${usd(o.refunded)} refunded</strong>` : ''}</p>
        ${o.tracking ? html`<p class="t-xs">${o.carrier} ${o.tracking}${o.status === 'Shipped' ? html` · due ${fmt.date(o.eta)}` : ''}</p>` : html`<p class="t-xs muted">Not shipped yet</p>`}
        ${o.refunded < o.total ? html`<button type="button" class="btn btn-sm" data-refund="${o.id}">Refund</button>` : ''}
      </li>`)}</ul>
    </div>`;
}

function refundDialog(o, t, ctx) {
  const fid = 'rr-refund';
  const max = Math.round((o.total - o.refunded) * 100) / 100;
  const fields = [
    { key: 'amount', label: 'Amount, $', type: 'number', required: true, min: 0.01, max, step: '0.01', hint: `Up to ${usd(max)} on this order. ${isLead(ctx) ? 'Team leads' : 'Agents'} can refund up to ${usd(refundLimit(ctx))}.` },
    { key: 'reason', label: 'Reason', type: 'select', required: true, options: ['Damaged item', 'Late delivery', 'Price adjustment', 'Return received'] },
  ];
  ctx.openDialog({
    title: `Refund ${o.id}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:.75rem">${o.items} · paid ${usd(o.total)}</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, fields, {})}</div>${simLabel()}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Refund</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); $(`#${fid}-amount`, form).focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (!errs.amount && v.amount > refundLimit(ctx)) errs.amount = `Agents can refund up to ${usd(refundLimit(ctx))}. Assign the ticket to a team lead for more.`;
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('order:refund', { id: o.id, amount: v.amount, reason: v.reason, ticket: t?.id });
        dlg.close(); ctx.toast(`Refunded ${usd(v.amount)} on ${o.id}. Simulated, no money moved.`);
      });
    },
  });
}

export function render(el, ctx) {
  const { store } = ctx;
  const me = ctx.product.demo.demoUser.name;
  const currentTicket = () => { const id = $('[data-open][aria-current="true"]', el)?.dataset.open; return store.state.tickets.find((x) => x.id === id); };
  const cleanup = mount(el, {
    ctx,
    collection: 'tickets',
    statuses: ['Open', 'Snoozed', 'Solved'],
    assignees: AGENTS,
    macros: store.state.macros.map((m) => ({ label: m.name, text: (t) => fillMacro(m.body, t, store.state, me) })),
    side,
  });
  // Stop a reply that still has an unfilled {placeholder}; this runs before the inbox module's own submit handler.
  const guard = (e) => {
    const f = e.target.closest?.('[data-reply]'); if (!f) return;
    const gaps = unfilled(f.elements.text.value);
    if (!gaps.length) return;
    e.preventDefault(); e.stopPropagation();
    const t = currentTicket(); const o = t && orderOf(store.state, t.order);
    $('[data-err]', f).textContent = `Fill in ${gaps.join(', ')} before sending${o && !o.tracking ? `: ${o.id} has not shipped yet` : ''}.`;
    f.elements.text.focus();
  };
  el.addEventListener('submit', guard, true);
  const offs = [
    on(el, 'click', '[data-suggest-macro]', (_e, b) => $(`[data-macro="${b.dataset.suggestMacro}"]`, el)?.click()),
    on(el, 'click', '[data-refund]', (_e, b) => refundDialog(orderOf(store.state, b.dataset.refund), currentTicket(), ctx)),
    on(el, 'input', '#ib-reply', (e) => { const err = $('[data-reply] [data-err]', el); if (err && !unfilled(e.target.value).length) err.textContent = ''; }),
  ];
  return () => { cleanup?.(); el.removeEventListener('submit', guard, true); offs.forEach((f) => f()); };
}
