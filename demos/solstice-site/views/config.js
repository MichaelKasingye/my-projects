// Solstice Site module configs: Options (records-workspace) compares saved massings on floor area, sun, noise and wind;
// Report (analytics) summarises the working massing against Option A, the shortlisted baseline.
import { html } from '../../../assets/js/core/utils.js';
import { lineChart, hBarChart, barChart } from '../../../assets/js/core/chart.js';
import { plan, legend } from '../plan.js';
import { metrics, sunHours, noise, wind, MONTH_DECL, WIND_CLASSES, TARGET, ROAD, gfaOf } from '../analysis.js';
import { working, m2, hrs, pct } from '../store.js';

const M = (o) => metrics(o.blocks);
const tones = { Shortlisted: 'ok', Draft: 'info', Rejected: 'neutral' };
const best = (list, f, dir = 1) => list.slice().sort((a, b) => dir * (f(M(b)) - f(M(a))))[0];

export const options = (ctx) => ({
  collection: 'options',
  label: 'option',
  labelPlural: 'options',
  titleField: 'name',
  search: ['name', 'title', 'note'],
  searchPlaceholder: 'Option or description',
  caption: 'Saved massing options compared',
  summary: (rows) => {
    const live = rows.filter((o) => o.status !== 'Rejected');
    if (!live.length) return '';
    const items = [
      ['Most floor area', best(live, (m) => m.gfa), (m) => m2(m.gfa)],
      ['Most sun, 21 March', best(live, (m) => m.sunShare), (m) => `${pct(m.sunShare)} with ${TARGET.hours} h+`],
      ['Quietest facades', best(live, (m) => m.noise, -1), (m) => `${pct(m.noise)} over 65 dB`],
      ['Calmest ground', best(live, (m) => m.sitting), (m) => `${pct(m.sitting)} fit for sitting`],
    ];
    return html`<div class="ss-best" data-best>${items.map(([l, o, f]) => html`<div><span class="label">${l}</span><strong>${o.name}</strong><span class="t-xs muted num">${f(M(o))}</span></div>`)}</div>
      ${rows.length > live.length ? html`<p class="t-xs muted" style="margin-top:.5rem">Rejected options are left out of the best-on-each-measure cards.</p>` : ''}`;
  },
  columns: [
    { key: 'name', label: 'Option', render: (o) => html`<div><strong>${o.name}</strong><br><span class="t-xs muted">${o.title}</span></div>`, sortValue: (o) => o.name },
    { key: 'gfa', label: 'Floor area', align: 'r', render: (o) => html`<span class="num">${m2(M(o).gfa)}</span>`, sortValue: (o) => M(o).gfa },
    { key: 'sun', label: 'Sun, 21 March', align: 'r', render: (o) => html`<div class="num">${hrs(M(o).sunAvg)}<br><span class="t-xs ${M(o).sunShare >= TARGET.share ? 'muted' : 'ss-miss'}">${pct(M(o).sunShare)} with ${TARGET.hours} h+</span></div>`, sortValue: (o) => M(o).sunShare },
    { key: 'noise', label: 'Facade over 65 dB', align: 'r', render: (o) => html`<span class="num">${pct(M(o).noise)}</span>`, sortValue: (o) => M(o).noise },
    { key: 'wind', label: 'Fit for sitting', align: 'r', render: (o) => html`<span class="num">${pct(M(o).sitting)}</span>`, sortValue: (o) => M(o).sitting },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones },
  filters: [{ key: 'status', label: 'Status', options: ['Shortlisted', 'Draft', 'Rejected'] }],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (o) => `${o.name} · ${o.title}`,
    fields: [
      { label: 'Floor area', render: (o) => html`<span class="num">${m2(M(o).gfa)}</span>` },
      { label: 'Plot ratio', render: (o) => html`<span class="num">${M(o).plotRatio.toFixed(2)}</span>` },
      { label: 'Blocks', render: (o) => html`${o.blocks.map((b, i) => html`${i ? html`<br>` : ''}${b.name}: ${b.storeys} storeys, ${m2(gfaOf(b))}`)}` },
      { label: 'Saved', render: (o) => html`${o.by}` },
      { label: 'Note', render: (o) => o.note || '—' },
    ],
    extra: (o) => {
      const a = M(o); const w = metrics(working(ctx.store.state).steps);
      const row = (l, x, y, f, higherBetter) => html`<tr><th scope="row">${l}</th><td class="r num">${f(x)}</td><td class="r num">${f(y)}</td>
        <td class="r num" data-tone="${x === y ? '' : (x > y) === higherBetter ? 'ok' : 'warn'}">${x === y ? 'same' : `${x > y ? '+' : '−'}${f(Math.abs(x - y))}`}</td></tr>`;
      return html`${plan({ blocks: o.blocks, compact: true, title: `Site plan of ${o.name}` })}
        <table class="table ss-cmp" data-compare><caption class="t-sm">${o.name} against the working massing</caption>
          <thead><tr><th scope="col">Measure</th><th scope="col" class="r">${o.name}</th><th scope="col" class="r">Working</th><th scope="col" class="r">Difference</th></tr></thead>
          <tbody>${row('Floor area', a.gfa, w.gfa, m2, true)}${row('Open space with 2 h+ sun', Math.round(a.sunShare), Math.round(w.sunShare), pct, true)}
            ${row('Facade over 65 dB', Math.round(a.noise), Math.round(w.noise), pct, false)}${row('Ground fit for sitting', Math.round(a.sitting), Math.round(w.sitting), pct, true)}</tbody></table>`;
    },
    actions: [
      {
        label: 'Load into massing',
        run: async (o, c) => {
          if (!(await c.confirmDialog(`Load ${o.name}`, `The working massing is replaced by ${o.name}'s blocks. Save the working massing first if you want to keep it.`, 'Load'))) return false;
          c.store.dispatch('option:load', { id: o.id });
          c.toast(`${o.name} loaded`);
          c.navigate('massing');
          return true;
        },
      },
      { label: 'Shortlist', primary: true, when: (o) => o.status !== 'Shortlisted', run: (o, c) => c.store.dispatch('option:status', { id: o.id, status: 'Shortlisted' }), toast: (o) => `${o.name} shortlisted` },
      { label: 'Reject', when: (o) => o.status !== 'Rejected', run: (o, c) => c.store.dispatch('option:status', { id: o.id, status: 'Rejected' }), toast: (o) => `${o.name} rejected` },
    ],
  },
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const report = (ctx) => ({
  kpis: (s) => {
    const blocks = working(s).steps;
    const m = metrics(blocks);
    const base = s.options.find((o) => o.id === 'OPT-A');
    const b = base ? metrics(base.blocks) : null;
    const d = (x, y, f) => (!b ? '' : x === y ? 'same as Option A' : `${x > y ? '+' : '−'}${f(Math.abs(x - y))} vs Option A`);
    return [
      { label: 'Floor area', value: m2(m.gfa), delta: d(m.gfa, b?.gfa, m2), deltaDir: b && m.gfa >= b.gfa ? 'up' : 'down', note: `plot ratio ${m.plotRatio.toFixed(2)}` },
      { label: 'Sun on open space, 21 March', value: pct(m.sunShare), note: `with ${TARGET.hours} h or more · target ${TARGET.share}% · average ${hrs(m.sunAvg)}`, tone: m.sunShare >= TARGET.share ? '' : 'danger', delta: d(Math.round(m.sunShare), Math.round(b?.sunShare), (v) => `${v} pts`), deltaDir: b && m.sunShare >= b.sunShare ? 'up' : 'down' },
      { label: 'Facade over 65 dB', value: pct(m.noise), note: `from ${ROAD.name}`, delta: d(Math.round(m.noise), Math.round(b?.noise), (v) => `${v} pts`), deltaDir: b && m.noise > b.noise ? 'up' : 'down', good: b ? m.noise <= b.noise : true },
      { label: 'Ground fit for sitting', value: pct(m.sitting), note: 'wind comfort on open space', delta: d(Math.round(m.sitting), Math.round(b?.sitting), (v) => `${v} pts`), deltaDir: b && m.sitting >= b.sitting ? 'up' : 'down' },
    ];
  },
  charts: (s) => {
    const blocks = working(s).steps;
    const base = s.options.find((o) => o.id === 'OPT-A');
    const yr = (bl) => MONTH_DECL.map((dc) => Number(sunHours(bl, dc).avg.toFixed(1)));
    const wv = yr(blocks); const av = base ? yr(base.blocks) : [];
    const n = noise(blocks).per.map((p) => ({ label: p.name.replace(/,.*$/, ''), value: Math.round(p.share) }));
    const w = wind(blocks);
    return [
      { title: 'Average sun on open space by month, hours', note: base ? 'working (solid), Option A (dashed)' : 'working massing',
        svg: lineChart({ series: [{ values: wv, label: 'Working massing' }, ...(base ? [{ values: av, label: 'Option A', cls: 'series-2 ss-dash' }] : [])], labels: MONTHS, min: 0, width: 420, height: 200,
          title: `Average hours of direct sun on the open space on the 21st of each month. Working massing: ${wv.map((x, i) => `${MONTHS[i]} ${x}`).join(', ')}.${base ? ` Option A: ${av.map((x, i) => `${MONTHS[i]} ${x}`).join(', ')}.` : ''}` }) },
      { title: 'Facade area over 65 dB by block, %', note: `road noise from ${ROAD.name}`, svg: hBarChart({ values: n, labelWidth: 90, width: 420, title: `Share of each block's facade over 65 dB: ${n.map((x) => `${x.label} ${x.value}%`).join('; ')}` }) },
      { title: 'Wind comfort on open space', note: 'share of ground, by use it suits', svg: barChart({ values: WIND_CLASSES.map((l, i) => ({ label: l, value: Math.round((w.counts[i] / w.points.length) * 100), cls: `ss-w${i}` })), title: `Ground-level wind comfort: ${WIND_CLASSES.map((l, i) => `${l} ${Math.round((w.counts[i] / w.points.length) * 100)}%`).join('; ')}`, width: 420, height: 200 }) },
    ];
  },
  below: (s) => {
    const blocks = working(s).steps;
    return html`<section class="panel" aria-labelledby="ss-wind-h"><div class="panel-head"><h2 class="h4" id="ss-wind-h">Wind comfort map</h2><span class="t-xs muted">blocks over 16 m bring faster wind down to the ground</span></div>
      <div class="panel-body ss-windmap">${plan({ blocks, compact: true, title: 'Wind comfort across the open space', heat: { ...wind(blocks), kind: 'wind' } })}${legend('wind')}</div></section>
      <p class="t-xs muted" style="margin-top:var(--gap)">Simulated analysis: fast approximations for early design, not a consultant's assessment. Sun: box shadows every 15 minutes. Noise: ${ROAD.name} at ${ROAD.db} dB at 10 m, 3 dB less per doubling of distance. Wind: an empirical rule for tall blocks, no wind tunnel.</p>`;
  },
  ctx,
});
