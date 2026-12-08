// Replyroom module configs: Macros (records-workspace; team leads add and edit, placeholders are checked) and
// Customers (records-workspace) with their orders and tickets.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { INTENTS, PLACEHOLDERS, isLead, usd } from '../store.js';

const badPlaceholders = (body) => (String(body).match(/\{[^}]*\}/g) || []).filter((p) => !PLACEHOLDERS.includes(p.slice(1, -1)));
const bodyError = (body) => { const bad = badPlaceholders(body); return bad.length ? `Unknown placeholder ${bad.join(', ')}. Use ${PLACEHOLDERS.map((p) => `{${p}}`).join(', ')}.` : ''; };

function editDialog(m, ctx) {
  const fid = 'rr-macro';
  const fields = [{ key: 'body', label: 'Reply text', type: 'textarea', required: true, maxLength: 600, hint: `Placeholders: ${PLACEHOLDERS.map((p) => `{${p}}`).join(' ')}` }];
  ctx.openDialog({
    title: `Edit ${m.name}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${renderFields(fid, fields, { body: m.body })}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save macro</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); form.querySelector('textarea').focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (!errs.body && bodyError(v.body)) errs.body = bodyError(v.body);
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('macro:update', { id: m.id, body: v.body.trim() });
        dlg.close(); ctx.toast(`${m.name} saved`);
      });
    },
  });
}

export const macros = (ctx) => ({
  collection: 'macros',
  label: 'macro',
  labelPlural: 'macros',
  titleField: 'name',
  search: ['name', 'body'],
  searchPlaceholder: 'Name or text',
  summary: (rows, c) => html`<p class="t-sm">${isLead(c) ? 'Placeholders fill from the ticket\'s customer and order when an agent uses a macro.' : 'Team leads add and edit macros. Use them from the inbox.'}</p>`,
  columns: [
    { key: 'name', label: 'Macro', render: (r) => html`<strong>${r.name}</strong>` },
    { key: 'intent', label: 'Intent' },
    { key: 'body', label: 'Text', render: (r) => html`<span class="t-sm rr-clip">${r.body}</span>` },
    { key: 'uses', label: 'Uses, 30 days', align: 'r', render: (r) => html`<span class="num">${r.uses}</span>` },
  ],
  filters: [{ key: 'intent', label: 'Intent', options: INTENTS }],
  defaultSort: { key: 'uses', dir: 'desc' },
  create: {
    label: 'New macro',
    fields: [
      { key: 'name', label: 'Name', required: true, maxLength: 40 },
      { key: 'intent', label: 'Intent', type: 'select', required: true, options: INTENTS },
      { key: 'body', label: 'Reply text', type: 'textarea', required: true, maxLength: 600, hint: `Placeholders: ${PLACEHOLDERS.map((p) => `{${p}}`).join(' ')}` },
    ],
    check: (v, c) => {
      const e = {};
      if (!isLead(c)) e.name = 'Only a team lead adds macros. Switch persona to Team lead.';
      else if (c.store.state.macros.some((m) => m.name.toLowerCase() === String(v.name).trim().toLowerCase())) e.name = 'Another macro has this name.';
      if (v.body && bodyError(v.body)) e.body = bodyError(v.body);
      return e;
    },
    build: (v) => ({ name: v.name.trim(), intent: v.intent, body: v.body.trim() }),
    action: 'macro:create',
    toast: (r) => `${r.name} added. It shows in the inbox next time you open it.`,
  },
  detail: {
    title: (r) => r.name,
    fields: [
      { label: 'Intent', render: (r) => r.intent },
      { label: 'Text', render: (r) => r.body },
      { label: 'Uses, 30 days', render: (r) => String(r.uses) },
    ],
    actions: [{ label: 'Edit text', primary: true, when: (_r, c) => isLead(c), run: (r, c) => { editDialog(r, c); return true; } }],
  },
});

export const customers = (ctx) => ({
  collection: 'customers',
  label: 'customer',
  labelPlural: 'customers',
  titleField: 'name',
  search: ['name', 'email', 'city'],
  searchPlaceholder: 'Name, email or city',
  columns: [
    { key: 'name', label: 'Customer', render: (r) => html`<strong>${r.name}</strong><br><span class="t-xs muted">${r.email}</span>` },
    { key: 'city', label: 'City' },
    { key: 'orders', label: 'Orders', align: 'r', render: (r, c) => html`<span class="num">${c.store.state.orders.filter((o) => o.customer === r.id).length}</span>`, sortValue: (r) => ctx.store.state.orders.filter((o) => o.customer === r.id).length },
    { key: 'spend', label: 'Spent', align: 'r', render: (r, c) => html`<span class="num">${usd(c.store.state.orders.filter((o) => o.customer === r.id).reduce((a, o) => a + o.total - o.refunded, 0))}</span>`, sortValue: (r) => ctx.store.state.orders.filter((o) => o.customer === r.id).reduce((a, o) => a + o.total - o.refunded, 0) },
    { key: 'open', label: 'Open tickets', align: 'r', render: (r, c) => html`<span class="num">${c.store.state.tickets.filter((t) => t.customer === r.id && t.status !== 'Solved').length}</span>`, sortValue: (r) => ctx.store.state.tickets.filter((t) => t.customer === r.id && t.status !== 'Solved').length },
  ],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { label: 'Email', render: (r) => r.email },
      { label: 'City', render: (r) => r.city },
    ],
    extra: (r, c) => {
      const s = c.store.state;
      const orders = s.orders.filter((o) => o.customer === r.id);
      const tickets = s.tickets.filter((t) => t.customer === r.id);
      return html`<h3 class="h4" style="margin-bottom:.5rem">Orders</h3>
        <ul class="rr-list">${orders.map((o) => html`<li><strong>${o.id}</strong> · ${o.items} · ${usd(o.total)} · ${o.status}${o.refunded ? ` · ${usd(o.refunded)} refunded` : ''}<br><span class="t-xs muted">${fmt.date(o.at)}</span></li>`)}</ul>
        <h3 class="h4" style="margin:1rem 0 .5rem">Tickets</h3>
        <ul class="rr-list">${tickets.map((t) => html`<li><a href="#/inbox/${t.id}">${t.id}: ${t.subject}</a> · ${t.status}</li>`)}</ul>`;
    },
  },
});
