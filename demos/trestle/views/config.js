// Trestle module configs: Project home (analytics), RFIs and Daily logs (records-workspace), Submittals (pipeline).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { hBarChart, barChart } from '../../../assets/js/core/chart.js';
import { PROJECT, CODES, COURT, codeOf, overdue, daysLate, budget, usd, usdK, usdM } from '../store.js';

const isPM = (c) => c.persona === 'Project manager';
const dShort = (v) => fmt.dateShort(v);

export const home = (ctx) => ({
  kpis: (s) => {
    const b = budget(s);
    const open = s.rfis.filter((r) => r.status === 'Open');
    const late = open.filter(overdue);
    const review = s.submittals.filter((x) => ['Submitted', 'Under review'].includes(x.stage));
    return [
      { label: 'Schedule', value: `Day ${PROJECT.today}`, note: `of ${PROJECT.days} · ${PROJECT.behind} days behind`, tone: PROJECT.behind > 0 ? 'warn' : '' },
      { label: 'Open RFIs', value: String(open.length), delta: late.length ? `${late.length} overdue` : 'none overdue', deltaDir: late.length ? 'down' : 'up', good: !late.length },
      { label: 'Submittals in review', value: String(review.length), note: `${s.submittals.filter((x) => x.stage === 'Revise and resubmit').length} to resubmit` },
      { label: 'Forecast at completion', value: usdM(b.forecast), delta: `${usd(b.forecast - b.revised)} vs revised budget`, deltaDir: b.forecast > b.revised ? 'up' : 'down', good: b.forecast <= b.revised, note: `${usdK(b.pending)} in pending changes` },
    ];
  },
  charts: (s) => {
    const open = s.rfis.filter((r) => r.status === 'Open');
    const court = COURT.map((c) => ({ label: c, value: open.filter((r) => r.court === c).length })).filter((x) => x.value);
    const b = budget(s);
    const over = b.rows.filter((r) => r.forecast !== r.revised).map((r) => ({ label: r.id, value: Math.round((r.forecast - r.revised) / 1000), cls: r.forecast > r.revised ? 'bar' : 'bar-2' }));
    return [
      { title: 'Open RFIs by ball in court', note: 'who owes the answer', svg: hBarChart({ values: court, title: `Open RFIs by ball in court: ${court.map((c) => `${c.label} ${c.value}`).join('; ')}`, labelWidth: 150, width: 420 }) },
      { title: 'Forecast against revised budget, $k', note: 'by cost code; pending changes and risk', svg: barChart({ values: over.map((o) => ({ ...o, value: Math.abs(o.value), label: `${o.label}${o.value < 0 ? ' (under)' : ''}` })), title: `Forecast over or under revised budget by cost code, thousands of dollars: ${over.map((o) => `${o.label} ${o.value}`).join('; ')}`, width: 420, height: 200 }) },
    ];
  },
  below: (s) => html`<div class="grid gap-4 tr-below">
    <section class="panel" aria-labelledby="tr-ms-h"><div class="panel-head"><h2 class="h4" id="tr-ms-h">Next milestones</h2><span class="t-xs muted">${PROJECT.name}</span></div>
      <ul class="tr-list">${s.milestones.map((m) => html`<li><span>${m.name}</span><span class="num">${dShort(m.date)}</span><span class="chip" data-tone="${m.status === 'At risk' ? 'warn' : 'ok'}">${m.status}</span></li>`)}</ul></section>
    <section class="panel" aria-labelledby="tr-ov-h"><div class="panel-head"><h2 class="h4" id="tr-ov-h">Needs an answer</h2><a class="t-sm" href="#/rfis">All RFIs</a></div>
      <ul class="tr-list">${s.rfis.filter((r) => r.status === 'Open').sort((a, b) => new Date(a.due) - new Date(b.due)).slice(0, 4).map((r) => html`<li><a href="#/rfis/${r.id}" class="num">${r.id}</a><span class="t-sm">${r.court}</span>
        <span class="chip" data-tone="${overdue(r) ? 'danger' : 'neutral'}">${overdue(r) ? `${daysLate(r)} ${daysLate(r) === 1 ? 'day' : 'days'} late` : `due ${dShort(r.due)}`}</span></li>`)}</ul></section>
  </div>`,
  ctx,
});

