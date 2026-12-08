// Murmuration module configs: Segments (records-workspace) sized by their rule, Campaigns (records-workspace) with a
// simulated send-time prediction and the opt-out rule for SMS, and Analytics with projected flow revenue beside
// campaign results.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { RULES, ruleText, segmentSize, smsReach, segOf, audienceOf, simulate, liveRevenue, usd, num } from '../store.js';

const usedBy = (s, g) => [
  ...s.flows.filter((f) => f.segment === g.id).map((f) => `${f.name} flow`),
  ...s.campaigns.filter((c) => c.segment === g.id && c.status !== 'Sent').map((c) => `${c.name} (${c.status.toLowerCase()})`),
];
/** Simulated send-time prediction: the weekday and hour this segment opened most, from a fixed pattern per rule. */
const PREDICT = { lastOrder: [2, 19], orders: [4, 10], spent: [0, 9], checkout: [3, 20], never: [6, 11], sms: [5, 12] };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function predicted(g) {
  const [wd, h] = PREDICT[g.rule.kind] || [1, 10];
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(h, 0, 0, 0);
  while ((d.getDay() + 6) % 7 !== wd) d.setDate(d.getDate() + 1);
  return { at: d.toISOString(), text: `${DAYS[wd]} at ${String(h).padStart(2, '0')}:00` };
}

export const segments = (ctx) => ({
  collection: 'segments',
  label: 'segment',
  labelPlural: 'segments',
  titleField: 'name',
  search: ['name'],
  searchPlaceholder: 'Segment name',
  summary: (rows) => html`<p class="t-sm">${rows.length} segments. Sizes update from purchases and browsing; a contact can be in several.</p>`,
  columns: [
    { key: 'name', label: 'Segment', render: (r) => html`<strong>${r.name}</strong>` },
    { key: 'rule', label: 'Rule', render: (r) => ruleText(r.rule), sortValue: (r) => ruleText(r.rule) },
    { key: 'size', label: 'Contacts', align: 'r', render: (r) => html`<span class="num" data-size>${num(segmentSize(r.rule))}</span>`, sortValue: (r) => segmentSize(r.rule) },
    { key: 'sms', label: 'SMS consent', align: 'r', render: (r) => html`<span class="num">${num(smsReach(r.rule))}</span>`, sortValue: (r) => smsReach(r.rule) },
    { key: 'used', label: 'Used by', render: (r, c) => usedBy(c.store.state, r).join(', ') || html`<span class="muted">Not used</span>`, sortValue: (r) => usedBy(ctx.store.state, r).length },
  ],
  defaultSort: { key: 'size', dir: 'desc' },
  create: {
    label: 'New segment',
    intro: 'Segments are built from shop behaviour. The size is estimated from the last 30 days.',
    fields: [
      { key: 'name', label: 'Name', required: true, maxLength: 40 },
      { key: 'kind', label: 'Rule', type: 'select', required: true, options: RULES.map((r) => ({ value: r.kind, label: r.label })) },
      { key: 'n', label: 'N', type: 'number', required: true, min: 1, max: 5000, hint: 'Days, orders or dollars, depending on the rule.' },
    ],
    check: (v, c) => {
      const e = {};
      if (c.store.state.segments.some((g) => g.name.toLowerCase() === String(v.name).trim().toLowerCase())) e.name = 'Another segment has this name.';
      if (v.kind === 'checkout' && v.n > 30) e.n = 'Checkout activity is kept for 30 days.';
      if (v.kind === 'orders' && v.n > 50) e.n = 'Use 50 orders or fewer.';
      if (v.kind && v.n && segmentSize({ kind: v.kind, n: v.n }) === 0) e.n = 'No contacts match. Lower the number.';
      return e;
    },
    build: (v) => ({ name: v.name.trim(), kind: v.kind, n: v.n }),
    action: 'segment:create',
    toast: (r) => `${r.name}: about ${num(segmentSize({ kind: r.kind, n: r.n }))} contacts`,
  },
  detail: {
    title: (r) => r.name,
    fields: [
      { label: 'Rule', render: (r) => ruleText(r.rule) },
      { label: 'Contacts', render: (r) => num(segmentSize(r.rule)) },
      { label: 'SMS consent', render: (r) => `${num(smsReach(r.rule))} (${Math.round((smsReach(r.rule) / Math.max(1, segmentSize(r.rule))) * 100)}%)` },
      { label: 'Best send time', render: (r) => `${predicted(r).text} (simulated prediction)` },
      { label: 'Used by', render: (r, c) => usedBy(c.store.state, r).join(', ') || 'Not used' },
    ],
    actions: [{
      label: 'Delete segment',
      when: (r, c) => usedBy(c.store.state, r).length === 0,
      run: (r, c) => { c.confirmDialog(`Delete ${r.name}?`, 'Contacts stay in your list; only the segment goes.', 'Delete').then((ok) => { if (ok) { c.store.dispatch('segment:remove', { id: r.id }); c.toast(`${r.name} deleted`); } }); return true; },
    }],
    extra: (r, c) => (usedBy(c.store.state, r).length ? html`<p class="t-sm muted">In use, so it can't be deleted. Stop using it in flows and unsent campaigns first.</p>` : ''),
  },
});

