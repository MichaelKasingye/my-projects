// Canopy Index module configs: Scouting (records-workspace) and Forecast (analytics).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { REGIONS, OFFICERS, plotOf, region, regionForecast, deviation, health } from '../store.js';
import { recordFinding } from './scout-dialog.js';

// The Field officer persona is played as the first officer.
const ME = OFFICERS[0];

export const scouting = (ctx) => ({
  collection: 'tasks',
  label: 'task',
  labelPlural: 'tasks',
  titleField: 'id',
  search: ['id', 'plot', 'officer', 'finding'],
  searchPlaceholder: 'Task, plot, officer or finding',
  filterFn: (r, c) => c.persona !== 'Field officer' || r.officer === ME,
  columns: [
    { key: 'id', label: 'Task', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'plot', label: 'Plot', render: (r) => { const p = plotOf(ctx.store.state, r.plot); return html`<div><strong class="num">${r.plot}</strong><br><span class="t-xs muted">${region(p.region).name} · ${p.crop}</span></div>`; } },
    { key: 'officer', label: 'Officer' },
    { key: 'due', label: 'Visit by', format: 'dateShort', sortValue: (r) => r.due },
    { key: 'status', label: 'Status', render: (r) => html`<span class="chip" data-tone="${r.status === 'Done' ? 'ok' : 'info'}">${r.status}</span>` },
    { key: 'finding', label: 'Finding', render: (r) => (r.finding ? html`<div>${r.finding}${r.finding !== 'No issue found' ? html`<br><span class="t-xs muted">${r.severity}, ${r.affected}% of plot</span>` : ''}</div>` : '—') },
  ],
  filters: [{ key: 'status', label: 'Status' }, { key: 'officer', label: 'Officer' }],
  defaultSort: { key: 'due', dir: 'asc' },
  detail: {
    title: (r) => `${r.id} · ${r.plot}`,
    fields: [
      { key: 'reason', label: 'What to check' },
      { key: 'officer', label: 'Officer' },
      { key: 'due', label: 'Visit by', format: 'date' },
      { key: 'status', label: 'Status' },
      { key: 'plot', label: 'Plot index', render: (r) => { const p = plotOf(ctx.store.state, r.plot); return `${p.readings[p.readings.length - 1].toFixed(2)}, ${deviation(p).toFixed(2)} against the curve (${health(p)})`; } },
      { key: 'finding', label: 'Finding', render: (r) => (r.finding ? `${r.finding}${r.finding !== 'No issue found' ? `, ${r.severity.toLowerCase()}, ${r.affected}% of plot` : ''}` : 'Not visited yet') },
    ],
    extra: (r, c) => (r.status === 'Open' && c.persona === 'Agronomist' ? html`<p class="t-xs muted" style="margin-top:.5rem">Field officers record findings. You can also record one for them.</p>` : ''),
    actions: [
      { label: 'Record finding', primary: true, when: (r) => r.status === 'Open', run: (r, c) => setTimeout(() => recordFinding(c, r), 0) },
      { label: 'Open plot trend', when: () => true, run: (r, c) => c.navigate('trend', r.plot) },
    ],
  },
  ctx,
});

const t1 = (n) => `${fmt.num(n, 0)} t`;

export const forecast = (ctx) => ({
  kpis: (s) => {
    const all = REGIONS.map((g) => regionForecast(s, g.id));
    const total = all.reduce((a, f) => a + f.tonnes, 0);
    const last = REGIONS.reduce((a, g) => a + s.lastWeek[g.id], 0);
    const flagged = s.plots.filter((p) => health(p) !== 'Healthy').length;
    const open = s.tasks.filter((t) => t.status === 'Open').length;
    return [
      { label: 'Season forecast', value: t1(total), delta: `${total - last >= 0 ? '+' : '−'}${fmt.num(Math.abs(total - last), 0)} t vs last week`, deltaDir: total >= last ? 'up' : 'down' },
      { label: 'Plots monitored', value: fmt.num(s.plots.length), note: `${fmt.num(all.reduce((a, f) => a + f.ha, 0), 0)} ha` },
      { label: 'Flagged plots', value: String(flagged), tone: flagged ? 'warn' : '' , note: `${s.plots.filter((p) => p.finding).length} scouted` },
      { label: 'Open scouting tasks', value: String(open) },
    ];
  },
  charts: (s) => {
    const rows = REGIONS.map((g) => ({ label: g.name, value: Math.round(regionForecast(s, g.id).tonnes) }));
    const prev = REGIONS.map((g) => ({ label: g.name, value: Math.round(s.lastWeek[g.id]) }));
    return [
      { title: 'Forecast by region, tonnes', note: 'this week', svg: barChart({ values: rows, title: `Forecast by region: ${rows.map((r) => `${r.label} ${r.value} t`).join('; ')}`, width: 380, height: 200 }) },
      { title: 'Last week, tonnes', note: 'before this week’s readings', svg: hBarChart({ values: prev, title: `Last week's forecast: ${prev.map((r) => `${r.label} ${r.value} t`).join('; ')}`, labelWidth: 96, width: 380 }) },
    ];
  },
  below: (s) => html`<div class="grid gap-4 ci-below">
    <section class="panel" aria-labelledby="ci-reg-h"><div class="panel-head"><h2 class="h4" id="ci-reg-h">Regions</h2><span class="sim-label">Simulated yield model</span></div>
      <div class="table-wrap"><table class="table" data-forecast><thead><tr><th scope="col">Region</th><th scope="col">Crop</th><th scope="col" class="r">Forecast</th><th scope="col" class="r">Range</th><th scope="col" class="r">Change</th></tr></thead>
        <tbody>${REGIONS.map((g) => { const f = regionForecast(s, g.id); const d = f.tonnes - s.lastWeek[g.id]; return html`<tr data-region-row="${g.id}"><td><strong>${g.name}</strong></td><td>${g.crop}</td>
          <td class="r num" data-tonnes>${fmt.num(f.tonnes, 1)} t</td><td class="r num">±${Math.round(f.band * 100)}%</td><td class="r num" style="${d < 0 ? 'color:var(--status-danger)' : ''}">${d >= 0 ? '+' : '−'}${fmt.num(Math.abs(d), 1)} t</td></tr>`; })}</tbody></table></div></section>
    <section class="panel" aria-labelledby="ci-adj-h"><div class="panel-head"><h2 class="h4" id="ci-adj-h">Adjustments from scouting</h2></div>
      <div class="panel-body">${s.lastAdjustment ? html`<p data-adjustment><strong>${s.lastAdjustment.plot}</strong>: ${s.lastAdjustment.finding.toLowerCase()}${s.lastAdjustment.finding !== 'No issue found' ? `, ${s.lastAdjustment.severity.toLowerCase()}` : ''}. ${region(s.lastAdjustment.region).name} forecast <span class="num">${s.lastAdjustment.delta >= 0 ? '+' : '−'}${fmt.num(Math.abs(s.lastAdjustment.delta), 1)} t</span>, range narrowed.</p>`
        : html`<p class="t-sm muted">No findings recorded this week. Findings from scouting adjust the plot's yield and narrow the range.</p>`}
        <p class="t-xs muted" style="margin-top:.6rem">Range widens by 2 points for each flagged plot not yet scouted.</p></div></section>
  </div>`,
  ctx,
});