export const rfis = (ctx) => ({
  collection: 'rfis',
  label: 'RFI',
  labelPlural: 'RFIs',
  titleField: 'id',
  search: ['id', 'subject', 'ref', 'from'],
  searchPlaceholder: 'Number, subject or drawing',
  columns: [
    { key: 'id', label: 'RFI', render: (r) => html`<span class="num"><strong>${r.id}</strong></span>` },
    { key: 'subject', label: 'Subject', render: (r) => html`<div>${r.subject}<br><span class="t-xs muted">${r.ref}</span></div>`, sortable: false },
    { key: 'court', label: 'Ball in court' },
    { key: 'due', label: 'Due', sortValue: (r) => r.due, render: (r) => html`<div class="num">${dShort(r.due)}${overdue(r) ? html`<br><span class="tr-late">${daysLate(r)} ${daysLate(r) === 1 ? 'day' : 'days'} late</span>` : ''}</div>` },
    { key: 'cost', label: 'Cost impact', align: 'r', render: (r) => (r.status === 'Open' ? html`<span class="muted">—</span>` : html`<span class="num">${usd(r.cost)}</span>`), sortValue: (r) => r.cost },
    { key: 'status', label: 'Status', render: (r) => html`<span class="chip" data-tone="${r.status === 'Open' ? (overdue(r) ? 'danger' : 'info') : r.status === 'Answered' ? 'warn' : 'ok'}">${r.status}</span>` },
  ],
  filters: [{ key: 'status', label: 'Status' }, { key: 'court', label: 'Ball in court' }],
  defaultSort: { key: 'due', dir: 'asc' },
  detail: {
    title: (r) => `${r.id} · ${r.subject}`,
    onOpen: (r, _dlg, c) => c.store.dispatch('rfi:open', { id: r.id }),
    fields: [
      { key: 'question', label: 'Question' },
      { key: 'ref', label: 'Drawings and specs' },
      { key: 'from', label: 'Raised by' },
      { key: 'court', label: 'Ball in court' },
      { key: 'due', label: 'Answer due', render: (r) => `${fmt.date(r.due)}${overdue(r) ? `, ${daysLate(r)} ${daysLate(r) === 1 ? 'day' : 'days'} late` : ''}` },
      { key: 'answer', label: 'Answer', render: (r) => r.answer || 'Not answered yet' },
      { key: 'cost', label: 'Impact', render: (r) => (r.status === 'Open' ? '—' : `${usd(r.cost)}${r.code ? ` on ${r.code} ${codeOf(r.code).name}` : ''}, ${r.days} ${r.days === 1 ? 'day' : 'days'}`) },
      { key: 'ce', label: 'Change event', render: (r) => r.ce || '—' },
    ],
    extra: (r, c) => (r.status === 'Open' && !isPM(c) ? html`<p class="t-xs muted">Project managers record answers. Switch persona to answer.</p>` : ''),
    actions: [
      { label: 'Record answer', primary: true, when: (r, c) => r.status === 'Open' && isPM(c), run: (r, c) => { setTimeout(() => answerDialog(r, c), 0); } },
      { label: 'Convert to change event', primary: true, when: (r, c) => r.status === 'Answered' && r.cost !== 0 && !r.ce && isPM(c), run: (r, c) => c.store.dispatch('rfi:convert', { id: r.id }), toast: (r) => `${r.id} is now a pending change event on the budget` },
      { label: 'Close RFI', when: (r, c) => r.status === 'Answered' && (r.ce || r.cost === 0) && isPM(c), run: (r, c) => c.store.dispatch('rfi:close', { id: r.id }), toast: (r) => `${r.id} closed` },
    ],
  },
  ctx,
});

