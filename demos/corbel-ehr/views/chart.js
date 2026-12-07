// Chart (custom): patient summary, the visit note, and the codes that become the claim. Signing locks the chart.
import { simLabel } from '../../../assets/js/core/notices.js';
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { CODES, CLINICIANS, codeInfo, claimGaps, patientOf } from '../store.js';

const SECTIONS = [['s', 'Subjective'], ['o', 'Objective'], ['a', 'Assessment'], ['p', 'Plan']];

// Plain keyword rules that read the note and propose codes; a caution explains when the note argues against one.
const RULES = [
  { re: /back pain/i, code: 'M54.50', why: 'The note describes low back pain.' },
  { re: /leg (pain|symptoms)|sciatica|radiat/i, code: 'M54.16', why: 'Leg symptoms are mentioned.', caution: /no leg (pain|symptoms)|negative/i, cautionText: 'The note says there is no leg pain and straight leg raise is negative, so radiculopathy is not supported.' },
  { re: /hypertension|blood pressure/i, code: 'I10', why: 'Blood pressure is addressed.' },
  { re: /diabetes|hba1c/i, code: 'E11.9', why: 'Diabetes is addressed.' },
  { re: /respiratory|sore throat/i, code: 'J06.9', why: 'An upper respiratory infection is assessed.' },
  { re: /anxiety|gad-7/i, code: 'F41.1', why: 'Anxiety is reviewed.' },
  { re: /lipids|cholesterol|hyperlipid/i, code: 'E78.5', why: 'Lipids are addressed.' },
  { re: /check-up|annual/i, code: 'Z00.00', why: 'This is a general examination.' },
  { re: /exercise sheet|exercises/i, code: '97110', why: 'Exercises were taught. Only bill this if at least 8 minutes were spent.' },
];

export function suggestions(e) {
  const text = Object.values(e.note).join(' ');
  return RULES.filter((r) => r.re.test(text) && !e.codes.includes(r.code))
    .map((r) => ({ code: r.code, why: r.why, caution: r.caution && r.caution.test(text) ? r.cautionText : '' }));
}

