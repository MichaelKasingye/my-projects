// Flows (custom): the flow list and a builder that draws the open flow as a column of steps with an insert point
// between each. Each message shows the modelled contacts it reaches and the orders it brings back. Edits to a live flow
// are held as a draft and compared with the live version until they are put live or discarded.
import { html, setHTML, on, $, icon } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { simulate, stepsOf, liveRevenue, publishProblem, usd, num, hoursText, stepText, SMS_REACH } from '../store.js';

const TONES = { Live: 'ok', Draft: 'muted', Paused: 'warn' };
const KINDS = [{ value: 'email', label: 'Email' }, { value: 'sms', label: 'SMS' }, { value: 'wait', label: 'Wait' }, { value: 'condition', label: 'Condition' }];
const TESTS = ['Placed an order', 'Clicked a link', 'Opened an email'];
const ICON = { email: 'mail', sms: 'message-square', wait: 'clock', condition: 'split' };
/** Scripted subject-line suggestions, by flow. */
const SUBJECTS = {
  'Abandoned cart': ['Your basket is saved for 48 hours', 'Still deciding? Here is what others chose', 'The linen you picked is nearly gone'],
  Welcome: ['Five things we make by hand', 'Meet the people behind Fernhill', 'A first look at the spring range'],
  'Post-purchase': ['How did your order arrive?', 'Three ways to style your new throw', 'Wash it, love it, keep it for years'],
  'Win-back': ['It has been a while: here is what is new', 'Your favourites are back in stock', 'A small thank-you for coming back'],
};

const fieldsFor = (kind) => {
  const before = { key: 'wait', label: 'Wait before sending, hours', type: 'number', min: 0, max: 720, hint: '0 sends straight after the step above.' };
  if (kind === 'wait') return [{ key: 'hours', label: 'Wait, hours', type: 'number', required: true, min: 1, max: 720 }];
  if (kind === 'email') return [before, { key: 'subject', label: 'Subject line', required: true, maxLength: 80 }];
  if (kind === 'sms') return [before, { key: 'text', label: 'Message', type: 'textarea', required: true, maxLength: 160, hint: 'Up to 160 characters. Include "Reply STOP to opt out". Sent between 08:00 and 21:00 only.' }];
  if (kind === 'condition') return [{ key: 'test', label: 'Leave the flow if the contact has', type: 'select', required: true, options: TESTS }];
  return [];
};

