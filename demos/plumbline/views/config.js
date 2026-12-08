// Plumbline module configs: Captures (records-workspace) with processing, Delays (pipeline) where Recovery planned needs a
// written plan, and Trades (analytics) comparing each subcontractor's actual progress with plan.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { hBarChart, barChart } from '../../../assets/js/core/chart.js';
import { FLOORS, ELEMENTS, STAGES, TRADES, cell, elementOf, delayTitle, latest } from '../store.js';

const allCells = (s) => FLOORS.flatMap((f) => ELEMENTS.map((e) => cell(s, f, e.key)));

export const captures = (ctx) => ({
  collection: 'captures',
  label: 'capture',
  labelPlural: 'captures',
  titleField: 'id',
  search: ['id', 'walker'],
  searchPlaceholder: 'Capture or walker',
  caption: 'Site capture sessions',
  columns: [
    { key: 'id', label: 'Capture', render: (c) => html`<span class="num"><strong>${c.id}</strong></span>` },
    { key: 'floor', label: 'Floor', render: (c) => `Level ${c.floor}`, sortValue: (c) => c.floor },
    { key: 'at', label: 'Captured', render: (c) => html`<span class="num">${fmt.dateShort(c.at)}</span><br><span class="t-xs muted">${fmt.ago(c.at)}</span>`, sortValue: (c) => new Date(c.at).getTime() },
    { key: 'photos', label: 'Photos', align: 'r', render: (c) => html`<span class="num">${c.photos.toLocaleString('en-US')}</span>` },
    { key: 'coverage', label: 'Coverage', align: 'r', render: (c) => html`<span class="num">${c.coverage}%</span>` },
    { key: 'walker', label: 'Walked by' },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: { Processed: 'ok', 'Ready to process': 'warn' } },
  filters: [{ key: 'floor', label: 'Floor', options: FLOORS.slice().reverse(), optionLabel: (f) => `Level ${f}` }, { key: 'status', label: 'Status', options: ['Ready to process', 'Processed'] }],
  defaultSort: { key: 'at', dir: 'desc' },
  summary: (rows) => {
    const waiting = rows.filter((c) => c.status === 'Ready to process');
    return waiting.length ? html`<p class="pl-waiting" data-waiting>${waiting.length} ${waiting.length === 1 ? 'capture is' : 'captures are'} waiting: ${waiting.map((c, i) => html`${i ? ', ' : ''}<a href="#/captures/${c.id}">${c.id}, Level ${c.floor}</a>`)}.</p>` : html`<p class="t-sm muted">Every capture is processed.</p>`;
  },
  detail: {
    title: (c) => `${c.id} · Level ${c.floor}`,
    fields: [
      { label: 'Captured', render: (c) => `${fmt.dateTime(c.at)} by ${c.walker}` },
      { label: 'Photos', render: (c) => `${c.photos.toLocaleString('en-US')} at ${c.coverage}% floor coverage` },
      { label: 'Status', render: (c) => c.status },
    ],
    extra: (c, cx) => {
      if (c.status !== 'Processed') return html`<p class="t-sm">Processing compares every photo with the model and the schedule. It reads completion for ${ELEMENTS.length} element types.</p><p class="t-xs muted">Simulated: the demo uses stored readings.</p>`;
      const isLatest = latest(cx.store.state, c.floor)?.id === c.id;
      return html`<table class="table pl-mini"><caption class="t-sm" style="text-align:left;font-weight:700">Measured completion${isLatest ? ', the floor\'s latest' : ''}</caption>
        <thead><tr><th scope="col">Element</th><th scope="col" class="r">Actual</th></tr></thead>
        <tbody>${ELEMENTS.map((e) => html`<tr><th scope="row">${e.name}</th><td class="r num">${c.measured[e.key]}%</td></tr>`)}</tbody></table>`;
    },
    actions: [{
      label: 'Process capture',
      primary: true,
      when: (c) => c.status === 'Ready to process',
      run: (c, cx) => {
        cx.store.dispatch('capture:process', { id: c.id });
        const worst = ELEMENTS.map((e) => cell(cx.store.state, c.floor, e.key)).sort((a, b) => b.gap - a.gap)[0];
        cx.toast(`Level ${c.floor} processed: ${elementOf(worst.key).name} ${worst.actual}% against ${worst.planned}% planned`);
        cx.navigate('floors', `${c.floor}:${worst.key}`);
        return true;
      },
    }],
  },
});