const CAMPAIGN_TONES = { Sent: 'ok', Scheduled: 'info', Draft: 'muted' };
export const campaigns = (ctx) => ({
  collection: 'campaigns',
  label: 'campaign',
  labelPlural: 'campaigns',
  titleField: 'name',
  search: ['name', 'content'],
  searchPlaceholder: 'Name or subject',
  status: { key: 'status', tones: CAMPAIGN_TONES },
  summary: (rows, c) => { const sent = rows.filter((r) => r.status === 'Sent'); const n = sent.reduce((a, r) => a + r.sent, 0); const u = sent.reduce((a, r) => a + r.unsubs, 0); return html`<p class="t-sm">${sent.length} sent in the last 30 days to ${num(n)} contacts · unsubscribe rate <strong>${n ? ((u / n) * 100).toFixed(2) : '0.00'}%</strong></p>`; },
  columns: [
    { key: 'name', label: 'Campaign', render: (r) => html`<strong>${r.name}</strong><br><span class="t-xs muted">${r.content}</span>` },
    { key: 'channel', label: 'Channel' },
    { key: 'segment', label: 'Segment', render: (r, c) => segOf(c.store.state, r.segment)?.name || 'Deleted segment', sortValue: (r) => segOf(ctx.store.state, r.segment)?.name || '' },
    { key: 'status', label: 'Status' },
    { key: 'sendAt', label: 'Send', render: (r) => (r.sendAt ? fmt.dateTime(r.sendAt) : html`<span class="muted">Not set</span>`), sortValue: (r) => r.sendAt || '9' },
    { key: 'revenue', label: 'Revenue', align: 'r', render: (r) => html`<span class="num">${r.status === 'Sent' ? usd(r.revenue) : '—'}</span>` },
  ],
  filters: [{ key: 'channel', label: 'Channel', options: ['Email', 'SMS'] }, { key: 'status', label: 'Status', options: ['Draft', 'Scheduled', 'Sent'] }],
  defaultSort: { key: 'sendAt', dir: 'desc' },
  create: {
    label: 'New campaign',
    fields: [
      { key: 'name', label: 'Name', required: true, maxLength: 60 },
      { key: 'channel', label: 'Channel', type: 'select', required: true, options: ['Email', 'SMS'] },
      { key: 'segment', label: 'Send to', type: 'select', required: true, options: ctx.store.state.segments.map((g) => ({ value: g.id, label: `${g.name} (${num(segmentSize(g.rule))})` })) },
      { key: 'content', label: 'Subject line or SMS text', type: 'textarea', required: true, maxLength: 160, hint: 'An SMS must include an opt-out, such as "Reply STOP to opt out".' },
    ],
    check: (v, c) => {
      const e = {};
      const g = segOf(c.store.state, v.segment);
      if (v.channel === 'SMS' && g && smsReach(g.rule) === 0) e.segment = `No one in ${g.name} has given SMS consent. Choose another segment or send email.`;
      if (v.channel === 'SMS' && v.content && !/\bSTOP\b/i.test(v.content)) e.content = 'Add an opt-out, such as "Reply STOP to opt out".';
      if (v.channel === 'Email' && String(v.content).length > 80) e.content = 'Keep email subject lines to 80 characters.';
      return e;
    },
    build: (v) => ({ name: v.name.trim(), channel: v.channel, segment: v.segment, content: v.content.trim() }),
    action: 'campaign:create',
    toast: (r) => `${r.name} saved as a draft`,
  },
  detail: {
    title: (r) => r.name,
    fields: [
      { label: 'Channel', render: (r) => r.channel },
      { label: 'Subject or text', render: (r) => r.content },
      { label: 'Send to', render: (r, c) => { const g = segOf(c.store.state, r.segment); return g ? `${g.name}, ${num(audienceOf(c.store.state, r))} ${r.channel === 'SMS' ? 'with SMS consent' : 'contacts'}` : 'Deleted segment'; } },
      { label: 'Send', render: (r) => (r.sendAt ? fmt.dateTime(r.sendAt) : 'Not scheduled') },
      { label: 'Suggested time', render: (r, c) => { const g = segOf(c.store.state, r.segment); return r.status === 'Sent' || !g ? '—' : `${predicted(g).text} (simulated prediction from past opens)`; } },
      { label: 'Results', render: (r) => (r.status === 'Sent' ? `${num(r.sent)} sent${r.channel === 'Email' ? `, ${((r.opens / r.sent) * 100).toFixed(1)}% opened` : ''}, ${((r.clicks / r.sent) * 100).toFixed(1)}% clicked, ${usd(r.revenue)} revenue, ${r.unsubs} unsubscribed` : 'Not sent') },
    ],
    actions: [
      {
        label: 'Schedule at suggested time', primary: true,
        when: (r, c) => r.status === 'Draft' && !!segOf(c.store.state, r.segment),
        run: (r, c) => { const p = predicted(segOf(c.store.state, r.segment)); c.store.dispatch('campaign:set', { id: r.id, patch: { status: 'Scheduled', sendAt: p.at }, log: `${r.id}: ${r.name} scheduled for ${p.text}` }); },
        toast: (r) => `${r.name} scheduled`,
      },
      {
        label: 'Back to draft',
        when: (r) => r.status === 'Scheduled',
        run: (r, c) => { c.store.dispatch('campaign:set', { id: r.id, patch: { status: 'Draft' }, log: `${r.id}: ${r.name} unscheduled` }); },
        toast: (r) => `${r.name} is a draft again`,
      },
    ],
    extra: (r) => (r.status === 'Scheduled' ? html`<p class="sim-label">Simulated: no messages are sent from this demo.</p>` : ''),
  },
});