export function render(el, ctx) {
  const { store } = ctx;
  if (ctx.params?.[0] && store.state.flows.some((f) => f.id === ctx.params[0])) store.dispatch('flow:open', { id: ctx.params[0] });

  const flowOf = () => store.state.flows.find((f) => f.id === store.state.openFlow) || store.state.flows[0];

  function stepDialog(f, at) {
    const fid = 'mm-step';
    let kind = '';
    const list = stepsOf(f);
    ctx.openDialog({
      title: `Add a step to ${f.name}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <p class="t-sm muted" style="margin-bottom:.75rem">After: ${at === 0 ? `trigger (${f.trigger})` : stepText(list[at - 1])}</p>
        <div style="display:grid;gap:.9rem">${renderFields(fid, [{ key: 'kind', label: 'Step', type: 'select', required: true, options: KINDS }], {})}<div style="display:grid;gap:.9rem" data-kind-fields></div></div></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Add step</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        const box = $('[data-kind-fields]', form);
        const drawKind = () => {
          setHTML(box, html`${renderFields(fid, fieldsFor(kind), { wait: 0 })}
            ${kind === 'email' && SUBJECTS[f.name] ? html`<div><button type="button" class="btn btn-sm" data-suggest>${icon('sparkles', 'icon-sm')} Suggest subject lines</button><div data-suggestions></div></div>` : ''}
            ${kind === 'sms' ? html`<p class="t-xs muted" data-count aria-live="polite">0 of 160 characters. Reaches the ${Math.round(SMS_REACH * 100)}% of contacts with SMS consent.</p>` : ''}`);
        };
        $(`#${fid}-kind`, form).addEventListener('change', (e) => { kind = e.target.value; drawKind(); });
        form.addEventListener('input', (e) => { if (e.target.id === `${fid}-text`) $('[data-count]', form).textContent = `${e.target.value.length} of 160 characters. Reaches the ${Math.round(SMS_REACH * 100)}% of contacts with SMS consent.`; });
        form.addEventListener('click', (e) => {
          if (e.target.closest('[data-suggest]')) {
            setHTML($('[data-suggestions]', form), html`<p class="sim-label" style="margin:.5rem 0 .3rem">Simulated suggestions, scripted for this demo</p>
              <ul class="mm-sugg">${SUBJECTS[f.name].map((x) => html`<li><button type="button" class="btn btn-sm" data-subject="${x}">${x}</button></li>`)}</ul>`);
            $('[data-subject]', form).focus();
          }
          const sb = e.target.closest('[data-subject]');
          if (sb) { $(`#${fid}-subject`, form).value = sb.dataset.subject; $(`#${fid}-subject`, form).focus(); }
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const fields = [{ key: 'kind', label: 'Step', type: 'select', required: true, options: KINDS }, ...fieldsFor(kind)];
          const v = readForm(form, fields);
          const errs = { ...validate(fields, v) };
          if (kind === 'sms' && v.text && !/\bSTOP\b/i.test(v.text)) errs.text = 'Add an opt-out, such as "Reply STOP to opt out".';
          if (kind === 'sms' && list.some((x) => x.kind === 'sms')) errs.kind = `${f.name} already sends an SMS. One SMS per flow keeps opt-outs down.`;
          if (kind === 'wait' && (list[at - 1]?.kind === 'wait' || list[at]?.kind === 'wait')) errs.hours = 'There is already a wait here. Remove it or add a message between the two.';
          if (!showErrors(form, errs, fid)) return;
          const steps = [];
          if ((kind === 'email' || kind === 'sms') && v.wait > 0) steps.push({ kind: 'wait', hours: v.wait });
          if (kind === 'wait') steps.push({ kind: 'wait', hours: v.hours });
          if (kind === 'email') steps.push({ kind: 'email', subject: v.subject.trim() });
          if (kind === 'sms') steps.push({ kind: 'sms', text: v.text.trim() });
          if (kind === 'condition') steps.push({ kind: 'condition', test: v.test });
          store.dispatch('flow:insert', { id: f.id, at, steps });
          dlg.close();
          ctx.toast(f.status === 'Live' ? `${KINDS.find((k) => k.value === kind).label} step added. Put the changes live to start using it.` : `${KINDS.find((k) => k.value === kind).label} step added`);
          ($('[data-publish]', el) || $(`[data-insert="${at}"]`, el))?.focus();
        });
        $(`#${fid}-kind`, form).focus();
      },
    });
  }

  function node(f, st, i, sim) {
    const p = sim.per[i];
    return html`<li class="mm-node" data-step="${i}" data-kind="${st.kind}">
      <div class="mm-card">
        <span class="mm-ico" aria-hidden="true">${icon(ICON[st.kind], 'icon-sm')}</span>
        <div class="mm-body">
          <p class="mm-kind">${KINDS.find((k) => k.value === st.kind).label}</p>
          <p class="mm-text">${st.kind === 'wait' ? hoursText(st.hours) : st.kind === 'email' ? st.subject : st.kind === 'sms' ? st.text : html`Has the contact ${st.test.toLowerCase()}?`}</p>
          ${p ? html`<p class="t-xs muted" data-reach>Reaches about ${num(p.reached)}${st.kind === 'sms' ? ' with SMS consent' : ''} · about ${num(p.converted)} orders</p>` : ''}
          ${st.kind === 'condition' ? html`<p class="t-xs mm-exit">Yes: leaves the flow. No: continues below.</p>` : ''}
        </div>
        <button type="button" class="btn btn-ghost btn-sm mm-x" data-remove="${i}" aria-label="Remove step ${i + 1}: ${stepText(st)}">${icon('x', 'icon-sm')}</button>
      </div>
    </li>
    ${insertPoint(f, i + 1, st)}`;
  }
  const insertPoint = (f, at, after) => html`<li class="mm-gap"><button type="button" class="mm-add" data-insert="${at}" aria-label="Add a step after ${after ? stepText(after) : 'the trigger'}">${icon('plus', 'icon-sm')}<span>Add step</span></button></li>`;

  function draw() {
    const s = store.state; const f = flowOf();
    const steps = stepsOf(f);
    const sim = simulate(f, steps);
    const live = simulate(f, f.steps);
    const problem = publishProblem(steps);
    setHTML(el, html`<div class="mm-flows">
      <nav class="mm-list" aria-label="Flows"><ul>${s.flows.map((x) => html`<li><button type="button" class="mm-flow" data-flow="${x.id}" aria-current="${x.id === f.id ? 'true' : 'false'}">
        <span class="mm-flow-name">${x.name}</span><span class="chip" data-tone="${TONES[x.status]}">${x.status}</span>
        <span class="t-xs muted">${x.trigger}</span><span class="t-xs num">${x.status === 'Live' ? `${usd(liveRevenue(x))} / 30 days` : 'Not sending'}${x.draft ? ' · unsaved draft' : ''}</span>
      </button></li>`)}</ul></nav>
      <section class="panel mm-builder" aria-labelledby="mm-h">
        <div class="panel-head mm-head">
          <div><h2 class="h4" id="mm-h">${f.name}</h2><p class="t-sm muted">Trigger: ${f.trigger} · ${num(f.entrants)} contacts enter every 30 days · average order ${usd(f.aov)}</p></div>
          <div class="mm-actions">
            <span class="chip" data-tone="${TONES[f.status]}">${f.status}${f.draft ? ', draft changes' : ''}</span>
            ${f.draft ? html`<button type="button" class="btn" data-discard>Discard changes</button><button type="button" class="btn btn-primary" data-publish>Put changes live</button>` : ''}
            ${!f.draft && f.status !== 'Live' ? html`<button type="button" class="btn btn-primary" data-publish>Turn live</button>` : ''}
            ${!f.draft && f.status === 'Live' ? html`<button type="button" class="btn" data-pause>Pause</button>` : ''}
          </div>
        </div>
        <div class="panel-body">
          <p class="mm-proj" data-projection>Projected over 30 days: <strong>${num(sim.converted)} orders (${(sim.rate * 100).toFixed(1)}% of contacts) · ${usd(sim.revenue)}</strong>${f.draft ? html`<span class="t-sm"> · live version: ${num(live.converted)} orders, ${usd(live.revenue)}</span>` : ''}</p>
          ${problem && (f.draft || f.status !== 'Live') ? html`<p class="t-sm mm-warn" data-problem>${problem}</p>` : ''}
          <ol class="mm-canvas" aria-label="Steps in ${f.name}">
            <li class="mm-node" data-kind="trigger"><div class="mm-card mm-trigger"><span class="mm-ico" aria-hidden="true">${icon('zap', 'icon-sm')}</span><div class="mm-body"><p class="mm-kind">Trigger</p><p class="mm-text">${f.trigger}</p></div></div></li>
            ${insertPoint(f, 0, null)}
            ${steps.map((st, i) => node(f, st, i, sim))}
          </ol>
          <p class="t-xs muted">Model: each email converts ${(f.rate * 100).toFixed(0)}% of the contacts still in the flow, halving with each later email; an SMS converts ${(f.rate * 140).toFixed(1)}% of those with SMS consent. Fictional data.</p>
        </div>
      </section>
    </div>`);
  }

  const offs = [
    on(el, 'click', '[data-flow]', (_e, b) => { store.dispatch('flow:open', { id: b.dataset.flow }); $(`[data-flow="${b.dataset.flow}"]`, el)?.focus(); }),
    on(el, 'click', '[data-insert]', (_e, b) => stepDialog(flowOf(), Number(b.dataset.insert))),
    on(el, 'click', '[data-remove]', (_e, b) => {
      const f = flowOf(); const i = Number(b.dataset.remove); const st = stepsOf(f)[i];
      ctx.confirmDialog(`Remove this step from ${f.name}?`, `${stepText(st)}.${f.status === 'Live' ? ' The live flow keeps sending until you put the changes live.' : ''}`, 'Remove').then((ok) => {
        if (!ok) return; store.dispatch('flow:remove', { id: f.id, at: i }); ctx.toast('Step removed'); $(`[data-insert="${i}"]`, el)?.focus();
      });
    }),
    on(el, 'click', '[data-publish]', () => {
      const f = flowOf(); const problem = publishProblem(stepsOf(f));
      if (problem) { ctx.toast(problem, { tone: 'danger' }); return; }
      const before = liveRevenue(f);
      store.dispatch('flow:publish', { id: f.id });
      ctx.toast(`${f.name} is live. Projected ${usd(liveRevenue(store.state.flows.find((x) => x.id === f.id)))} over 30 days, was ${usd(before)}.`);
      $('[data-pause]', el)?.focus();
    }),
    on(el, 'click', '[data-discard]', () => {
      const f = flowOf();
      ctx.confirmDialog(`Discard changes to ${f.name}?`, 'The flow goes back to the live version.', 'Discard').then((ok) => { if (ok) { store.dispatch('flow:discard', { id: f.id }); ctx.toast('Changes discarded'); $('[data-pause]', el)?.focus(); } });
    }),
    on(el, 'click', '[data-pause]', () => {
      const f = flowOf();
      ctx.confirmDialog(`Pause ${f.name}?`, `Contacts stop entering and no ${f.name.toLowerCase()} messages go out until you turn it live again.`, 'Pause').then((ok) => { if (ok) { store.dispatch('flow:pause', { id: f.id }); ctx.toast(`${f.name} paused`); $('[data-publish]', el)?.focus(); } });
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
