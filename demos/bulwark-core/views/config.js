// Bulwark Core module configs: Accounts and Claims centre (records-workspace), Billing (ledger), Underwriting desk (analytics).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { policyPremium, coverageCheck, policyOf, accountOf, daysBetween } from '../store.js';

const money = (v) => fmt.money(v, 'USD', 0);
const INV_TONES = { Paid: 'ok', Due: 'info', 'Past due': 'danger' };
const CLAIM_TONES = { Open: 'info', Closed: 'ok', Denied: 'danger' };
const policiesOf = (s, acc) => s.policies.filter((p) => p.account === acc);
const billingStatus = (s, acc) => (s.invoices.some((i) => i.account === acc && i.status === 'Past due') ? 'Past due' : 'Current');

export const accounts = (ctx) => ({
  collection: 'accounts',
  label: 'account',
  labelPlural: 'accounts',
  titleField: 'name',
  search: ['name', 'industry', 'city', 'producer'],
  searchPlaceholder: 'Account, industry or producer',
  columns: [
    { key: 'name', label: 'Account', render: (r) => html`<strong>${r.name}</strong><br><span class="t-xs muted">${r.industry} · ${r.city}</span>` },
    { key: 'policies', label: 'Policies', align: 'r', render: (r, c) => html`<span class="num">${policiesOf(c.store.state, r.id).length}</span>`, sortValue: (r) => policiesOf(ctx.store.state, r.id).length },
    { key: 'premium', label: 'Annual premium', align: 'r', render: (r, c) => html`<span class="num">${money(policiesOf(c.store.state, r.id).reduce((a, p) => a + policyPremium(p), 0))}</span>`,
      sortValue: (r) => policiesOf(ctx.store.state, r.id).reduce((a, p) => a + policyPremium(p), 0) },
    { key: 'billing', label: 'Billing', render: (r, c) => { const b = billingStatus(c.store.state, r.id); return html`<span class="chip" data-tone="${b === 'Current' ? 'ok' : 'danger'}">${b}</span>`; }, sortValue: (r) => billingStatus(ctx.store.state, r.id) },
    { key: 'open', label: 'Open claims', align: 'r', render: (r, c) => html`<span class="num">${c.store.state.claims.filter((x) => x.account === r.id && x.status === 'Open').length}</span>`, sortable: false },
    { key: 'producer', label: 'Producer' },
  ],
  filters: [{ key: 'producer', label: 'Producer' }],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { key: 'industry', label: 'Industry' },
      { key: 'city', label: 'Location' },
      { key: 'producer', label: 'Producer' },
      { key: 'since', label: 'Insured since', format: 'date' },
    ],
    extra: (r) => {
      const s = ctx.store.state;
      const inv = s.invoices.filter((i) => i.account === r.id && i.status !== 'Paid').sort((a, b) => new Date(a.due) - new Date(b.due));
      const cl = s.claims.filter((x) => x.account === r.id);
      return html`<h3 class="h4" style="margin:1rem 0 .4rem">Policies</h3>
        <ul class="bw-mini" data-acc-policies>${policiesOf(s, r.id).map((p) => html`<li><a href="#/policy/${p.id}"><span class="num">${p.id}</span> ${p.line}</a>
          <span class="chip" data-tone="${p.status === 'In force' ? 'ok' : 'danger'}">${p.status}</span><span class="num">${money(policyPremium(p))}</span></li>`)}</ul>
        <h3 class="h4" style="margin:1rem 0 .4rem">Open invoices</h3>
        ${inv.length ? html`<ul class="bw-mini" data-acc-invoices>${inv.map((i) => html`<li><span><span class="num">${i.id}</span> ${i.kind}</span>
          <span class="chip" data-tone="${INV_TONES[i.status]}">${i.status}</span><span class="num">${money(i.amount)} · ${fmt.dateShort(i.due)}</span></li>`)}</ul>` : html`<p class="t-sm muted">Nothing outstanding.</p>`}
        <h3 class="h4" style="margin:1rem 0 .4rem">Claims</h3>
        ${cl.length ? html`<ul class="bw-mini">${cl.map((x) => html`<li><a href="#/claims/${x.id}"><span class="num">${x.id}</span> ${x.type}</a><span class="chip" data-tone="${CLAIM_TONES[x.status]}">${x.status}</span><span></span></li>`)}</ul>` : html`<p class="t-sm muted">No claims.</p>`}`;
    },
    onOpen: (r, _d, c) => c.store.dispatch('account:open', { id: r.id }),
    actions: [{ label: 'Open policy admin', primary: true, when: (r) => policiesOf(ctx.store.state, r.id).length > 0,
      run: (r, c) => { const p = policiesOf(c.store.state, r.id).find((x) => x.vehicles) || policiesOf(c.store.state, r.id)[0]; c.navigate('policy', p.id); } }],
  },
  ctx,
});

