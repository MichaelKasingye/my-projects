// Waiting room (custom): honest position and estimate for the patient; the live queue with drafted intake summaries for clinicians.
import { html, setHTML, icon, fmt, on } from '../../../assets/js/core/utils.js';
import { MINUTES_PER_PATIENT } from '../seed.js';
import { reasonOf, clinician } from '../store.js';

const AUTO_MS = 25000; // the clinic sees someone roughly every 25 s in demo time

const waited = (iso) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60e3));

/** Scripted intake summary (simulated AI) for the clinician view. */
function intakeSummary(q, current) {
  if (q.me && current) {
    const a = current.answers;
    return `${reasonOf(current.reason).label} for ${a.duration.toLowerCase()}, temperature: ${a.fever.toLowerCase()}, severity ${a.severity}/10. No red flags reported.${a.note ? ` Notes: “${a.note}”.` : ''}`;
  }
  return `${q.reason}, severity ${q.severity}/10. No red flags reported.`;
}

export function render(el, ctx) {
  const { store } = ctx;
  const clinicianView = ctx.persona === 'Clinician';
  const checks = { camera: false, mic: false, light: false };

  function draw() {
    const s = store.state;
    const c = s.current;
    if (clinicianView) {
      setHTML(el, html`<div class="flex flex-wrap items-center justify-between gap-3" style="margin-bottom:1rem">
          <p class="t-sm"><strong class="num">${s.queue.length}</strong> waiting · <strong class="num">${s.served}</strong> seen since you opened the queue · two clinicians on shift</p>
          <button class="btn btn-primary" type="button" data-advance ${s.queue.length ? '' : html`disabled`}>See next patient</button></div>
        ${s.queue.length ? html`<div class="table-wrap"><table class="table"><caption class="sr-only">Virtual waiting room</caption>
          <thead><tr><th scope="col">#</th><th scope="col">Patient</th><th scope="col">Reason</th><th scope="col" class="r">Waiting</th><th scope="col">Intake summary <span class="tag">Simulated AI output</span></th></tr></thead>
          <tbody>${s.queue.map((q, i) => html`<tr><td class="num">${i + 1}</td><td><strong>${q.patient}</strong></td><td>${q.reason}</td>
            <td class="r num">${waited(q.joinedAt)} min</td><td class="t-sm">${intakeSummary(q, c)}</td></tr>`)}</tbody></table></div>`
        : html`<div class="empty"><strong>Nobody is waiting</strong>New patients appear here as soon as they finish the intake.</div>`}`);
      return;
    }
    if (!c) {
      setHTML(el, html`<div class="empty"><strong>You are not in the queue</strong>Answer five questions to join it.
        <p style="margin-top:1rem"><a class="btn btn-primary" href="#/book">Book a visit</a></p></div>`);
      return;
    }
    if (c.status !== 'Waiting') {
      setHTML(el, html`<section class="ov-ready" data-ready-card aria-labelledby="ov-ready-h">
        ${icon('video', 'icon-lg')}<div><h2 class="h2" id="ov-ready-h">${clinician(c.clinicianId).name} is ready for you</h2>
        <p class="muted">${c.status === 'In consult' ? 'Your consult is in progress.' : 'Join now; the clinician waits up to five minutes.'}</p></div>
        <button class="btn btn-primary btn-lg" type="button" data-join>${c.status === 'In consult' ? 'Return to consult' : 'Join consult'}</button></section>`);
      return;
    }
    const pct = c.ahead + s.served ? Math.round((s.served / (s.served + c.ahead + 1)) * 100) : 0;
    const mins = Math.max(1, c.ahead * MINUTES_PER_PATIENT);
    setHTML(el, html`<div class="ov-wait">
      <section class="ov-place" aria-labelledby="ov-place-h">
        <p class="label" id="ov-place-h">Your place · visit ${c.id}</p>
        <p class="ov-big" data-position aria-live="polite"><span class="num">${c.ahead}</span> ${c.ahead === 1 ? 'person' : 'people'} ahead</p>
        <p class="ov-eta">About <strong class="num" data-eta>${mins} min</strong>. You joined ${fmt.time(c.joinedAt)} for ${reasonOf(c.reason).label.toLowerCase()}.</p>
        <div class="meter" role="progressbar" aria-label="Queue progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
        <p class="t-xs muted" style="margin-top:.6rem">Estimates assume about eight minutes per consult with two clinicians on shift. We update this as the queue moves, not to look faster.</p>
        <div class="flex flex-wrap gap-2" style="margin-top:1.25rem">
          <button class="btn" type="button" data-advance>Move the queue on (demo)</button>
          <button class="btn btn-quiet" type="button" data-leave>Leave the queue</button></div>
      </section>
      <section class="ov-card" aria-labelledby="ov-check-h">
        <h2 class="h4" id="ov-check-h">While you wait</h2>
        <ul class="ov-checks">${[['camera', 'Camera works and your face is lit'], ['mic', 'Microphone works'], ['light', 'You can show the area if needed (throat, skin, eye)']].map(([k, t]) => html`
          <li><button type="button" class="ov-check" data-check="${k}" aria-pressed="${checks[k]}">${icon(checks[k] ? 'circle-check' : 'circle', 'icon-sm')} ${t}</button></li>`)}</ul>
        <p class="t-xs muted">Checks are simulated; no camera or microphone is accessed.</p>
      </section></div>`);
  }

  function advance() {
    store.dispatch('queue:advance');
    const c = store.state.current;
    if (!clinicianView && c?.status === 'Ready') ctx.toast(`${clinician(c.clinicianId).name} is ready for you`);
  }
  const timer = setInterval(() => { if (store.state.current?.status === 'Waiting' && !document.hidden) advance(); }, AUTO_MS);

  const offs = [
    on(el, 'click', '[data-advance]', advance),
    on(el, 'click', '[data-check]', (e, b) => { checks[b.dataset.check] = !checks[b.dataset.check]; draw(); el.querySelector(`[data-check="${b.dataset.check}"]`)?.focus(); }),
    on(el, 'click', '[data-leave]', () => ctx.openDialog({
      title: 'Leave the queue?',
      body: html`<p>You will lose your place. Your answers are not kept.</p>`,
      actions: html`<button class="btn" type="button" data-close>Stay</button><button class="btn btn-danger" type="button" data-ok>Leave the queue</button>`,
      onMount: (dlg) => dlg.querySelector('[data-ok]').addEventListener('click', () => { store.dispatch('visit:leave'); dlg.close(); ctx.toast('You left the queue'); }),
    })),
    on(el, 'click', '[data-join]', () => { if (store.state.current.status === 'Ready') store.dispatch('consult:join'); ctx.navigate('consult'); }),
    store.subscribe(draw),
    () => clearInterval(timer),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
