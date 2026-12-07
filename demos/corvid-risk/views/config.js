// Corvid module configs: Alerts (records-workspace), Cases (pipeline), Impact (analytics).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { STAGES, KINDS, entity, alertOf, claimsFor } from '../store.js';

const money = (v) => fmt.money(v, 'USD', 0);
const TONES = { New: 'danger', Review: 'warn', 'In case': 'info', Cleared: 'ok', 'Confirmed fraud': 'danger', Closed: '' };
const topLink = (r, s) => [...r.links].sort((a, b) => claimsFor(s, b).length - claimsFor(s, a).length)[0];

export const alerts = (ctx) => ({
  collection: 'alerts',
  label: 'alert',
  labelPlural: 'alerts',
  titleField: 'id',
  search: ['id', 'claimant', 'type'],
  searchPlaceholder: 'Claim, claimant or type',
  columns: [
    { key: 'id', label: 'Claim', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'score', label: 'Score', render: (r) => html`<span class="cr-scorebar" data-band="${r.score >= 80 ? 'high' : r.score >= 60 ? 'mid' : 'low'}"><span class="num">${r.score}</span><span class="meter"><span style="width:${r.score}%"></span></span></span>`, sortValue: (r) => r.score },
    { key: 'claimant', label: 'Claimant', render: (r) => html`<strong>${r.claimant}</strong><br><span class="t-xs muted">${r.type}</span>` },
    { key: 'reason', label: 'Top reason', render: (r) => r.reasons[0].text, sortable: false },
    { key: 'amount', label: 'Claimed', align: 'r', format: 'money' },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'status', label: 'Status', options: ['New', 'Review', 'In case', 'Confirmed fraud', 'Cleared', 'Closed'] }],
  defaultSort: { key: 'score', dir: 'desc' },
  detail: {
    title: (r) => `${r.id} · score ${r.score}`,
    fields: [
      { key: 'claimant', label: 'Claimant' },
      { key: 'type', label: 'Loss' },
      { key: 'amount', label: 'Claimed', format: 'money' },
      { key: 'lossDate', label: 'Loss date', format: 'date' },
      { key: 'reported', label: 'Reported', format: 'date' },
      { key: 'caseId', label: 'Case', render: (r) => r.caseId || '—' },
    ],
    extra: (r) => {
      const s = ctx.store.state;
      return html`<h3 class="h4" style="margin-bottom:.4rem">Why it scored ${r.score}</h3>
        <ol class="cr-reasons" data-reasons>${r.reasons.map((x) => html`<li><span>${x.text}</span><span class="num">+${x.weight}</span></li>`)}
          ${r.score - r.reasons.reduce((a, x) => a + x.weight, 0) > 0 ? html`<li class="cr-base"><span>Base score and smaller signals</span><span class="num">+${r.score - r.reasons.reduce((a, x) => a + x.weight, 0)}</span></li>` : ''}</ol>
        <p class="sim-label" style="margin-top:.4rem">Risk score and reasons are simulated</p>
        <h3 class="h4" style="margin:1rem 0 .4rem">Linked entities</h3>
        <ul class="cr-links">${r.links.map((id) => html`<li><a href="#/graph/${id}">${KINDS[entity(id).kind]}: ${entity(id).label}</a><span class="t-xs muted">${claimsFor(s, id).length} claims</span></li>`)}</ul>`;
    },
    onOpen: (r, _d, c) => c.store.dispatch('alert:open', { id: r.id }),
    actions: [
      { label: 'Open in link graph', primary: true, run: (r, c) => c.navigate('graph', topLink(r, c.store.state)) },
      { label: 'Clear as false positive', when: (r) => ['New', 'Review'].includes(r.status), run: (r, c) => c.store.dispatch('alert:clear', { id: r.id }), toast: (r) => `${r.id} cleared` },
    ],
  },
  ctx,
});