export const billing = (ctx) => ({
  collection: 'invoices',
  label: 'invoice',
  caption: 'Invoices and installments',
  currency: 'USD',
  tones: INV_TONES,
  columns: [
    { key: 'id', label: 'Invoice', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'account', label: 'Account', render: (r, c) => html`<a href="#/accounts/${r.account}">${accountOf(c.store.state, r.account).name}</a>` },
    { key: 'policy', label: 'Policy', render: (r) => html`<span class="num">${r.policy}</span>` },
    { key: 'kind', label: 'For' },
    { key: 'due', label: 'Due', render: (r) => html`<span class="num">${fmt.dateShort(r.due)}</span>${r.status === 'Past due' ? html`<div class="t-xs" style="color:var(--status-danger)">${daysBetween(r.due, new Date())} days late${r.notices ? `, ${r.notices} notice${r.notices > 1 ? 's' : ''}` : ''}</div>` : ''}` },
    { key: 'amount', label: 'Amount', align: 'r', format: 'money' },
    { key: 'status', label: 'Status' },
  ],
  totals: (rows) => {
    const sum = (st) => rows.filter((r) => r.status === st).reduce((a, r) => a + r.amount, 0);
    return [
      { label: 'Due in the next 45 days', value: money(rows.filter((r) => r.status === 'Due' && daysBetween(new Date(), r.due) <= 45).reduce((a, r) => a + r.amount, 0)) },
      { label: 'Past due', value: money(sum('Past due')), note: `${rows.filter((r) => r.status === 'Past due').length} invoices` },
      { label: 'Collected this term', value: money(sum('Paid')) },
    ];
  },
  actions: [
    { label: 'Record payment', primary: true, when: (r, c) => r.status !== 'Paid' && c.persona === 'Billing clerk', run: (r, c) => c.store.dispatch('invoice:pay', { id: r.id }), toast: (r) => `Payment recorded on ${r.id} (simulated)` },
    { label: 'Send reminder', when: (r, c) => r.status === 'Past due' && c.persona === 'Billing clerk', run: (r, c) => c.store.dispatch('invoice:remind', { id: r.id }), toast: (r) => `Reminder sent for ${r.id} (simulated)` },
  ],
  ctx,
});

export const claims = (ctx) => ({
  collection: 'claims',
  label: 'claim',
  labelPlural: 'claims',
  titleField: 'type',
  search: ['id', 'type', 'adjuster'],
  searchPlaceholder: 'Claim, loss or adjuster',
  columns: [
    { key: 'id', label: 'Claim', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'type', label: 'Loss', render: (r, c) => html`<strong>${r.type}</strong><br><span class="t-xs muted">${accountOf(c.store.state, r.account).name} · <span class="num">${r.policy}</span></span>` },
    { key: 'lossDate', label: 'Loss date', format: 'dateShort', sortValue: (r) => r.lossDate },
    { key: 'coverage', label: 'Coverage', render: (r, c) => { const k = coverageCheck(r, policyOf(c.store.state, r.policy)); return html`<span class="chip" data-tone="${k.ok ? 'ok' : 'danger'}">${k.ok ? 'Verified' : 'No coverage'}</span>`; }, sortable: false },
    { key: 'reserve', label: 'Reserve', align: 'r', format: 'money' },
    { key: 'paid', label: 'Paid', align: 'r', format: 'money' },
    { key: 'status', label: 'Status' },
    { key: 'adjuster', label: 'Adjuster' },
  ],
  status: { key: 'status', tones: CLAIM_TONES },
  filters: [{ key: 'status', label: 'Status', options: ['Open', 'Closed', 'Denied'] }, { key: 'adjuster', label: 'Adjuster' }],
  defaultSort: { key: 'lossDate', dir: 'desc' },
  detail: {
    title: (r) => `${r.id} · ${r.type}`,
    fields: [
      { key: 'account', label: 'Insured', render: (r) => accountOf(ctx.store.state, r.account).name },
      { key: 'policy', label: 'Policy', render: (r) => { const p = policyOf(ctx.store.state, r.policy); return `${p.line} ${p.id}`; } },
      { key: 'lossDate', label: 'Date of loss', format: 'date' },
      { key: 'reported', label: 'Reported', format: 'date' },
      { key: 'reserve', label: 'Reserve', format: 'money' },
      { key: 'paid', label: 'Paid to date', format: 'money' },
      { key: 'adjuster', label: 'Adjuster' },
    ],
    extra: (r) => {
      const k = coverageCheck(r, policyOf(ctx.store.state, r.policy));
      return html`<div class="bw-cov" data-coverage data-ok="${k.ok}"><p class="label">Coverage check</p><p><strong>${k.ok ? 'Covered' : 'No coverage'}</strong></p><p class="t-sm">${k.reason}</p>
        ${!k.ok && r.status === 'Open' ? html`<p class="t-sm" style="margin-top:.4rem">Payments on this claim are blocked.</p>` : ''}</div>
        ${r.status === 'Open' && k.ok ? html`<p class="sim-label" style="margin-top:.5rem">Simulated — no real transaction</p>` : ''}
        ${ctx.persona !== 'Claims adjuster' && r.status === 'Open' ? html`<p class="t-xs muted" style="margin-top:.5rem">Payments and denials are made by claims adjusters. Switch persona to act.</p>` : ''}`;
    },
    onOpen: (r, _d, c) => c.store.dispatch('claim:check', { id: r.id }),
    actions: [
      { label: 'Pay up to $5,000 from reserve', primary: true,
        when: (r, c) => c.persona === 'Claims adjuster' && r.status === 'Open' && r.reserve > 0 && coverageCheck(r, policyOf(c.store.state, r.policy)).ok,
        run: (r, c) => { c.store.dispatch('claim:pay', { id: r.id, amount: Math.min(r.reserve, 5000) }); },
        toast: (r) => `Payment from reserve on ${r.id} (simulated)` },
      { label: 'Deny: no coverage', when: (r, c) => c.persona === 'Claims adjuster' && r.status === 'Open' && !coverageCheck(r, policyOf(c.store.state, r.policy)).ok,
        run: (r, c) => { c.store.dispatch('claim:deny', { id: r.id }); c.toast(`${r.id} denied`); } },
    ],
  },
  ctx,
});