function answerDialog(r, c) {
  c.openDialog({
    title: `Answer ${r.id}`,
    label: 'answer',
    body: html`<form id="tr-ans" novalidate style="display:grid;gap:.9rem">
      <p class="t-sm muted">${r.subject}</p>
      <div class="field"><label class="label" for="tr-a">Answer from ${r.court.toLowerCase()}</label><textarea class="textarea" id="tr-a" maxlength="400" aria-describedby="tr-a-err" style="min-height:5rem">${r.id === 'RFI-047' ? 'Relocate embeds EP-4 at C/4 to C/9 100 mm outboard per SK-31. Add two L-angle brackets at C/6 where the relocated plate meets a tendon anchor.' : ''}</textarea><span class="field-error" id="tr-a-err"></span></div>
      <div class="grid gap-3 tr-2col">
        <div class="field"><label class="label" for="tr-cost">Cost impact, $</label><input class="input num" id="tr-cost" inputmode="numeric" maxlength="9" value="0" aria-describedby="tr-cost-hint tr-cost-err"><span class="field-hint" id="tr-cost-hint">Negative for a credit</span><span class="field-error" id="tr-cost-err"></span></div>
        <div class="field"><label class="label" for="tr-days">Schedule impact, days</label><input class="input num" id="tr-days" inputmode="numeric" maxlength="3" value="0" aria-describedby="tr-days-err"><span class="field-error" id="tr-days-err"></span></div>
      </div>
      <div class="field"><label class="label" for="tr-code">Cost code</label><select class="select" id="tr-code" aria-describedby="tr-code-err"><option value="">No cost</option>${CODES.map((x) => html`<option value="${x.id}">${x.id} ${x.name}</option>`)}</select><span class="field-error" id="tr-code-err"></span></div>
    </form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="tr-ans">Save answer</button>`,
    onMount: (dlg) => {
      const f = dlg.querySelector('form');
      const err = (id, m) => { dlg.querySelector(`#${id}-err`).textContent = m || ''; return !m; };
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const answer = f.querySelector('#tr-a').value.trim();
        const cost = Number(f.querySelector('#tr-cost').value.replace(/[,$\s]/g, ''));
        const days = Number(f.querySelector('#tr-days').value);
        const code = f.querySelector('#tr-code').value;
        const ok = [err('tr-a', answer.length >= 10 ? '' : 'Write the answer as the design team gave it.'),
          err('tr-cost', Number.isFinite(cost) && Math.abs(cost) < 5e6 ? '' : 'Enter a dollar amount, or 0.'),
          err('tr-days', Number.isInteger(days) && days >= 0 && days < 200 ? '' : 'Enter whole days, or 0.'),
          err('tr-code', cost === 0 || code ? '' : 'Choose the cost code this cost lands on.')].every(Boolean);
        if (!ok) { f.querySelector('.field-error:not(:empty)')?.closest('.field').querySelector('input, select, textarea').focus(); return; }
        c.store.dispatch('rfi:answer', { id: r.id, answer, cost, days, code: cost ? code : '' });
        dlg.close();
        c.toast(`${r.id} answered`);
        c.navigate('rfis', r.id);
      });
      f.querySelector('#tr-a').focus();
    },
  });
}

const STAGES = ['Preparing', 'Submitted', 'Under review', 'Approved', 'Revise and resubmit'];
export const submittals = (ctx) => ({
  collection: 'submittals',
  label: 'submittal',
  stages: STAGES,
  ariaLabel: 'Submittals by review stage',
  titleOf: (r) => `${r.id} ${r.title}`,
  meta: (r) => html`<span class="num">${r.spec}</span> · ${r.reviewer}<br>${r.stage === 'Approved' ? 'Approved' : `Due ${dShort(r.due)}`} · lead ${r.lead}`,
  guard: (r, to, c) => {
    if ((to === 'Approved' || to === 'Revise and resubmit') && r.stage !== 'Under review') return `${r.id} must be under review before it is ${to === 'Approved' ? 'approved' : 'returned'}.`;
    if (to === 'Approved' && !isPM(c)) return 'Only the project manager approves submittals.';
    if (r.stage === 'Approved') return `${r.id} is approved. Raise a new revision instead of moving it.`;
    return null;
  },
  event: (to) => (to === 'Approved' ? 'submittal:approve' : 'submittal:move'),
  detail: (r) => html`<dl class="kv"><dt>Spec section</dt><dd>${r.spec}</dd><dt>Reviewer</dt><dd>${r.reviewer}</dd><dt>Due back</dt><dd>${fmt.date(r.due)}</dd><dt>Lead time</dt><dd>${r.lead}</dd>${r.note ? html`<dt>Comments</dt><dd>${r.note}</dd>` : ''}</dl>`,
  ctx,
});

