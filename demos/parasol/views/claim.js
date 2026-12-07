// Claim chat (custom): one question at a time, answers checked as you go, then an instant decision against the policy wording.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { decide, coverage, ACCOUNT } from '../store.js';

const WHERE = ['Locked outside home', 'Locked in a public place', 'Unlocked'];
const POLICE = /^[A-Z]{2}-?\d{5,8}$/i;
const STEPS = [
  { key: 'what', ask: 'Sorry to hear something happened. What is the claim about?' },
  { key: 'bike', ask: 'Which bike was it? Make, model or a short description is enough.' },
  { key: 'when', ask: 'When was it stolen?' },
  { key: 'where', ask: 'Where was it, and was it locked?' },
  { key: 'police', ask: 'What is the police report number? It looks like NY-2048817.' },
  { key: 'value', ask: 'What would it cost to replace? A receipt photo helps but is optional.' },
];
const show = (k, v) => (k === 'when' ? fmt.date(v) : k === 'value' ? fmt.money(v) : k === 'police' && !v ? 'Not reported yet' : v);

export function render(el, ctx) {
  const { store } = ctx;
  let error = '';
  let drawnFor = null;
  const flow = () => store.state.claimFlow || {};
  const step = () => STEPS.find((s) => !(s.key in flow())) || null;

  function input(st) {
    const err = error ? html`<p class="field-error" id="ps-cf-err" role="alert">${error}</p>` : html`<p class="field-error" id="ps-cf-err"></p>`;
    if (st.key === 'what') return html`<div class="chips-row">${['Stolen bicycle', 'Water damage', 'Something else'].map((o) => html`<button type="button" class="btn" data-pick="${o}">${o}</button>`)}</div>`;
    if (st.key === 'where') return html`<div class="chips-row">${WHERE.map((o) => html`<button type="button" class="btn" data-pick="${o}">${o}</button>`)}</div>`;
    const field = {
      bike: html`<label class="sr-only" for="ps-cf">Bike description</label><input class="input" id="ps-cf" maxlength="60" placeholder="e.g. Grey city bike, 8 gears" aria-describedby="ps-cf-err">`,
      when: html`<label class="sr-only" for="ps-cf">Date stolen</label><input class="input" id="ps-cf" type="date" max="${new Date().toISOString().slice(0, 10)}" aria-describedby="ps-cf-err">`,
      police: html`<label class="sr-only" for="ps-cf">Police report number</label><input class="input" id="ps-cf" maxlength="12" placeholder="NY-2048817" aria-describedby="ps-cf-err">`,
      value: html`<label class="sr-only" for="ps-cf">Replacement cost in dollars</label><input class="input" id="ps-cf" inputmode="numeric" maxlength="6" placeholder="Amount in $" aria-describedby="ps-cf-err">`,
    }[st.key];
    return html`<form class="ps-cf-form" data-answer novalidate>${field}<button class="btn btn-primary" type="submit">${icon('send', 'icon-sm')}<span class="sr-only">Answer</span></button></form>
      ${st.key === 'police' ? html`<button type="button" class="link-btn t-sm" data-no-police>I have not reported it yet</button>` : ''}
      ${st.key === 'value' ? html`<label class="check t-sm"><input type="checkbox" data-receipt ${flow().receipt ? html`checked` : ''}> Attach receipt photo (simulated, nothing is uploaded)</label>` : ''}
      ${err}`;
  }

  function draw() {
    // keep what is typed when the view redraws (e.g. ticking the receipt box)
    const typed = $('#ps-cf', el)?.value;
    const typedFor = drawnFor;
    redraw();
    drawnFor = step()?.key;
    const box = $('#ps-cf', el);
    if (box && typed && step()?.key === typedFor) box.value = typed;
  }

  function redraw() {
    const f = flow();
    const st = step();
    const p = store.state.policy;
    const preview = !st && !f.filed && f.what === 'Stolen bicycle' ? decide(f, p) : null;
    const filed = f.filed ? store.state.claims.find((c) => c.id === f.filed) : null;
    const asked = f.what && f.what !== 'Stolen bicycle' ? STEPS.slice(0, 1) : STEPS.filter((s) => s.key in f);
    const bike = coverage('bike');
    setHTML(el, html`<div class="ps-claimwrap"><div class="ps-claimchat panel">
      <div class="panel-head"><strong class="t-sm">Claim chat</strong><span class="sim-label">${icon('info', 'icon-sm')} Simulated AI review</span></div>
      <div class="chat panel-body" data-claim-log aria-live="polite">
        ${asked.map((s) => html`<div class="bubble" data-msg="bot">${s.ask}</div><div class="bubble me" data-msg="me">${show(s.key, f[s.key])}${s.key === 'value' && f.receipt ? ' · receipt attached' : ''}</div>`)}
        ${f.what && f.what !== 'Stolen bicycle' ? html`<div class="bubble" data-msg="bot">In this demo only bicycle theft is settled in chat. ${f.what} claims go to a claims handler, who would call you within one working day.
          <div style="margin-top:.5rem"><button type="button" class="btn btn-sm" data-restart>Start again</button></div></div>`
        : st ? html`<div class="bubble" data-msg="bot">${st.ask}</div>`
        : filed ? html`<div class="bubble ps-decision" data-msg="bot" data-decision data-status="${filed.status}">
            <p class="label">Decision on ${filed.id}</p>
            <p class="ps-decision-head">${filed.status === 'Paid' ? `Approved. ${fmt.money(filed.payout)} is on its way to your account ending ${ACCOUNT}.` : filed.status}</p>
            <p class="t-sm">${filed.decision}</p>
            <p class="t-sm" style="margin-top:.5rem"><a href="#/claims/${filed.id}">See it in Claims</a> · <a href="#/policy">My policy</a></p>
            ${simLabel()}
            <button type="button" class="btn btn-sm" data-restart style="margin-top:.5rem">Report something else</button></div>`
        : html`<div class="bubble" data-msg="bot" data-review><p>Here is what I will check against your policy:</p>
            <dl class="kv" style="margin-top:.5rem"><dt>Cover</dt><dd>${coverage('bike').item}, ${fmt.money(coverage('bike').limit - p.used.bike)} left, ${fmt.money(coverage('bike').deductible)} deductible</dd>
            <dt>Likely outcome</dt><dd>${preview.status === 'Paid' ? `Paid now: ${fmt.money(preview.payout)}` : preview.status}</dd></dl>
            <p class="t-sm muted" style="margin-top:.5rem">${preview.reasons[0]}</p>
            <div class="flex gap-2" style="margin-top:.75rem;flex-wrap:wrap"><button type="button" class="btn btn-primary" data-submit-claim>Submit claim</button><button type="button" class="btn" data-restart>Start again</button></div>
            ${simLabel()}</div>`}
      </div>
      ${st && !(f.what && f.what !== 'Stolen bicycle') ? html`<div class="ps-cf-input" data-input-area>${input(st)}</div>` : ''}
    </div>
    <aside class="ps-claim-help" aria-labelledby="ps-help-h">
      <h2 class="h4" id="ps-help-h">What you will need</h2>
      <ul class="ps-need">
        <li data-done="${Boolean(f.when)}">The date it happened, after ${fmt.date(p.start)}</li>
        <li data-done="${Boolean(f.where)}">Where it was, and whether it was locked</li>
        <li data-done="${Boolean(f.police)}">A police report number for thefts</li>
        <li data-done="${'value' in f}">What it would cost to replace</li>
      </ul>
      <h2 class="h4">Your bicycle rider</h2>
      <p class="t-sm"><strong class="num">${fmt.money(bike.limit - p.used.bike)}</strong> left of ${fmt.money(bike.limit)} this year · ${fmt.money(bike.deductible)} deductible</p>
      <p class="t-sm muted">Locked bikes with a police report are decided here in seconds. Anything else goes to a claims handler, who calls within one working day.</p>
    </aside></div>`);
    const log = $('[data-claim-log]', el);
    log.scrollTop = log.scrollHeight;
  }

  function answer(raw) {
    const st = step();
    let value = typeof raw === 'string' ? raw.trim() : raw;
    error = '';
    if (st.key === 'bike' && value.length < 3) error = 'Describe the bike in a few words.';
    if (st.key === 'when') {
      const d = value ? new Date(`${value}T12:00`) : null;
      if (!d || Number.isNaN(d.getTime())) error = 'Choose the date it was stolen.';
      else if (d > new Date()) error = 'That date is in the future.';
      else if (d < new Date(store.state.policy.start)) error = `Your policy started on ${fmt.date(store.state.policy.start)}; earlier losses are not covered.`;
      else value = d.toISOString();
    }
    if (st.key === 'police' && !POLICE.test(value)) error = 'Use the format on your report, two letters then digits, like NY-2048817.';
    if (st.key === 'police' && !error) value = value.toUpperCase();
    if (st.key === 'value') {
      const n = Number(String(value).replace(/[$,\s]/g, ''));
      if (!Number.isFinite(n) || n < 50 || n > 20000) error = 'Enter an amount between $50 and $20,000.';
      else value = Math.round(n);
    }
    if (error) { draw(); $('#ps-cf', el)?.focus(); return; }
    store.dispatch('claim:step', { [st.key]: value });
    focusNext();
  }

  /** After each answer, keyboard focus goes to the next thing to answer (or the decision). */
  function focusNext() {
    ($('#ps-cf', el) || $('[data-pick]', el) || $('[data-submit-claim]', el) || $('[data-decision] a', el))?.focus();
  }

  const offs = [
    on(el, 'click', '[data-pick]', (_e, b) => answer(b.dataset.pick)),
    on(el, 'submit', '[data-answer]', (e) => { e.preventDefault(); answer($('#ps-cf', el).value); }),
    on(el, 'click', '[data-no-police]', () => { error = ''; store.dispatch('claim:step', { police: '' }); focusNext(); }),
    on(el, 'change', '[data-receipt]', (_e, b) => store.dispatch('claim:step', { receipt: b.checked })),
    on(el, 'click', '[data-restart]', () => { error = ''; store.dispatch('claim:reset'); focusNext(); }),
    on(el, 'click', '[data-submit-claim]', () => {
      store.dispatch('claim:file');
      focusNext();
      const c = store.state.claims[0];
      ctx.toast(c.status === 'Paid' ? `${c.id} approved: ${fmt.money(c.payout)} paid (simulated)` : `${c.id} sent: ${c.status}`);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
