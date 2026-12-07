// Overview (custom): the patient's week of care. Next visit, new results, open requests, supply running low, timeline.
import { html, setHTML, icon, fmt, on } from '../../../assets/js/core/utils.js';
import { CLINICIANS } from '../seed.js';

const KIND_ICON = { refill: 'pill', result: 'flask-conical', message: 'mail', visit: 'stethoscope', booking: 'calendar-check' };

export function render(el, ctx) {
  const { store } = ctx;
  const coordinator = ctx.persona === 'Care coordinator';

  function draw() {
    const s = store.state;
    const upcoming = s.appointments.filter((a) => !a.other && a.status === 'Booked' && new Date(a.start) > new Date())
      .sort((a, b) => new Date(a.start) - new Date(b.start));
    const next = upcoming[0];
    const fresh = s.results.filter((r) => !r.viewed);
    const open = s.refills.filter((r) => r.status === 'Requested');
    const low = s.medications.filter((m) => m.supplyDays <= 7 && m.status === 'Active');
    const unread = s.threads.filter((t) => t.unread).length;
    const clinician = (id) => CLINICIANS.find((c) => c.id === id);

    setHTML(el, html`
      <div class="hc-glance">
        <section class="hc-next" aria-labelledby="hc-next-h">
          <p class="label" id="hc-next-h">Next visit</p>
          ${next ? html`<p class="hc-when"><span>${new Date(next.start).toLocaleDateString('en-GB', { weekday: 'long' })}</span>
              ${fmt.dateShort(next.start)} · ${fmt.time(next.start)}</p>
            <p><strong>${next.title}</strong> with ${clinician(next.resource)?.name}</p>
            <p class="t-sm muted">${next.mode} · ${next.location}</p>
            <a class="btn btn-sm" href="#/appointments">${icon('calendar-check', 'icon-sm')} All appointments</a>`
          : html`<p class="muted">Nothing booked.</p><a class="btn btn-sm btn-primary" href="#/appointments">Book a visit</a>`}
        </section>
        <section class="panel" aria-labelledby="hc-res-h">
          <div class="panel-head"><h2 class="h4" id="hc-res-h">New results <span class="chip">${fresh.length}</span></h2><a class="t-sm" href="#/results">All results</a></div>
          <ul class="hc-list">${fresh.length ? fresh.slice(0, 4).map((r) => html`<li><a href="#/results/${r.id}">${r.test}</a>
            <span class="num">${r.value} ${r.unit}</span><span class="chip" data-tone="${r.status === 'Normal' ? 'ok' : r.status === 'High' ? 'danger' : 'warn'}">${r.status}</span></li>`)
            : html`<li class="muted t-sm">You have read every result.</li>`}</ul>
        </section>
        <section class="panel" aria-labelledby="hc-req-h" data-open-requests>
          <div class="panel-head"><h2 class="h4" id="hc-req-h">Open requests <span class="chip">${open.length}</span></h2><a class="t-sm" href="#/medications">Medications</a></div>
          <ul class="hc-list">${open.length ? open.map((r) => html`<li><span><strong>${r.medName}</strong><br><span class="t-xs muted">${r.id} · requested ${fmt.ago(r.requestedAt)}</span></span>
            <span class="chip" data-tone="warn">${coordinator ? 'Needs decision' : 'With care team'}</span></li>`)
            : html`<li class="muted t-sm">No refill or message waiting on the care team.</li>`}</ul>
          ${unread ? html`<p class="t-sm" style="padding:0 var(--cell-x) var(--cell-x)"><a href="#/messages">${unread} unread message${unread > 1 ? 's' : ''}</a></p>` : ''}
        </section>
      </div>

      ${low.length ? html`<div class="hc-low" role="note">${icon('pill', 'icon-sm')}
        <span><strong>Running low:</strong> ${low.map((m) => `${m.name} (${m.supplyDays} days left)`).join(', ')}.</span>
        <a class="btn btn-sm btn-primary" href="#/medications">Request a refill</a></div>` : ''}

      <section aria-labelledby="hc-tl-h" style="margin-top:calc(var(--gap) * 1.5)">
        <h2 class="h3" id="hc-tl-h">Timeline</h2>
        <ol class="hc-timeline" data-timeline>${s.activity.slice(0, 10).map((a) => html`<li data-kind="${a.kind || ''}">
          <span class="hc-dot">${icon(KIND_ICON[a.kind] || 'circle-dot', 'icon-sm')}</span>
          <span>${a.text}</span><time datetime="${a.at}" class="t-xs muted">${fmt.dateTime(a.at)}</time></li>`)}</ol>
      </section>`);
    if (open.length) store.dispatch('overview:refill-seen');
  }

  const offs = [store.subscribe((st, ev) => { if (ev !== 'overview:refill-seen') draw(); })];
  draw();
  return () => offs.forEach((f) => f());
}
