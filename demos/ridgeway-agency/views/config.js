// Ridgeway module configs: Dashboard (analytics), Clients (records-workspace), Renewals (pipeline).
import { simLabel } from '../../../assets/js/core/notices.js';
import { html, fmt, icon } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { STAGES, CARRIERS, carrier, policyOf, clientOf, daysTo, bestQuote, risk } from '../store.js';

const money = (v) => fmt.money(v, 'USD', 0);
const RISK_TONE = { High: 'danger', Medium: 'warn', Low: 'ok' };
const open = (s) => s.renewals.filter((r) => !['Bound', 'Lost'].includes(r.stage));

export const dashboard = (ctx) => ({
  kpis: (s) => {
    const due30 = open(s).filter((r) => daysTo(policyOf(s, r.policy).expires) <= 30);
    const up90 = open(s).reduce((a, r) => a + policyOf(s, r.policy).premium, 0);
    const bound = s.renewals.filter((r) => r.stage === 'Bound').length;
    const lost = s.renewals.filter((r) => r.stage === 'Lost').length;
    const high = open(s).filter((r) => risk(s, r).level === 'High');
    return [
      { label: 'Renewals due in 30 days', value: String(due30.length), note: due30.map((r) => clientOf(s, policyOf(s, r.policy).client).name).join(', ') || 'none', tone: due30.length ? 'warn' : 'ok' },
      { label: 'Premium up for renewal', value: money(up90), note: `${open(s).length} policies, next 90 days` },
      { label: 'Retention this quarter', value: `${Math.round(((bound + 11) / (bound + lost + 12)) * 100)}%`, note: `${bound + 11} renewed, ${lost + 1} lost` },
      { label: 'High-risk renewals', value: String(high.length), tone: high.length ? 'danger' : 'ok', note: 'scripted risk score' },
    ];
  },
  charts: (s) => {
    const stages = STAGES.filter((x) => x !== 'Lost');
    const prem = CARRIERS.map((k) => ({ label: k.name.split(' ')[0], value: Math.round(s.policies.filter((p) => p.carrier === k.id && p.status !== 'Lost').reduce((a, p) => a + p.premium, 0) / 100) / 10 }));
    return [
      { title: 'Renewals by stage', note: 'policies',
        svg: barChart({ values: stages.map((st) => ({ label: st.replace('Not started', 'Not st.'), value: s.renewals.filter((r) => r.stage === st).length })), title: `Renewals by stage: ${stages.map((st) => `${st} ${s.renewals.filter((r) => r.stage === st).length}`).join('; ')}`, width: 420, height: 200 }) },
      { title: 'Premium by carrier', note: 'USD thousands, active book',
        svg: hBarChart({ values: prem, title: `Premium by carrier: ${prem.map((x) => `${x.label} ${x.value}k`).join('; ')}`, labelWidth: 90, width: 400 }) },
    ];
  },
  below: (s) => html`<section class="panel" style="margin-top:var(--gap)" aria-labelledby="rw-due-h"><div class="panel-head"><h2 class="h4" id="rw-due-h">Due next</h2><a class="t-sm" href="#/renewals">Open the pipeline</a></div>
    <div class="panel-body"><ol class="rw-due" data-due>${open(s).sort((a, b) => new Date(policyOf(s, a.policy).expires) - new Date(policyOf(s, b.policy).expires)).map((r) => {
      const p = policyOf(s, r.policy); const k = risk(s, r);
      return html`<li><span class="num rw-days">${daysTo(p.expires)} d</span><span><strong>${clientOf(s, p.client).name}</strong> · ${p.line}<br><span class="t-xs muted">${r.stage} · ${r.nextStep}</span></span>
        <span class="chip" data-tone="${RISK_TONE[k.level]}">Risk ${k.score}</span></li>`;
    })}</ol></div></section>`,
  ctx,
});

export const clients = (ctx) => ({
  collection: 'clients',
  label: 'client',
  labelPlural: 'clients',
  titleField: 'name',
  search: ['name', 'contact', 'city'],
  searchPlaceholder: 'Client, contact or city',
  columns: [
    { key: 'name', label: 'Client', render: (r) => html`<strong>${r.name}</strong><br><span class="t-xs muted">${r.contact} · ${r.city}</span>` },
    { key: 'kind', label: 'Type' },
    { key: 'policies', label: 'Policies', render: (r, c) => html`${c.store.state.policies.filter((p) => p.client === r.id).map((p) => html`<span class="rw-pol" data-status="${p.status}">${p.line}</span>`)}`, sortable: false },
    { key: 'premium', label: 'Premium', align: 'r', render: (r, c) => html`<span class="num">${money(c.store.state.policies.filter((p) => p.client === r.id && p.status !== 'Lost').reduce((a, p) => a + p.premium, 0))}</span>`,
      sortValue: (r) => ctx.store.state.policies.filter((p) => p.client === r.id).reduce((a, p) => a + p.premium, 0) },
    { key: 'owner', label: 'Owner' },
  ],
  filters: [{ key: 'kind', label: 'Type' }, { key: 'owner', label: 'Owner' }],
  filterFn: (r, c) => c.persona !== 'Account manager' || r.kind === 'Household',
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { key: 'contact', label: 'Contact' },
      { key: 'city', label: 'Location' },
      { key: 'since', label: 'Client since', format: 'date' },
      { key: 'owner', label: 'Owner' },
      { key: 'claims', label: 'Claims this term', format: 'num' },
    ],
    extra: (r) => {
      const s = ctx.store.state;
      return html`<h3 class="h4" style="margin:1rem 0 .4rem">Policies</h3>
        <ul class="rw-list" data-client-policies>${s.policies.filter((p) => p.client === r.id).map((p) => html`<li><span><span class="num">${p.id}</span> ${p.line}<br><span class="t-xs muted">${carrier(p.carrier).name} · expires ${fmt.date(p.expires)}</span></span>
          <span class="num">${money(p.premium)}</span><span class="chip" data-tone="${p.status === 'Active' ? 'ok' : p.status === 'Lost' ? 'danger' : 'info'}">${p.status}</span></li>`)}</ul>
        <h3 class="h4" style="margin:1rem 0 .4rem">Activity</h3>
        ${r.activity.length ? html`<ol class="rw-act" data-activity>${r.activity.map((a) => html`<li><span class="chip">${a.kind}</span><span class="t-sm">${a.text}</span><span class="t-xs muted">${fmt.dateTime(a.at)}</span></li>`)}</ol>` : html`<p class="t-sm muted">Nothing logged yet.</p>`}`;
    },
    onOpen: (r, _d, c) => c.store.dispatch('client:open', { id: r.id }),
    actions: [{ label: 'Log a call', run: async (r, c) => { c.store.dispatch('client:note', { id: r.id, kind: 'Call', text: 'Renewal check-in call (demo note).' }); }, toast: 'Call logged' }],
  },
  ctx,
});

