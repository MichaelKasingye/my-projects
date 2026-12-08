// Sun analysis (custom): shadows of the working massing at any time on 21 March, June or December, a sun-hours run over
// the open space with the 2-hour target, and saving the massing as an option once it has a current run.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { plan, legend } from '../plan.js';
import { DATES, TARGET, sunAt, sunTimes, shadows, sunHours, sig, fmtHour, metrics, NEIGHBOURS, SITE } from '../analysis.js';
import { working, nextLetter, m2, hrs, pct } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  const v = { date: store.state.lastRun?.date || 'mar', hour: 15, mode: store.state.lastRun ? 'hours' : 'time' };

  function planFor(blocks, d, res) {
    if (res) return plan({ blocks, title: `Sun hours on the open space, ${d.label}`, heat: { points: res.points, grid: res.grid, kind: 'sun' } });
    return plan({ blocks, title: `Shadows at ${fmtHour(v.hour)} on ${d.label}`, shadows: shadows(blocks.concat(NEIGHBOURS), sunAt(d.decl, v.hour)) });
  }
  function moveTime() {
    const d = DATES.find((x) => x.key === v.date);
    const sun = sunAt(d.decl, v.hour);
    setHTML($('[data-plan]', el), planFor(working(store.state).steps, d, null));
    $('[data-hour-out]', el).textContent = fmtHour(v.hour);
    $('[data-hour]', el).setAttribute('aria-valuetext', fmtHour(v.hour));
    $('[data-plan-title]', el).textContent = `Shadows at ${fmtHour(v.hour)}, ${d.label}`;
    $('[data-sun-pos]', el).textContent = `sun ${Math.round(sun.alt)}° high, from ${Math.round(sun.az)}°`;
  }

  function draw() {
    const s = store.state;
    const blocks = working(s).steps;
    const d = DATES.find((x) => x.key === v.date);
    const times = sunTimes(d.decl);
    v.hour = Math.min(Math.max(v.hour, times[0]), times[times.length - 1]);
    const sun = sunAt(d.decl, v.hour);
    const run = s.lastRun;
    const current = run && run.sig === sig(blocks) && run.date === v.date;
    const res = current ? sunHours(blocks, d.decl) : null;
    const showHours = v.mode === 'hours' && res;
    const m = metrics(blocks);
    setHTML(el, html`<div class="ss-sun">
      <div class="ss-controls">
        <div class="ss-seg" role="group" aria-label="Day of the year">${DATES.map((x) => html`<button type="button" class="btn btn-sm" data-date="${x.key}" aria-pressed="${x.key === v.date}">${x.label}</button>`)}</div>
        <div class="ss-seg" role="group" aria-label="Show">
          <button type="button" class="btn btn-sm" data-mode="time" aria-pressed="${!showHours}">Shadows at a time</button>
          <button type="button" class="btn btn-sm" data-mode="hours" aria-pressed="${!!showHours}" ${res ? '' : html`disabled`}>Sun hours</button></div>
        <button type="button" class="btn btn-primary" data-run>${current ? 'Run again' : `Run sun analysis for ${d.label}`}</button>
      </div>
      <div class="ss-sun-grid">
        <section class="panel"><div class="panel-head"><strong class="t-sm" data-plan-title>${showHours ? `Hours of direct sun, ${d.label}` : `Shadows at ${fmtHour(v.hour)}, ${d.label}`}</strong>
          <span class="t-xs muted" data-sun-pos>sun ${Math.round(sun.alt)}° high, from ${Math.round(sun.az)}°</span></div>
          <div class="panel-body">
            <div data-plan>${planFor(blocks, d, showHours ? res : null)}</div>
            ${showHours ? legend('sun') : html`<div class="ss-time">
              <label class="label" for="ss-hour">Time (solar)</label>
              <input type="range" id="ss-hour" data-hour min="${times[0]}" max="${times[times.length - 1]}" step="0.25" value="${v.hour}" aria-valuetext="${fmtHour(v.hour)}">
              <output for="ss-hour" class="num" data-hour-out>${fmtHour(v.hour)}</output>
              <span class="t-xs muted">sunrise ${fmtHour(times[0])}, sunset ${fmtHour(times[times.length - 1])}</span></div>${legend('shadow')}`}
          </div></section>
        <aside class="panel" aria-labelledby="ss-res-h"><div class="panel-head"><h2 class="h4" id="ss-res-h">Result</h2>${run ? html`<span class="t-xs muted">${fmt.ago(run.at)}</span>` : ''}</div>
          <div class="panel-body" data-result>
            ${current ? html`
              <dl class="ss-res">
                <div><dt>Average on open space</dt><dd class="num" data-avg>${hrs(res.avg)}</dd></div>
                <div><dt>Open space with ${TARGET.hours} h or more</dt><dd class="num" data-share>${pct(res.share)}</dd></div>
                <div><dt>Floor area</dt><dd class="num">${m2(m.gfa)}</dd></div>
              </dl>
              ${v.date === 'mar' ? html`<p class="ss-verdict" data-ok="${res.share >= TARGET.share}" data-verdict>${res.share >= TARGET.share ? `Meets the target: at least ${TARGET.share}% of the open space gets ${TARGET.hours} hours of sun on 21 March.` : `Misses the target: under ${TARGET.share}% of the open space gets ${TARGET.hours} hours of sun on 21 March.`}</p>`
                : html`<p class="t-sm muted">The ${TARGET.hours}-hour target is tested on 21 March. Run March to check it.</p>`}
              <button type="button" class="btn btn-primary" data-save style="width:100%">Save as Option ${nextLetter(s)}</button>`
            : html`<p class="t-sm" data-stale>${run ? 'The massing or the day has changed since the last run.' : 'No analysis has been run on this massing yet.'}</p>
              <p class="t-sm muted">Run the analysis to see hours of direct sun across the open space, then save the massing as an option to compare it.</p>`}
            <p class="t-xs muted">Simulated analysis: a fast approximation for early design, box shadows every 15 minutes at ${SITE.name}'s latitude, no reflected light. Confirm with a daylight consultant before planning.</p>
          </div></aside>
      </div></div>`);
  }

  function save() {
    const fid = 'ss-save';
    const letter = nextLetter(store.state);
    const f = [
      { key: 'name', label: 'Option name', required: true, maxLength: 20 },
      { key: 'title', label: 'Short description', required: true, maxLength: 60, placeholder: 'For example, Block B raised to 9 storeys' },
      { key: 'note', label: 'Note', type: 'textarea', maxLength: 240 },
    ];
    ctx.openDialog({
      title: 'Save as option',
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div style="display:grid;gap:.9rem">${renderFields(fid, f, { name: `Option ${letter}`, title: '', note: '' })}</div></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save option</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        form.querySelector('[name="title"], #ss-save-title')?.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const vals = readForm(form, f);
          const errs = validate(f, vals);
          if (store.state.options.some((o) => o.name.toLowerCase() === vals.name.trim().toLowerCase())) errs.name = `${vals.name} already exists. Choose another name.`;
          if (!showErrors(form, errs, fid)) return;
          store.dispatch('option:save', { name: vals.name.trim(), title: vals.title.trim(), note: vals.note.trim() });
          dlg.close();
          ctx.toast(`${vals.name.trim()} saved. Compare it in Options.`);
        });
      },
    });
  }

  const offs = [
    on(el, 'click', '[data-date]', (_e, b) => { v.date = b.dataset.date; v.mode = 'time'; draw(); $(`[data-date="${v.date}"]`, el)?.focus(); }),
    on(el, 'click', '[data-mode]', (_e, b) => { v.mode = b.dataset.mode; draw(); $(`[data-mode="${v.mode}"]`, el)?.focus(); }),
    on(el, 'input', '[data-hour]', (_e, r) => { v.hour = Number(r.value); moveTime(); }),
    on(el, 'click', '[data-run]', () => { v.mode = 'hours'; store.dispatch('sun:run', { date: v.date }); ctx.toast('Sun analysis complete'); }),
    on(el, 'click', '[data-save]', save),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