export function render(el, ctx) {
  const { store } = ctx;
  const physician = ctx.persona !== 'Front desk';
  let query = '';
  const today = () => [...store.state.encounters].sort((a, b) => new Date(a.start) - new Date(b.start));
  let current = ctx.params?.[0] || store.state.lastChart || 'E-1020';

  function codeRow(code, e, locked) {
    const c = codeInfo(code);
    return html`<li class="ce-code"><span class="ce-code-id num">${code}</span><span class="ce-code-desc">${c.desc}<span class="t-xs muted"> · ${c.kind}${c.fee ? html` · ${fmt.money(c.fee, 'USD', 0)}` : ''}</span></span>
      ${locked ? '' : html`<button type="button" class="btn btn-sm btn-quiet" data-remove="${code}" aria-label="Remove ${code}">${icon('x', 'icon-sm')}</button>`}</li>`;
  }

  function draw() {
    const s = store.state;
    const e = s.encounters.find((x) => x.id === current) || today()[0];
    current = e.id;
    const p = patientOf(s, e);
    const doc = CLINICIANS.find((c) => c.id === e.clinician);
    const locked = e.status === 'Signed' || !physician;
    const gaps = claimGaps(e.codes);
    const claim = s.claims.find((c) => c.encounterId === e.id);
    const sugg = e.status === 'Signed' ? [] : suggestions(e);
    const matches = query.trim().length > 0 ? CODES.filter((c) => !e.codes.includes(c.code) && `${c.code} ${c.desc}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : [];
    const allergy = p.allergies !== 'None known';
    setHTML(el, html`<div class="ce">
      <div class="ce-bar">
        <div class="field ce-pick"><label class="label" for="ce-enc">Chart</label>
          <select class="select" id="ce-enc" data-enc>${today().map((x) => html`<option value="${x.id}" ${x.id === e.id ? html`selected` : ''}>${fmt.time(x.start)} · ${patientOf(s, x).name} · ${x.type} (${x.status === 'Signed' ? 'signed' : 'open'})</option>`)}</select></div>
        <div class="ce-banner" data-banner>
          <strong class="ce-name">${p.name}</strong>
          <span>${p.age} ${p.sex}</span><span>${p.payer}</span><span>${fmt.time(e.start)} · ${doc.name}</span>
          <span class="chip" data-tone="${allergy ? 'danger' : 'neutral'}">${allergy ? html`${icon('triangle-alert', 'icon-sm')} Allergy: ${p.allergies}` : 'No known allergies'}</span>
          <span class="chip" data-tone="${e.status === 'Signed' ? 'ok' : 'warn'}" data-chart-status>${e.status === 'Signed' ? `Signed ${fmt.time(e.signedAt)}` : 'Open chart'}</span>
        </div>
      </div>
      <div class="ce-grid">
        <section class="ce-col ce-summary" aria-labelledby="ce-sum-h">
          <h2 class="ce-h" id="ce-sum-h">Summary</h2>
          <h3 class="ce-sub">Problems</h3>${p.problems.length ? html`<ul class="ce-list">${p.problems.map((x) => html`<li>${x}</li>`)}</ul>` : html`<p class="t-sm muted">None recorded</p>`}
          <h3 class="ce-sub">Medicines</h3>${p.meds.length ? html`<ul class="ce-list">${p.meds.map((x) => html`<li>${x}</li>`)}</ul>` : html`<p class="t-sm muted">None</p>`}
          <h3 class="ce-sub">Vitals today</h3>
          <dl class="ce-vitals"><dt>BP</dt><dd class="num">${p.vitals.bp}</dd><dt>Heart rate</dt><dd class="num">${p.vitals.hr}</dd><dt>Temp °C</dt><dd class="num">${p.vitals.temp}</dd><dt>Weight kg</dt><dd class="num">${p.vitals.weight}</dd></dl>
        </section>
        <section class="ce-col" aria-labelledby="ce-note-h">
          <h2 class="ce-h" id="ce-note-h">Visit note · ${e.type}</h2>
          ${!physician ? html`<p class="t-sm muted" style="margin-bottom:.75rem">Front desk view: notes and codes are read-only. The treating clinician signs the chart.</p>` : ''}
          ${SECTIONS.map(([k, label]) => html`<div class="field ce-note"><label class="label" for="ce-${k}">${label}</label>
            <textarea class="textarea" id="ce-${k}" rows="${k === 'p' || k === 's' ? 3 : 2}" maxlength="800" data-note="${k}" ${locked ? html`readonly` : ''}>${e.note[k]}</textarea></div>`)}
        </section>
        <section class="ce-col ce-codes" aria-labelledby="ce-codes-h">
          <h2 class="ce-h" id="ce-codes-h">Codes and claim</h2>
          <div class="ce-check" data-claim-check data-ok="${!gaps.length}" role="status">
            ${gaps.length ? html`${icon('triangle-alert', 'icon-sm')} <span>Claim check: missing ${gaps.join(' and ')}.</span>`
              : html`${icon('circle-check', 'icon-sm')} <span>Claim check passed${claim ? html` · <span class="num">${claim.id}</span> · ${fmt.money(claim.amount, 'USD', 0)} · ${claim.status}` : ''}.</span>`}
          </div>
          <ul class="ce-codelist" data-codes>${e.codes.length ? e.codes.map((c) => codeRow(c, e, locked)) : html`<li class="t-sm muted">No codes yet.</li>`}</ul>
          ${!locked && sugg.length ? html`<h3 class="ce-sub">Suggested from the note</h3>
            <ul class="ce-sugg" data-suggestions>${sugg.map((g) => html`<li data-caution="${Boolean(g.caution)}">
              <div><span class="num"><strong>${g.code}</strong></span> ${codeInfo(g.code).desc}<p class="t-xs ${g.caution ? '' : 'muted'}">${g.caution || g.why}</p></div>
              <button type="button" class="btn btn-sm ${g.caution ? '' : 'btn-primary'}" data-add="${g.code}">${g.caution ? 'Add anyway' : 'Add'}</button></li>`)}</ul>` : ''}
          ${!locked ? html`<div class="field"><label class="label" for="ce-q">Find a code</label>
            <input class="input" id="ce-q" type="search" data-q value="${query}" placeholder="Code or words, e.g. vaccine" autocomplete="off"></div>
            <ul class="ce-sugg" data-matches aria-live="polite">${matches.map((c) => html`<li><div><span class="num"><strong>${c.code}</strong></span> ${c.desc}<p class="t-xs muted">${c.kind}</p></div>
              <button type="button" class="btn btn-sm" data-add="${c.code}">Add</button></li>`)}</ul>` : ''}
          ${e.status === 'Signed'
            ? html`<p class="t-sm" data-signed>${icon('lock', 'icon-sm')} Signed ${fmt.dateTime(e.signedAt)}${e.signedBy ? ` by ${e.signedBy}` : ''}. ${claim ? html`<a href="#/billing">See claim ${claim.id} in Billing</a>.` : ''}</p>`
            : physician ? html`<div class="ce-sign"><button type="button" class="btn btn-primary" data-sign aria-describedby="ce-sign-err">${icon('pen-line', 'icon-sm')} Sign chart</button>
              <span class="field-error" id="ce-sign-err" data-sign-err></span>${simLabel()}</div>` : ''}
        </section>
      </div></div>`);
  }

  const offs = [
    on(el, 'change', '[data-enc]', (e, sel) => { current = sel.value; query = ''; store.dispatch('chart:open', { id: current }); $('#ce-enc', el)?.focus(); }),
    on(el, 'change', '[data-note]', (ev, t) => store.dispatch('chart:note', { id: current, section: t.dataset.note, text: t.value.trim() })),
    on(el, 'input', '[data-q]', (ev, i) => { query = i.value; draw(); const q = $('#ce-q', el); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }),
    on(el, 'click', '[data-add]', (ev, b) => { store.dispatch('chart:code-add', { id: current, code: b.dataset.add }); query = ''; ctx.toast(`Added ${b.dataset.add}`); requestAnimationFrame(() => $('[data-sign]', el)?.focus()); }),
    on(el, 'click', '[data-remove]', (ev, b) => { store.dispatch('chart:code-remove', { id: current, code: b.dataset.remove }); requestAnimationFrame(() => $('#ce-codes-h', el)?.scrollIntoView({ block: 'nearest' })); }),
    on(el, 'click', '[data-sign]', async () => {
      const e = store.state.encounters.find((x) => x.id === current);
      const gaps = claimGaps(e.codes);
      if (gaps.length) {
        $('[data-sign-err]', el).textContent = `Add ${gaps.join(' and ')} before signing. A claim without one is rejected.`;
        $('[data-sign]', el).focus();
        return;
      }
      const ok = await ctx.confirmDialog('Sign this chart?', `${patientOf(store.state, e).name}, ${e.type}. Signed charts are locked; corrections are added as an addendum. The claim goes to Billing.`, 'Sign chart');
      if (!ok) return;
      store.dispatch('chart:sign', { id: current, by: ctx.product.demo.demoUser.name });
      ctx.toast('Chart signed; claim is ready in Billing');
      requestAnimationFrame(() => $('[data-signed] a', el)?.focus());
    }),
    store.subscribe((st, ev) => { if (ev !== 'chart:note') draw(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
