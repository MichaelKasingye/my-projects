// Shared dialogs: raise a scouting task for a plot, and record a task's finding.
import { html } from '../../../assets/js/core/utils.js';
import { OFFICERS, FINDINGS, deviation, plotOf, health } from '../store.js';

export function raiseTask(ctx, plotId, after) {
  const p = plotOf(ctx.store.state, plotId);
  const open = ctx.store.state.tasks.find((t) => t.plot === plotId && t.status === 'Open');
  if (open) { ctx.toast(`${plotId} already has an open task, ${open.id}`); return; }
  const due = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  ctx.openDialog({
    title: `Scouting task for ${plotId}`,
    label: 'raise',
    body: html`<form id="ci-raise" novalidate style="display:grid;gap:.9rem">
      <p class="t-sm muted">${p.crop} · ${p.ha} ha · ${p.farmer} · ${health(p)}, ${deviation(p).toFixed(2)} against the curve</p>
      <div class="field"><label class="label" for="ci-reason">What to check</label><input class="input" id="ci-reason" maxlength="80" value="Index ${Math.abs(deviation(p)).toFixed(2)} below the ${p.crop.toLowerCase()} curve, falling"></div>
      <div class="field"><label class="label" for="ci-officer">Field officer</label><select class="select" id="ci-officer">${OFFICERS.map((o) => html`<option>${o}</option>`)}</select></div>
      <div class="field"><label class="label" for="ci-due">Visit by</label><input class="input" id="ci-due" type="date" value="${due}" min="${new Date().toISOString().slice(0, 10)}" aria-describedby="ci-due-err"><span class="field-error" id="ci-due-err"></span></div>
    </form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="ci-raise">Send to officer</button>`,
    onMount: (dlg) => {
      const f = dlg.querySelector('form');
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = f.querySelector('#ci-due').value;
        if (!d || d < new Date().toISOString().slice(0, 10)) { dlg.querySelector('#ci-due-err').textContent = 'Choose today or a later date.'; return; }
        ctx.store.dispatch('scout:raise', { plot: plotId, reason: f.querySelector('#ci-reason').value.trim() || 'Check crop health', officer: f.querySelector('#ci-officer').value, due: new Date(`${d}T12:00`).toISOString() });
        dlg.close();
        ctx.toast(`Task sent to ${f.querySelector('#ci-officer').value}`);
        after?.();
      });
      f.querySelector('#ci-reason').focus();
    },
  });
}

export function recordFinding(ctx, task) {
  ctx.openDialog({
    title: `Finding for ${task.plot}`,
    label: 'finding',
    body: html`<form id="ci-find" novalidate style="display:grid;gap:.9rem">
      <p class="t-sm muted">${task.id} · ${task.reason}</p>
      <div class="field"><label class="label" for="ci-what">What did you find?</label><select class="select" id="ci-what" aria-describedby="ci-what-err"><option value="">Choose</option>${Object.keys(FINDINGS).map((k) => html`<option>${k}</option>`)}</select><span class="field-error" id="ci-what-err"></span></div>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="label">Severity</legend>
        <div class="flex gap-3">${['Light', 'Moderate', 'Severe'].map((s, i) => html`<label class="check"><input type="radio" name="sev" value="${s}" ${i === 1 ? html`checked` : ''}> ${s}</label>`)}</div></fieldset>
      <div class="field"><label class="label" for="ci-aff">Share of the plot affected, %</label><input class="input num" id="ci-aff" inputmode="numeric" maxlength="3" value="40" aria-describedby="ci-aff-err"><span class="field-error" id="ci-aff-err"></span></div>
    </form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="ci-find">Save finding</button>`,
    onMount: (dlg) => {
      const f = dlg.querySelector('form');
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const what = f.querySelector('#ci-what').value;
        const aff = Number(f.querySelector('#ci-aff').value);
        dlg.querySelector('#ci-what-err').textContent = what ? '' : 'Choose what you found.';
        dlg.querySelector('#ci-aff-err').textContent = Number.isInteger(aff) && aff >= 0 && aff <= 100 ? '' : 'Enter a whole number from 0 to 100.';
        if (!what || !(Number.isInteger(aff) && aff >= 0 && aff <= 100)) return;
        ctx.store.dispatch('scout:complete', { id: task.id, finding: what, severity: f.querySelector('input[name="sev"]:checked').value, affected: what === 'No issue found' ? 0 : aff });
        dlg.close();
        const a = ctx.store.state.lastAdjustment;
        ctx.toast(`Saved. Forecast ${a.delta >= 0 ? '+' : '−'}${Math.abs(a.delta).toFixed(1)} t`);
      });
      f.querySelector('#ci-what').focus();
    },
  });
}