/** Claims that count towards losses: not denied, and covered on the loss date. */
const countable = (s, c) => c.status !== 'Denied' && coverageCheck(c, policyOf(s, c.policy)).ok;

export const desk = (ctx) => ({
  kpis: (s) => {
    const inForce = s.policies.filter((p) => p.status === 'In force');
    const written = inForce.reduce((a, p) => a + policyPremium(p), 0);
    const incurred = s.claims.filter((c) => countable(s, c)).reduce((a, c) => a + c.paid + c.reserve, 0);
    const earned = inForce.reduce((a, p) => a + policyPremium(p) * Math.min(1, daysBetween(p.effective, new Date()) / daysBetween(p.effective, p.expires)), 0);
    const pastDue = s.invoices.filter((i) => i.status === 'Past due').reduce((a, i) => a + i.amount, 0);
    const exposed = s.claims.filter((c) => c.status === 'Open' && !coverageCheck(c, policyOf(s, c.policy)).ok);
    return [
      { label: 'Written premium in force', value: money(written), note: `${inForce.length} policies` },
      { label: 'Loss ratio, earned', value: `${Math.round((incurred / earned) * 100)}%`, note: 'covered claims, paid plus reserves, over earned premium', tone: incurred / earned > 0.7 ? 'warn' : '' },
      { label: 'Past-due premium', value: money(pastDue), tone: pastDue ? 'danger' : 'ok' },
      { label: 'Open claims without coverage', value: String(exposed.length), tone: exposed.length ? 'danger' : 'ok', note: exposed.map((c) => c.id).join(', ') || 'none' },
    ];
  },
  charts: (s) => {
    const byLine = {};
    s.policies.filter((p) => p.status === 'In force').forEach((p) => { byLine[p.line] = (byLine[p.line] || 0) + policyPremium(p); });
    const byAcc = s.accounts.map((a) => ({ label: a.name.split(' ')[0], value: s.claims.filter((c) => c.account === a.id && countable(s, c)).reduce((t, c) => t + c.paid + c.reserve, 0) / 1000 }));
    return [
      { title: 'Premium in force by line', note: 'USD thousands',
        svg: hBarChart({ values: Object.entries(byLine).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: Math.round(v / 1000) })), title: `Premium in force by line: ${Object.entries(byLine).map(([k, v]) => `${k} ${money(v)}`).join('; ')}`, labelWidth: 150, width: 440 }) },
      { title: 'Incurred losses by account', note: 'USD thousands, covered claims',
        svg: barChart({ values: byAcc.map((x) => ({ ...x, value: Math.round(x.value * 10) / 10 })), title: `Incurred losses by account: ${byAcc.map((x) => `${x.label} ${x.value.toFixed(1)}k`).join('; ')}`, width: 440, height: 220 }) },
    ];
  },
  below: (s) => {
    const renewals = s.policies.filter((p) => daysBetween(new Date(), p.expires) <= 90).sort((a, b) => new Date(a.expires) - new Date(b.expires));
    return html`<section class="panel" style="margin-top:var(--gap)" aria-labelledby="bw-work-h"><div class="panel-head"><h2 class="h4" id="bw-work-h">Open work</h2></div>
      <div class="panel-body"><ul class="bw-mini">
        ${renewals.map((p) => html`<li><a href="#/policy/${p.id}"><span class="num">${p.id}</span> ${accountOf(s, p.account).name}</a><span class="chip" data-tone="warn">Renewal</span><span class="num">${daysBetween(new Date(), p.expires)} days</span></li>`)}
        ${s.policies.filter((p) => p.status === 'Lapsed').map((p) => html`<li><a href="#/policy/${p.id}"><span class="num">${p.id}</span> ${accountOf(s, p.account).name}</a><span class="chip" data-tone="danger">Lapsed</span><span>Reinstatement decision</span></li>`)}
      </ul></div></section>`;
  },
  ctx,
});