export const cases = (ctx) => ({
  collection: 'cases',
  stages: STAGES,
  label: 'case',
  ariaLabel: 'Investigation cases',
  titleOf: (r) => `${r.id} · ${r.title}`,
  meta: (r) => html`<span class="num">${money(r.exposure)}</span> exposure${r.alerts.length ? ` · ${r.alerts.length} claims` : ''}<br>Opened ${fmt.date(r.opened)}`,
  laneTotal: (cards) => money(cards.reduce((a, r) => a + r.exposure, 0)),
  onMove: (r, _from, to, c) => c.store.dispatch('case:move', { id: r.id, to }),
  detail: (r, c) => html`<dl class="kv"><dt>Exposure</dt><dd class="num">${money(r.exposure)}</dd><dt>Opened</dt><dd>${fmt.date(r.opened)}</dd>
      ${r.focus ? html`<dt>Linked by</dt><dd><a href="#/graph/${r.focus}">${entity(r.focus).label}</a></dd>` : ''}</dl>
    ${r.alerts.length ? html`<h3 class="h4" style="margin:1rem 0 .4rem">Claims</h3><ul class="cr-links">${r.alerts.map((i) => { const x = alertOf(c.store.state, i); return html`<li><span><span class="num">${x.id}</span> ${x.claimant}</span><span class="t-xs muted">${money(x.amount)} · ${x.status}</span></li>`; })}</ul>` : ''}
    <h3 class="h4" style="margin:1rem 0 .4rem">Notes</h3><ul class="cr-notes">${r.notes.map((n) => html`<li class="t-sm">${n}</li>`)}</ul>
    <p class="t-xs muted" style="margin-top:.75rem">Closing as confirmed or cleared updates every claim in the case and feeds the score model (simulated).</p>`,
  ctx,
});

export const impact = (ctx) => ({
  kpis: (s) => {
    const conf = s.history.confirmed + s.cases.filter((c) => c.stage === 'Closed – confirmed').reduce((a, c) => a + Math.max(1, c.alerts.length), 0);
    const clr = s.history.cleared + s.cases.filter((c) => c.stage === 'Closed – cleared').reduce((a, c) => a + Math.max(1, c.alerts.length), 0) + s.alerts.filter((x) => x.status === 'Cleared').length;
    const prevented = s.history.prevented + s.cases.filter((c) => c.stage === 'Closed – confirmed').reduce((a, c) => a + c.exposure, 0);
    const open = s.cases.filter((c) => !c.stage.startsWith('Closed'));
    return [
      { label: 'Alert precision', value: `${Math.round((conf / (conf + clr)) * 100)}%`, note: `${conf} confirmed of ${conf + clr} decided` },
      { label: 'Leakage prevented, quarter', value: fmt.money(prevented / 1e6, 'USD', 2).replace(/$/, ' M'), good: true },
      { label: 'Open cases', value: String(open.length), note: money(open.reduce((a, c) => a + c.exposure, 0)) },
      { label: 'Alerts awaiting review', value: String(s.alerts.filter((x) => ['New', 'Review'].includes(x.status)).length), tone: 'warn' },
    ];
  },
  charts: (s) => {
    const bands = [['40–59', 40, 59], ['60–79', 60, 79], ['80–100', 80, 100]].map(([label, lo, hi]) => ({ label, value: s.alerts.filter((x) => x.score >= lo && x.score <= hi && ['New', 'Review'].includes(x.status)).length }));
    const stages = STAGES.map((st) => ({ label: st.replace('Closed – c', 'C'), value: s.cases.filter((c) => c.stage === st).length }));
    return [
      { title: 'Alerts by score band', note: 'current queue', svg: barChart({ values: bands, title: `Alerts by score band: ${bands.map((b) => `${b.label} ${b.value}`).join('; ')}`, width: 380, height: 200 }) },
      { title: 'Cases by stage', note: 'all cases', svg: hBarChart({ values: stages, title: `Cases by stage: ${stages.map((b) => `${b.label} ${b.value}`).join('; ')}`, labelWidth: 100, width: 380 }) },
    ];
  },
  ctx,
});