export const renewals = (ctx) => ({
  collection: 'renewals',
  stages: STAGES,
  label: 'renewal',
  ariaLabel: 'Renewal pipeline',
  titleOf: (r) => `${clientOf(ctx.store.state, policyOf(ctx.store.state, r.policy).client).name} · ${policyOf(ctx.store.state, r.policy).line}`,
  meta: (r, c) => {
    const s = c.store.state; const p = policyOf(s, r.policy); const k = risk(s, r); const q = bestQuote(r);
    return html`<span class="num">${money(p.premium)}</span> · ${r.stage === 'Bound' ? `renews ${fmt.dateShort(p.expires)}` : daysTo(p.expires) < 0 ? `expired ${-daysTo(p.expires)} d ago` : `expires in ${daysTo(p.expires)} d`}<br>
      ${q && !['Bound', 'Lost'].includes(r.stage) ? html`Best quote <span class="num">${money(q.premium)}</span>, ${carrier(q.carrier).name.split(' ')[0]}<br>` : ''}
      ${!['Bound', 'Lost'].includes(r.stage) ? html`<span class="chip" data-tone="${RISK_TONE[k.level]}" style="margin-top:.3rem">Risk ${k.score}</span>` : ''}`;
  },
  laneTotal: (cards) => money(cards.reduce((a, r) => a + policyOf(ctx.store.state, r.policy).premium, 0)),
  guard: (r, to, c) => {
    // a bound or lost renewal is finished: moving it again would re-book the policy and the commission
    if (r.stage === 'Bound') return `${policyOf(c.store.state, r.policy).id} is bound. Endorse the policy instead of moving the renewal.`;
    if (r.stage === 'Lost') return `${policyOf(c.store.state, r.policy).id} was lost. Start a new submission instead.`;
    if (to === 'Bound' && !r.quotes.length) return `No quote yet for ${clientOf(c.store.state, policyOf(c.store.state, r.policy).client).name}. Get a quote before binding.`;
    if (to === 'Bound' && c.persona === 'Account manager' && clientOf(c.store.state, policyOf(c.store.state, r.policy).client).kind === 'Business') return 'Business renewals are bound by a producer.';
    return null;
  },
  onMove: (r, _from, to, c) => c.store.dispatch('renewal:move', { id: r.id, to }),
  detail: (r, c) => {
    const s = c.store.state; const p = policyOf(s, r.policy); const k = risk(s, r);
    return html`<dl class="kv"><dt>Policy</dt><dd><span class="num">${p.id}</span> ${p.line}</dd><dt>Carrier</dt><dd>${carrier(p.carrier).name}</dd>
      <dt>Current premium</dt><dd class="num">${money(p.premium)}</dd><dt>Expires</dt><dd>${fmt.date(p.expires)}</dd><dt>Next step</dt><dd>${r.nextStep}</dd></dl>
      <h3 class="h4" style="margin:1rem 0 .4rem">Quotes</h3>
      ${r.quotes.length ? html`<ul class="rw-list">${[...r.quotes].sort((a, b) => a.premium - b.premium).map((q, i) => html`<li><span>${carrier(q.carrier).name}${i === 0 ? html` <span class="chip" data-tone="ok">Best</span>` : ''}</span>
        <span class="num">${money(q.premium)}</span><span class="t-xs muted">${q.premium >= p.premium ? '+' : '−'}${Math.abs(Math.round(((q.premium - p.premium) / p.premium) * 1000) / 10)}%</span></li>`)}</ul>
        ${simLabel()}<p class="t-xs muted" style="margin-top:.4rem">Binding uses the best quote. Commission at ${Math.round(carrier(bestQuote(r).carrier).rate * 100)}% is booked as expected.</p>` : html`<p class="t-sm muted">No quotes yet.</p>`}
      <div class="rw-risk" data-risk><p class="sim-label">${icon('info', 'icon-sm')} Renewal risk · simulated AI output</p>
        <p><strong>${k.level}, ${k.score} of 100.</strong> ${k.reasons.join('; ')}.</p></div>`;
  },
  ctx,
});