function recoveryDialog(r, to, ctx) {
  const fid = 'pl-rec';
  const f = [
    { key: 'recovery', label: 'Recovery plan', type: 'textarea', required: true, maxLength: 200, hint: 'What changes, who does it, from when.' },
    { key: 'recoverBy', label: 'Back on plan by', type: 'date', required: true },
  ];
  ctx.openDialog({
    title: `Recovery plan for ${r.id}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${delayTitle(r)}: ${r.gap} points behind, about ${r.slip} days at the planned rate.</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save and move</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('textarea')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        const errs = validate(f, v);
        if (v.recoverBy && new Date(`${v.recoverBy}T23:59`) < new Date()) errs.recoverBy = 'Choose a date from today on.';
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('delay:move', { id: r.id, to, recovery: v.recovery.trim(), recoverBy: new Date(`${v.recoverBy}T17:00`).toISOString() });
        dlg.close();
        ctx.toast(`${r.id} → ${to}`);
      });
    },
  });
}

export const delays = (ctx) => ({
  collection: 'delays',
  stages: STAGES,
  ariaLabel: 'Delays by stage',
  label: 'delay',
  titleOf: (r) => `${r.id} · ${delayTitle(r)}`,
  meta: (r) => html`<span class="num">${r.gap} pts behind</span> · ${r.stage === 'Resolved' ? 'closed' : html`<span class="num">${r.slip} days</span> slip`}<br>${elementOf(r.element).trade}${r.recovery && r.stage !== 'Resolved' ? html`<br>Recover by ${fmt.dateShort(r.recoverBy)}` : ''}`,
  laneTotal: (cards) => (cards.length && cards[0].stage !== 'Resolved' ? `${cards.reduce((a, r) => a + r.slip, 0)} days slip` : ''),
  header: (list) => html`<p class="t-sm" style="margin-bottom:.6rem" data-delay-sum>${list.filter((r) => r.stage !== 'Resolved').length} open delays. A delay moves to Recovery planned only with a written plan and a date.</p>`,
  // a resolved delay is closed: re-flag the element by raising a new delay from the floor heatmap (Batch 3 review)
  guard: (r) => (r.stage === 'Resolved' ? `${r.id} is resolved. Raise a new delay from Floors if the work slips again.` : null),
  onMove: (r, from, to, cx) => {
    if (to === 'Recovery planned' && !r.recovery) { recoveryDialog(r, to, cx); return false; }
    cx.store.dispatch('delay:move', { id: r.id, to });
    return undefined;
  },
  detail: (r) => html`<dl class="kv">
    <dt>Trade</dt><dd>${elementOf(r.element).trade}</dd>
    <dt>Gap when raised</dt><dd>${r.gap} points behind plan</dd>
    <dt>Forecast slip</dt><dd>${r.slip} days at the planned rate</dd>
    <dt>Raised</dt><dd>${fmt.dateShort(r.raisedAt)}</dd>
    <dt>Recovery plan</dt><dd>${r.recovery || 'None yet. Moving to Recovery planned asks for one.'}${r.recoverBy ? html`<br><span class="t-xs muted">back on plan by ${fmt.dateShort(r.recoverBy)}</span>` : ''}</dd>
    <dt>Note</dt><dd>${r.note || '—'}</dd></dl>
    <p class="t-sm" style="margin-top:1rem"><a href="#/floors/${r.floor}:${r.element}">Show on the floors heatmap</a></p>`,
  ctx,
});

export const trades = (ctx) => ({
  kpis: (s) => {
    const cells = allCells(s).filter((c) => c.status !== 'Not started' || c.planned > 0);
    const p = Math.round(cells.reduce((a, c) => a + c.planned, 0) / cells.length);
    const a = Math.round(cells.reduce((x, c) => x + c.actual, 0) / cells.length);
    const behind = allCells(s).filter((c) => c.status === 'Behind');
    const open = s.delays.filter((d) => d.stage !== 'Resolved');
    const worst = open.slice().sort((x, y) => y.slip - x.slip)[0];
    return [
      { label: 'Building progress', value: `${a}%`, delta: `${p - a} pts behind plan`, deltaDir: 'down', good: p - a <= 3, note: `${p}% planned, started work only` },
      { label: 'Cells behind', value: String(behind.length), note: behind.map((c) => `L${c.floor} ${elementOf(c.key).name}`).join(', ') || 'none', tone: behind.length ? 'danger' : '' },
      { label: 'Open delays', value: String(open.length), note: `${open.filter((d) => d.stage === 'Recovery planned').length} with a recovery plan` },
      { label: 'Longest forecast slip', value: worst ? `${worst.slip} days` : 'none', note: worst ? delayTitle(worst) : '', tone: worst && worst.slip >= 10 ? 'danger' : '' },
    ];
  },
  charts: (s) => {
    const rows = TRADES.map((t) => {
      const cs = allCells(s).filter((c) => elementOf(c.key).trade === t && c.planned > 0);
      return { label: t, value: cs.length ? Math.max(0, Math.round(cs.reduce((a, c) => a + c.gap, 0) / cs.length * 10) / 10) : 0 };
    }).sort((a, b) => b.value - a.value);
    const st = ['Done', 'On track', 'Slight lag', 'Behind', 'Not started'];
    const counts = st.map((x) => ({ label: x, value: allCells(s).filter((c) => c.status === x).length, cls: `pl-bar-${x.replace(' ', '-').toLowerCase()}` }));
    return [
      { title: 'Average points behind plan, by trade', note: 'floors where the work has started', svg: hBarChart({ values: rows, labelWidth: 170, width: 460, title: `Average points behind plan by trade: ${rows.map((r) => `${r.label} ${r.value}`).join('; ')}` }) },
      { title: 'Floor and element cells by status', note: `${FLOORS.length} floors × ${ELEMENTS.length} elements`, svg: barChart({ values: counts, width: 460, height: 220, title: `Cells by status: ${counts.map((c) => `${c.label} ${c.value}`).join('; ')}` }) },
    ];
  },
  below: (s) => html`<section class="panel" aria-labelledby="pl-tr-h"><div class="panel-head"><h2 class="h4" id="pl-tr-h">Weekly trade report</h2><span class="t-xs muted">from the latest capture on each floor</span></div>
    <div class="table-wrap"><table class="table cards" data-trade-table><caption class="sr-only">Progress per subcontractor</caption>
      <thead><tr><th scope="col">Trade</th><th scope="col">Element</th><th scope="col" class="r">Floors done</th><th scope="col" class="r">Planned</th><th scope="col" class="r">Actual</th><th scope="col">Floors behind</th><th scope="col" class="r">Open delays</th></tr></thead>
      <tbody>${ELEMENTS.map((e) => {
        const cs = FLOORS.map((f) => cell(s, f, e.key));
        const p = Math.round(cs.reduce((a, c) => a + c.planned, 0) / cs.length); const a = Math.round(cs.reduce((x, c) => x + c.actual, 0) / cs.length);
        const late = cs.filter((c) => c.status === 'Behind' || c.status === 'Slight lag');
        return html`<tr data-trade-row="${e.key}"><td data-label="Trade"><strong>${e.trade}</strong></td><td data-label="Element">${e.name}</td><td class="r num" data-label="Floors done">${cs.filter((c) => c.status === 'Done').length} of ${FLOORS.length}</td>
          <td class="r num" data-label="Planned">${p}%</td><td class="r num" data-label="Actual">${a}%</td>
          <td data-label="Floors behind">${late.length ? late.map((c, i) => html`${i ? ', ' : ''}<a href="#/floors/${c.floor}:${c.key}">L${c.floor}</a>`) : html`<span class="muted">none</span>`}</td>
          <td class="r num" data-label="Open delays">${s.delays.filter((d) => d.element === e.key && d.stage !== 'Resolved').length}</td></tr>`;
      })}</tbody></table></div></section>`,
  ctx,
});
