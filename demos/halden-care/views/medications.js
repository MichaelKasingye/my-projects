// Medications (custom): active prescriptions with supply left and two-tap refill requests.
// The care-coordinator persona sees the refill queue and decides. Everything is simulated.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';

const SIM = html`<span class="sim-label">${icon('info', 'icon-sm')} Simulated — no real transaction</span>`;

export function render(el, ctx) {
  const { store } = ctx;
  const coordinator = ctx.persona === 'Care coordinator';

  function supply(m) {
    const pct = Math.min(100, Math.round((m.supplyDays / 30) * 100));
    const tone = m.supplyDays <= 7 ? 'danger' : m.supplyDays <= 14 ? 'warn' : 'ok';
    return html`<div class="hc-supply"><div class="meter" data-tone="${tone}" role="img" aria-label="${m.supplyDays} days of supply left"><span style="width:${pct}%"></span></div>
      <span class="t-xs muted">${m.supplyDays} days left</span></div>`;
  }

  function draw() {
    const s = store.state;
    const queue = s.refills.filter((r) => r.status === 'Requested');
    setHTML(el, html`
      ${coordinator ? html`<section class="panel" style="margin-bottom:var(--gap)" aria-labelledby="hc-q-h" data-queue>
        <div class="panel-head"><h2 class="h4" id="hc-q-h">Refill queue</h2>${SIM}</div>
        ${queue.length ? html`<ul class="hc-list">${queue.map((r) => html`<li>
          <span><strong>${r.medName}</strong> for ${s.patient.name}<br><span class="t-xs muted">${r.id} · ${fmt.ago(r.requestedAt)}${r.note ? ` · "${r.note}"` : ''}</span></span>
          <span class="flex gap-2"><button class="btn btn-sm" type="button" data-decide="${r.id}" data-approve="0">Decline</button>
          <button class="btn btn-sm btn-primary" type="button" data-decide="${r.id}" data-approve="1">Approve</button></span></li>`)}</ul>`
        : html`<p class="panel-body t-sm muted">No refill requests are waiting. Switch to the Patient persona to request one.</p>`}
      </section>` : ''}
      <div class="hc-meds">${s.medications.map((m) => html`<article class="hc-med" data-med="${m.id}">
        <header><h2 class="h4">${m.name}</h2><span class="chip" data-tone="${m.status === 'Active' ? 'ok' : 'warn'}">${m.status}</span></header>
        <p class="t-sm">${m.dose} · for ${m.purpose}</p>
        ${supply(m)}
        <dl class="kv t-xs"><dt>Prescriber</dt><dd>${m.prescriber}</dd><dt>Last filled</dt><dd>${fmt.date(m.lastFilled)}</dd>
          <dt>Refills left</dt><dd>${m.refillsLeft}</dd></dl>
        <footer>${m.status === 'Refill requested' ? html`<span class="t-sm muted">${icon('clock', 'icon-sm')} Request with care team</span>`
          : m.refillsLeft === 0 ? html`<p class="t-sm muted">No refills left: <a href="#/appointments">book a review</a></p>`
          : coordinator ? '' : html`<button class="btn btn-sm ${m.supplyDays <= 7 ? 'btn-primary' : ''}" type="button" data-refill="${m.id}">${icon('rotate-ccw', 'icon-sm')} Request refill</button>`}</footer>
      </article>`)}</div>
      <section style="margin-top:calc(var(--gap) * 1.5)" aria-labelledby="hc-hist-h">
        <h2 class="h4" id="hc-hist-h" style="margin-bottom:.5rem">Refill history</h2>
        <div class="table-wrap"><table class="table cards"><caption class="sr-only">Refill history</caption>
          <thead><tr><th scope="col">Request</th><th scope="col">Medication</th><th scope="col">Requested</th><th scope="col">Status</th><th scope="col">Decided by</th></tr></thead>
          <tbody data-history>${s.refills.map((r) => html`<tr><td data-label="Request" class="num">${r.id}</td><td data-label="Medication">${r.medName}</td>
            <td data-label="Requested">${fmt.dateTime(r.requestedAt)}</td>
            <td data-label="Status"><span class="chip" data-tone="${r.status === 'Requested' ? 'warn' : r.status === 'Declined' ? 'danger' : 'ok'}">${r.status}</span></td>
            <td data-label="Decided by">${r.decidedBy || '—'}</td></tr>`)}</tbody></table></div>
      </section>`);
  }

  function requestRefill(id) {
    const m = store.state.medications.find((x) => x.id === id);
    ctx.openDialog({
      title: `Refill ${m.name}`,
      label: 'refill',
      body: html`<form id="hc-refill" novalidate>
        <dl class="kv"><dt>Quantity</dt><dd>${m.quantity} (${Math.round(m.quantity / (m.dose.includes('twice') ? 2 : 1))} days)</dd>
          <dt>Collect from</dt><dd>${store.state.patient.pharmacy}</dd><dt>Reviewed by</dt><dd>${m.prescriber}'s team</dd></dl>
        <div class="field" style="margin-top:1rem"><label class="label" for="hc-refill-note">Note for the care team <span class="muted">(optional)</span></label>
          <input class="input" id="hc-refill-note" name="note" maxlength="140" placeholder="For example: travelling from the 20th"></div>
        <p style="margin-top:1rem">${SIM}</p></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button>
        <button class="btn btn-primary" type="submit" form="hc-refill" data-confirm-refill>Send request</button>`,
      onMount: (dlg) => {
        $('form', dlg).addEventListener('submit', (e) => {
          e.preventDefault();
          store.dispatch('refill:request', { medId: id, note: e.target.elements.note.value.trim() });
          dlg.close();
          ctx.toast(`Refill requested for ${m.name}. You'll see updates in Messages.`);
        });
      },
    });
  }

  const offs = [
    on(el, 'click', '[data-refill]', (e, b) => requestRefill(b.dataset.refill)),
    on(el, 'click', '[data-decide]', (e, b) => {
      const approve = b.dataset.approve === '1';
      store.dispatch('refill:decide', { id: b.dataset.decide, approve, by: 'Kofi Asante (care coordinator)' });
      ctx.toast(approve ? 'Refill approved; the patient has been messaged' : 'Refill declined; the patient was asked to book a review');
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
