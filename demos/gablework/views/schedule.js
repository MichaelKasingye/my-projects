// Schedule (custom): a job's phases on a timeline with today's line, selection deadlines as markers, and holds where a
// finish is not chosen or its change order is not signed; approved change orders lengthen phases and move handover.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { CLIENT_JOB, isClient, currentJob, contract, phasesOf, usd } from '../store.js';


export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const job = currentJob(s, ctx);
    const ph = phasesOf(s, job.id);
    const t0 = ph[0].start; const t1 = ph.at(-1).end; const span = t1 - t0;
    const pos = (t) => `${Math.max(0, Math.min(100, ((t - t0) / span) * 100)).toFixed(2)}%`;
    const now = Date.now();
    const added = ph.reduce((a, p) => a + p.extra, 0);
    const holds = ph.filter((p) => p.status.startsWith('Waiting'));
    const months = [];
    for (let d = new Date(t0); d.getTime() <= t1; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(new Date(d.getFullYear(), d.getMonth(), 1).getTime());
    setHTML(el, html`<div class="gw-sched">
      <div class="gw-head">
        ${isClient(ctx) ? html`<h2 class="h3">${job.name}</h2>` : html`<div class="field"><label class="label" for="gw-job">Job</label><select class="select" id="gw-job" data-job style="width:auto">${s.jobs.map((j) => html`<option value="${j.id}" ${j.id === job.id ? html`selected` : ''}>${j.name}</option>`)}</select></div>`}
        <dl class="gw-facts">
          <div><dt>Contract</dt><dd class="num" data-contract>${usd(contract(s, job.id))}</dd></div>
          <div><dt>Handover</dt><dd class="num" data-handover>${fmt.date(t1)}</dd></div>
          <div><dt>Days from change orders</dt><dd class="num" data-added>${added ? `+${added}` : '0'}</dd></div>
        </dl>
      </div>
      ${holds.length ? html`<div class="gw-holdnote" data-holds role="status">${holds.map((p) => html`<p><strong>${p.name} is on hold.</strong> ${p.blocking.map((b, i) => html`${i ? ' ' : ''}${b.name} ${b.state === 'Not chosen' ? html`is not chosen, due ${fmt.dateShort(b.due)}.` : 'is chosen; its change order is waiting for signature.'}`)}
        ${p.blocking.some((b) => b.state === 'Not chosen') ? html` <a href="#/selections">Go to selections</a>` : html` <a href="#/changes">Go to change orders</a>`}</p>`)}</div>`
        : html`<p class="gw-clear" data-holds-clear>No holds. Every selection due in the next week is decided.</p>`}
      <div class="panel gw-gantt" role="table" aria-label="${job.name} schedule">
        <div class="gw-row gw-axis" role="row"><span role="columnheader" class="gw-name">Phase</span><span role="columnheader" class="gw-track">${months.map((m) => html`<i style="left:${pos(m)}">${fmt.dateShort(m).replace(/^\d+\s/, '')}</i>`)}<span class="sr-only">Timeline</span></span><span role="columnheader" class="gw-st">Status</span></div>
        ${ph.map((p) => html`<div class="gw-row" role="row" data-phase="${p.key}" data-status="${p.status}">
          <span role="rowheader" class="gw-name">${p.name}<br><span class="t-xs muted num">${fmt.dateShort(p.start)} to ${fmt.dateShort(p.end)}${p.extra ? ` · +${p.extra} d` : ''}</span></span>
          <span role="cell" class="gw-track"><span class="gw-today" style="left:${pos(now)}" aria-hidden="true"></span>
            <span class="gw-barx" style="left:${pos(p.start)};width:calc(${pos(p.end)} - ${pos(p.start)})" aria-hidden="true"></span>
            ${p.sels.map((x) => html`<span class="gw-due" data-state="${x.state}" style="left:${pos(x.due)}" title="${x.name} due ${fmt.dateShort(x.due)}" aria-hidden="true"></span>`)}
            <span class="sr-only">${fmt.date(p.start)} to ${fmt.date(p.end)}${p.sels.length ? `; selections: ${p.sels.map((x) => `${x.name} due ${fmt.date(x.due)}, ${x.state.toLowerCase()}`).join('; ')}` : ''}</span></span>
          <span role="cell" class="gw-st"><span class="chip" data-tone="${p.status === 'Done' ? 'ok' : p.status === 'In progress' ? 'info' : p.status.startsWith('Waiting') ? 'danger' : 'neutral'}">${p.status}</span></span></div>`)}
      </div>
      <ul class="gw-key" aria-label="Legend"><li><span class="gw-key-bar"></span>Phase</li><li><span class="gw-key-due"></span>Selection deadline, not decided</li><li><span class="gw-key-due" data-state="Decided"></span>Selection decided</li><li><span class="gw-key-today"></span>Today</li></ul>
      ${job.id !== CLIENT_JOB ? html`<p class="t-xs muted">Selections for this job are tracked in its own portal; the demo opens selections for the Okafor residence.</p>` : ''}
    </div>`);
  }
  const offs = [
    on(el, 'change', '[data-job]', (_e, sel) => { store.dispatch('job:open', { id: sel.value }); $('[data-job]', el)?.focus(); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
