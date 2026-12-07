// Furrow module configs: Field map (map-ops) and Operations log (records-workspace).
import { html, fmt, raw } from '../../../assets/js/core/utils.js';
import { polyline } from '../../../assets/js/modules/map-ops.js';
import { FIELDS, YARD, field, machineOf, progress, position, route } from '../store.js';

const TONE = { Working: 'ok', Idle: 'warn', Workshop: 'danger' };
const active = (s) => s.jobs.filter((j) => j.status === 'In progress');

export const map = (ctx) => ({
  width: 800,
  height: 480,
  speed: 60,
  clockStart: 7 * 3600 + 40 * 60,
  ariaLabel: 'Farm map: fields and machines',
  listTitle: 'Machines',
  legend: html`<span><span class="fo-dot" data-tone="ok"></span> Working</span><span><span class="fo-dot" data-tone="warn"></span> Idle</span><span><span class="fo-dot" data-tone="danger"></span> Workshop</span>`,
  background: (c) => html`
    <rect width="800" height="480" class="fo-land"/>
    <path d="M0 236 C 120 228, 160 238, 190 232 S 470 222, 800 214" class="fo-lane"/>
    <path d="M460 0 C 470 120, 476 330, 470 480" class="fo-brook"/>
    ${FIELDS.map((f) => html`<g class="fo-field" data-field="${f.id}"><polygon points="${polyline(f.poly)}"/>
      <text x="${(f.box[0] + f.box[2]) / 2}" y="${(f.box[1] + f.box[3]) / 2}" text-anchor="middle" class="fo-fname">${f.name}</text>
      <text x="${(f.box[0] + f.box[2]) / 2}" y="${(f.box[1] + f.box[3]) / 2 + 15}" text-anchor="middle" class="fo-fmeta">${f.crop} · ${f.ha} ha</text></g>`)}
    <g class="fo-yard"><rect x="${YARD[0] - 34}" y="${YARD[1] - 22}" width="68" height="44" rx="3"/><text x="${YARD[0]}" y="${YARD[1] + 36}" text-anchor="middle" class="fo-fmeta">Yard</text></g>
    ${raw('')}`,
  routes: (s, _t, _c, selected) => active(s).map((j) => {
    const pts = route(field(j.field));
    return { points: pts, stroke: j.machine === selected ? 'var(--brand-primary)' : 'var(--brand-secondary)', width: j.machine === selected ? 2.5 : 1.5, dash: '5 5', opacity: j.machine === selected ? 0.9 : 0.45 };
  }),
  assets: (s) => s.machines.map((m, i) => {
    const job = active(s).find((j) => j.machine === m.id);
    const [x, y, heading] = job ? position(job) : [YARD[0] - 22 + (i % 3) * 22, YARD[1] - 10 + Math.floor(i / 3) * 20, undefined];
    return { id: m.id, label: `${m.id} · ${m.kind}`, short: m.id, x, y, heading, tone: TONE[m.state], status: job ? `${job.op} ${Math.round(progress(job) * 100)}%` : m.state, r: 8 };
  }),
  onSelect: (id, c) => c.store.dispatch('machine:select', { id }),
  panel: (a, c, s) => {
    const m = machineOf(s, a.id);
    const job = active(s).find((j) => j.machine === m.id);
    return html`<p class="t-sm muted">${m.model}</p>
      <dl class="kv" style="margin-top:.6rem"><dt>Operator</dt><dd>${m.operator || '—'}</dd><dt>Fuel</dt><dd><span class="num" style="${m.fuel < 20 ? 'color:var(--status-danger);font-weight:700' : ''}">${m.fuel}%</span></dd>
        <dt>Engine hours</dt><dd class="num">${fmt.num(m.hours, 1)}</dd>
        ${job ? html`<dt>Job</dt><dd>${job.id} · ${job.op} ${field(job.field).name}</dd><dt>Progress</dt><dd><span class="num">${Math.round(progress(job) * 100)}%</span> of ${field(job.field).ha} ha</dd>` : ''}
        ${m.note ? html`<dt>Note</dt><dd>${m.note}</dd>` : ''}</dl>
      ${m.state === 'Idle' && m.fuel < 20 ? html`<p class="disclaimer" style="margin-top:.6rem">Low fuel. Refuel before sending a job.</p>` : ''}
      ${m.id === 'TR-07' ? html`<p class="sim-label" style="margin-top:.6rem">Idle detection (simulated): engine running 47 min today with no work</p>` : ''}`;
  },
  panelActions: (a, c) => {
    const m = machineOf(c.store.state, a.id);
    return [
      { label: 'Telemetry', run: () => c.navigate('machines', m.id) },
      ...(m.state === 'Idle' && m.fuel >= 20 && c.persona !== 'Operator' ? [{ label: 'Send a job', primary: true, run: () => c.navigate('plans', m.id) }] : []),
    ];
  },
  ctx,
});

export const log = (ctx) => ({
  collection: 'log',
  label: 'operation',
  labelPlural: 'operations',
  titleField: 'id',
  search: ['id', 'product', 'operator', 'machine'],
  searchPlaceholder: 'Product, operator or machine',
  columns: [
    { key: 'date', label: 'Finished', format: 'dateTime', sortValue: (r) => r.date },
    { key: 'field', label: 'Field', render: (r) => html`<strong>${field(r.field).name}</strong><br><span class="t-xs muted">${field(r.field).crop}</span>`, sortValue: (r) => field(r.field).name },
    { key: 'op', label: 'Operation' },
    { key: 'product', label: 'Product and rate', render: (r) => (r.product ? html`${r.product}<br><span class="t-xs muted num">${r.rate} ${r.op === 'Spraying' ? 'l/ha' : 'kg/ha'}</span>` : '—'), sortable: false },
    { key: 'machine', label: 'Machine', render: (r) => html`<span class="num">${r.machine}</span><br><span class="t-xs muted">${r.operator}</span>` },
    { key: 'area', label: 'Area', align: 'r', render: (r) => html`<span class="num">${fmt.num(r.area, 1)} ha</span>`, sortValue: (r) => r.area },
    { key: 'overlap', label: 'Overlap', align: 'r', render: (r) => html`<span class="num" style="${r.overlap > 5 ? 'color:var(--status-danger);font-weight:700' : ''}">${fmt.num(r.overlap, 1)}%</span>`, sortValue: (r) => r.overlap },
  ],
  filters: [{ key: 'op', label: 'Operation' }, { key: 'field', label: 'Field', options: FIELDS.map((f) => f.id), optionLabel: (v) => field(v).name }],
  defaultSort: { key: 'date', dir: 'desc' },
  detail: {
    title: (r) => `${r.op} · ${field(r.field).name}`,
    fields: [
      { key: 'id', label: 'Record' },
      { key: 'date', label: 'Finished', format: 'dateTime' },
      { key: 'machine', label: 'Machine' },
      { key: 'operator', label: 'Operator' },
      { key: 'product', label: 'Product', render: (r) => r.product || '—' },
      { key: 'rate', label: 'Rate', render: (r) => (r.rate ? `${r.rate} ${r.op === 'Spraying' ? 'l/ha' : 'kg/ha'}` : '—') },
      { key: 'area', label: 'Area', render: (r) => `${r.area} ha` },
      { key: 'minutes', label: 'Time in field', render: (r) => `${Math.floor(r.minutes / 60)} h ${r.minutes % 60} min` },
      { key: 'overlap', label: 'Overlap', render: (r) => `${r.overlap}% (simulated detection)` },
    ],
  },
  ctx,
});
