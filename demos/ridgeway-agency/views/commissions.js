// Commissions (custom): expected vs received by carrier, every commission line, and statement matching that flags short payments.
import { html, setHTML, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { CARRIERS, carrier, policyOf, clientOf } from '../store.js';

const TONE = { Received: 'ok', Expected: 'info', 'Short paid': 'danger' };
const money = (v) => fmt.money(v, 'USD', 0);

export function render(el, ctx) {
  const { store } = ctx;
  let only = '';
  function draw() {
    const s = store.state;
    const rows = s.commissions.filter((c) => !only || c.carrier === only);
    const by = CARRIERS.map((k) => {
      const lines = s.commissions.filter((c) => c.carrier === k.id);
      const expected = lines.reduce((a, c) => a + c.expected, 0);
      const received = lines.reduce((a, c) => a + c.received, 0);
      const matchable = lines.filter((c) => c.status === 'Expected' && c.statement && !c.fresh).length;
      const waiting = lines.filter((c) => c.status === 'Expected' && (!c.statement || c.fresh)).length;
      return { ...k, lines: lines.length, expected, received, short: lines.filter((c) => c.status === 'Short paid').reduce((a, c) => a + c.expected - c.received, 0), matchable, waiting };
    });
    const tot = by.reduce((a, b) => ({ e: a.e + b.expected, r: a.r + b.received }), { e: 0, r: 0 });
    setHTML(el, html`<div class="rw-com">
      <div class="kpis">
        <div class="kpi"><span class="label">Expected, all lines</span><span class="kpi-value num">${money(tot.e)}</span></div>
        <div class="kpi"><span class="label">Received</span><span class="kpi-value num">${money(tot.r)}</span></div>
        <div class="kpi"><span class="label">Still to come</span><span class="kpi-value num">${money(tot.e - tot.r - by.reduce((a, b) => a + b.short, 0))}</span></div>
        <div class="kpi"><span class="label">Short paid</span><span class="kpi-value num" data-tone="${by.some((b) => b.short) ? 'danger' : ''}">${money(by.reduce((a, b) => a + b.short, 0))}</span></div>
      </div>

      <section aria-labelledby="rw-car-h">
        <h2 class="h4 rw-h" id="rw-car-h">By carrier</h2>
        <div class="table-wrap"><table class="table cards" data-carriers><caption class="sr-only">Commission by carrier</caption>
          <thead><tr><th scope="col">Carrier</th><th scope="col" class="r">Rate</th><th scope="col" class="r">Expected</th><th scope="col" class="r">Received</th><th scope="col" class="r">Short</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${by.map((b) => html`<tr data-carrier="${b.id}">
            <th scope="row" data-label="Carrier"><button type="button" class="link-btn" data-only="${b.id}" aria-pressed="${only === b.id}">${b.name}</button></th>
            <td data-label="Rate" class="r num">${Math.round(b.rate * 100)}%</td><td data-label="Expected" class="r num">${money(b.expected)}</td>
            <td data-label="Received" class="r num">${money(b.received)}</td><td data-label="Short" class="r num">${b.short ? money(b.short) : '—'}</td>
            <td class="r" data-label="Statement">${b.matchable ? html`<button type="button" class="btn btn-sm" data-match="${b.id}">Match statement (${b.matchable})</button>` : b.waiting ? html`<span class="t-xs muted">${b.waiting} not on a statement yet</span>` : html`<span class="t-xs muted">Up to date</span>`}</td></tr>`)}</tbody>
        </table></div>
        <div style="margin-top:.6rem">${simLabel()}</div>
      </section>

      <section aria-labelledby="rw-lines-h">
        <div class="flex justify-between items-center gap-2"><h2 class="h4 rw-h" id="rw-lines-h">Commission lines${only ? `: ${carrier(only).name}` : ''}</h2>
          ${only ? html`<button type="button" class="btn btn-sm" data-only="">Show all carriers</button>` : ''}</div>
        <div class="table-wrap"><table class="table cards" data-lines><caption class="sr-only">Commission lines</caption>
          <thead><tr><th scope="col">Client and policy</th><th scope="col">Carrier</th><th scope="col">Type</th><th scope="col">Period</th><th scope="col" class="r">Premium</th><th scope="col" class="r">Expected</th><th scope="col" class="r">Received</th><th scope="col">Status</th></tr></thead>
          <tbody>${rows.map((c) => {
            const p = policyOf(s, c.policy);
            return html`<tr data-line="${c.id}" class="${c.fresh ? 'rw-fresh' : ''}">
              <td data-label="Client"><strong>${clientOf(s, p.client).name}</strong><br><span class="t-xs muted"><span class="num">${p.id}</span> ${p.line}</span></td>
              <td data-label="Carrier">${carrier(c.carrier).name}</td><td data-label="Type">${c.kind}${c.fresh ? html` <span class="chip" data-tone="brand">New</span>` : ''}</td><td data-label="Period">${c.period}</td>
              <td data-label="Premium" class="r num">${money(c.premium)}</td><td data-label="Expected" class="r num">${money(c.expected)}</td>
              <td data-label="Received" class="r num">${c.received ? money(c.received) : '—'}</td>
              <td data-label="Status"><span class="chip" data-tone="${TONE[c.status]}">${c.status}</span>${c.status === 'Short paid' ? html`<div class="t-xs" style="color:var(--status-danger)">${money(c.expected - c.received)} short; query with carrier</div>` : ''}</td></tr>`;
          })}</tbody>
        </table></div>
      </section>
    </div>`);
  }
  const offs = [
    on(el, 'click', '[data-only]', (_e, b) => { only = b.dataset.only; draw(); $(only ? `[data-only="${only}"]` : '[data-carriers] [data-only]', el)?.focus(); }),
    on(el, 'click', '[data-match]', (_e, b) => {
      const id = b.dataset.match;
      store.dispatch('commission:match', { carrierId: id });
      const short = store.state.commissions.filter((c) => c.carrier === id && c.status === 'Short paid').length;
      ctx.toast(`${carrier(id).name} statement matched${short ? `; ${short} short-paid line${short > 1 ? 's' : ''}` : ''} (simulated)`);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