export const analytics = (ctx) => ({
  kpis: (s) => {
    const flows = s.flows.reduce((a, f) => a + liveRevenue(f), 0);
    const camps = s.campaigns.filter((c) => c.status === 'Sent');
    const cr = camps.reduce((a, c) => a + c.revenue, 0);
    const cart = s.flows.find((f) => f.name === 'Abandoned cart');
    const sent = camps.reduce((a, c) => a + c.sent, 0); const un = camps.reduce((a, c) => a + c.unsubs, 0);
    return [
      { label: 'Projected flow revenue, 30 days', value: usd(flows), note: `${s.flows.filter((f) => f.status === 'Live').length} live flows` },
      { label: 'Campaign revenue, 30 days', value: usd(cr), note: `${camps.length} campaigns sent` },
      { label: 'Abandoned carts recovered', value: cart.status === 'Live' ? `${(simulate(cart, cart.steps).rate * 100).toFixed(1)}%` : '0%', note: cart.status === 'Live' ? 'projected, live version' : 'flow is not live' },
      { label: 'Unsubscribe rate', value: `${sent ? ((un / sent) * 100).toFixed(2) : '0.00'}%`, note: 'campaigns, last 30 days' },
    ];
  },
  charts: (s) => {
    const fv = s.flows.map((f) => ({ label: f.name, value: Math.round(liveRevenue(f)), display: f.status === 'Live' ? usd(liveRevenue(f)) : f.status.toLowerCase() }));
    const cv = s.campaigns.filter((c) => c.status === 'Sent').map((c) => ({ label: `${c.id} ${c.channel}`, value: c.revenue, cls: c.channel === 'SMS' ? 'bar-2' : 'bar' }));
    return [
      { title: 'Projected revenue by flow, 30 days', note: 'live versions only', svg: hBarChart({ values: fv, width: 460, labelWidth: 120, title: `Projected flow revenue: ${fv.map((v) => `${v.label} ${v.display}`).join('; ')}` }) },
      { title: 'Revenue by sent campaign, $', note: 'campaign and channel', svg: barChart({ values: cv, width: 460, height: 220, title: `Campaign revenue: ${s.campaigns.filter((c) => c.status === 'Sent').map((c) => `${c.name} (${c.channel}) ${usd(c.revenue)}`).join('; ')}` }) },
    ];
  },
  below: (s) => html`<section class="panel" aria-labelledby="mm-perf-h"><div class="panel-head"><h2 class="h4" id="mm-perf-h">Flow performance, projected</h2></div>
    <div class="panel-body table-wrap"><table class="table cards"><thead><tr><th scope="col">Flow</th><th scope="col">Status</th><th scope="col" class="r">Contacts in</th><th scope="col" class="r">Orders</th><th scope="col" class="r">Revenue</th></tr></thead>
    <tbody>${s.flows.map((f) => { const m = simulate(f, f.steps); return html`<tr data-flow-row="${f.id}"><td data-label="Flow"><strong>${f.name}</strong></td><td data-label="Status">${f.status}</td><td data-label="Contacts in" class="r num">${num(f.entrants)}</td><td data-label="Orders" class="r num">${num(m.converted)} (${(m.rate * 100).toFixed(1)}%)</td><td data-label="Revenue" class="r num">${f.status === 'Live' ? usd(m.revenue) : html`<span class="muted">${usd(m.revenue)} if live</span>`}</td></tr>`; })}</tbody></table>
    <p class="t-xs muted" style="margin-top:.5rem">Modelled from each flow's published steps. Fictional data.</p></div></section>`,
  ctx,
});
