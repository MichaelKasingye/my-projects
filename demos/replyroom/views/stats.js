// Statistics (custom): first-response figures computed from today's tickets: who is still waiting and for how long,
// the median first response against the team's target (a team lead sets it), macro use, intents and per-agent results.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { lineChart, hBarChart } from '../../../assets/js/core/chart.js';
import { AGENTS, INTENTS, isLead, waiting, firstResponses, median, minsBetween, dur } from '../store.js';

const TARGETS = [30, 60, 120, 240];

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state; const now = new Date().toISOString();
    const wait = waiting(s).map((t) => ({ t, m: minsBetween(t.createdAt, now) })).sort((a, b) => b.m - a.m);
    const fr = firstResponses(s);
    const med = median(fr);
    const within = fr.filter((m) => m <= s.sla).length;
    const solved = s.tickets.filter((t) => t.status === 'Solved');
    const withMacro = solved.filter((t) => t.macro).length;
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return i === 6 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' }); });
    const series = [...s.history, med];
    const intents = INTENTS.map((i) => ({ label: i, value: s.tickets.filter((t) => t.intent === i).length }));
    const kpis = [
      { label: 'Longest wait for a first reply', value: wait.length ? dur(wait[0].m) : 'None', note: wait.length ? `${wait[0].t.from}, ${wait[0].t.subject}` : 'everyone has a reply', tone: wait.length && wait[0].m > s.sla ? 'danger' : '' },
      { label: 'Waiting for a first reply', value: String(wait.length), note: `${wait.filter((w) => w.m > s.sla).length} over the ${dur(s.sla)} target` },
      { label: 'Median first response, today', value: dur(med), note: `${within} of ${fr.length} within target` },
      { label: 'Solved with a macro', value: solved.length ? `${Math.round((withMacro / solved.length) * 100)}%` : '—', note: `${withMacro} of ${solved.length} solved today` },
    ];
    setHTML(el, html`<div class="kpis" style="margin-bottom:var(--gap)" data-kpis>${kpis.map((k) => html`<div class="kpi" data-kpi="${k.label}">
        <span class="label">${k.label}</span><span class="kpi-value" style="${k.tone ? `color:var(--status-${k.tone})` : ''}">${k.value}</span><div class="t-xs muted">${k.note}</div></div>`)}</div>
      <div class="rr-target panel"><div class="panel-body">${isLead(ctx) ? html`<label class="label" for="rr-sla">First-response target</label>
        <select class="select" id="rr-sla" style="width:auto">${TARGETS.map((m) => html`<option value="${m}" ${m === s.sla ? html`selected` : ''}>${dur(m)}</option>`)}</select>`
        : html`<p class="t-sm">First-response target: <strong>${dur(s.sla)}</strong>. A team lead sets it.</p>`}</div></div>
      <div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));margin-top:var(--gap)">
        <section class="panel"><div class="panel-head"><strong class="t-sm">Median first response, minutes</strong><span class="t-xs muted">line: target</span></div>
          <div class="panel-body">${lineChart({ series: [{ values: series }], labels: days, width: 460, height: 220, min: 0, threshold: s.sla, thresholdLabel: `target ${s.sla} min`, title: `Median first response by day: ${series.map((v, i) => `${days[i]} ${v} min`).join('; ')}. Target ${s.sla} min.` })}</div></section>
        <section class="panel"><div class="panel-head"><strong class="t-sm">Tickets by intent, today</strong><span class="t-xs muted">scripted tagging</span></div>
          <div class="panel-body">${hBarChart({ values: intents, width: 460, labelWidth: 90, title: `Tickets by intent: ${intents.map((i) => `${i.label} ${i.value}`).join('; ')}` })}</div></section>
      </div>
      <div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));margin-top:var(--gap)">
        <section class="panel" aria-labelledby="rr-wait-h"><div class="panel-head"><h2 class="h4" id="rr-wait-h">Waiting for a first reply</h2></div>
          <div class="panel-body">${wait.length ? html`<ul class="rr-list" data-waiting>${wait.map((w) => html`<li><a href="#/inbox/${w.t.id}">${w.t.from}: ${w.t.subject}</a> <span class="num ${w.m > s.sla ? 'rr-over' : ''}">${dur(w.m)}</span>${w.t.assignee ? html` <span class="t-xs muted">→ ${w.t.assignee}</span>` : html` <span class="t-xs muted">unassigned</span>`}</li>`)}</ul>` : html`<p class="t-sm muted">Every ticket has a first reply.</p>`}</div></section>
        <section class="panel" aria-labelledby="rr-agents-h"><div class="panel-head"><h2 class="h4" id="rr-agents-h">Agents, today</h2></div>
          <div class="panel-body table-wrap"><table class="table cards"><thead><tr><th scope="col">Agent</th><th scope="col" class="r">Answered</th><th scope="col" class="r">Solved</th><th scope="col" class="r">Rating</th></tr></thead>
          <tbody>${AGENTS.map((a) => { const mine = s.tickets.filter((t) => t.assignee === a); return html`<tr data-agent="${a}"><td data-label="Agent"><strong>${a}</strong></td><td data-label="Answered" class="r num">${mine.filter((t) => t.firstResponseAt).length}</td><td data-label="Solved" class="r num">${mine.filter((t) => t.status === 'Solved').length}</td><td data-label="Rating" class="r num">${s.csat[a].toFixed(1)} of 5</td></tr>`; })}</tbody></table>
          <p class="t-xs muted" style="margin-top:.5rem">Ratings are the customer survey average over 30 days. Fictional data.</p></div></section>
      </div>`);
  }
  const offs = [
    on(el, 'change', '#rr-sla', (e) => { store.dispatch('sla:set', { mins: Number(e.target.value) }); $('#rr-sla', el)?.focus(); ctx.toast(`Target set to ${dur(Number(e.target.value))}`); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