export const logs = (ctx) => ({
  collection: 'logs',
  label: 'daily log',
  labelPlural: 'daily logs',
  titleField: 'id',
  search: ['work', 'delays', 'trades'],
  searchPlaceholder: 'Work, delays or trade',
  columns: [
    { key: 'date', label: 'Day', format: 'date', sortValue: (r) => r.date },
    { key: 'weather', label: 'Weather', render: (r) => html`<span>${r.weather}, <span class="num">${r.high}°C</span></span>` },
    { key: 'crew', label: 'Crew', align: 'r', render: (r) => html`<span class="num">${r.crew}</span>` },
    { key: 'work', label: 'Work', render: (r) => html`<span class="t-sm tr-clip">${r.work}</span>`, sortable: false },
    { key: 'delays', label: 'Delays', render: (r) => (r.delays ? html`<span class="chip" data-tone="warn">Delay</span>` : '—'), sortValue: (r) => (r.delays ? 1 : 0) },
  ],
  filters: [{ key: 'weather', label: 'Weather' }],
  defaultSort: { key: 'date', dir: 'desc' },
  detail: {
    title: (r) => `Daily log, ${fmt.date(r.date)}`,
    fields: [
      { key: 'weather', label: 'Weather', render: (r) => `${r.weather}, high ${r.high}°C` },
      { key: 'crew', label: 'Crew on site', render: (r) => `${r.crew}: ${r.trades}` },
      { key: 'work', label: 'Work done' },
      { key: 'delays', label: 'Delays', render: (r) => r.delays || 'None' },
      { key: 'author', label: 'Filed by' },
    ],
  },
  create: {
    label: 'File today’s log',
    intro: 'One log a day: weather, who was on site, what got done and anything that held the work up.',
    fields: [
      { key: 'weather', label: 'Weather', type: 'select', required: true, options: ['Clear', 'Overcast', 'Rain', 'Windy'] },
      { key: 'high', label: 'High, °C', type: 'number', required: true, min: -30, max: 50 },
      { key: 'crew', label: 'Crew on site', type: 'number', required: true, min: 0, max: 400 },
      { key: 'trades', label: 'Trades on site', required: true, maxLength: 120, placeholder: 'Concrete, Steel, MEP rough-in' },
      { key: 'work', label: 'Work done', type: 'textarea', required: true, maxLength: 600 },
      { key: 'delays', label: 'Delays', type: 'textarea', maxLength: 300, hint: 'Leave empty if none' },
    ],
    defaults: () => ({ weather: 'Clear', high: 16, crew: 48 }),
    check: (v, c) => (c.store.state.logs.some((l) => new Date(l.date).toDateString() === new Date().toDateString()) ? { work: 'Today’s log is already filed. Open it from the list to read it.' } : {}),
    build: (v, c) => ({ id: `DL-${140 + c.store.state.logs.length - 6}`, date: new Date().toISOString(), weather: v.weather, high: Number(v.high), crew: Number(v.crew), trades: v.trades, work: v.work, delays: v.delays, author: c.persona === 'Superintendent' ? 'Kenji Watanabe' : c.product.demo.demoUser.name }),
    log: (r) => `Daily log filed: ${r.crew} on site${r.delays ? ', delay noted' : ''}`,
    toast: () => 'Today’s log filed',
  },
  ctx,
});
