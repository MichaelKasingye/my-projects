// Assessment (custom): the customer's eight photo angles, a scripted damage scan, and each detected panel on the vehicle outline
// with its size, confidence and the suggested repair-or-replace call.
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { ANGLES, PANELS, claimOf, detections } from '../store.js';
import { carSvg, legend } from './car.js';

const SEV_WORD = { 1: 'Minor', 2: 'Moderate', 3: 'Severe' };

export function render(el, ctx) {
  const { store } = ctx;
  let id = ctx.params?.[0] || 'MC-2087';
  let selected = '';
  let scanning = -1;
  let timer = null;

  function draw() {
    const s = store.state;
    const c = claimOf(s, id);
    const done = c.status !== 'New' && c.status !== 'Photos missing';
    const found = done ? detections(id) : [];
    const sel = found.find((d) => d.panel === selected) || found[0];
    selected = sel?.panel || '';
    const missing = 8 - c.photos;
    setHTML(el, html`<div class="pw-assess">
      <div class="pw-top">
        <div class="field pw-pick"><label class="label" for="pw-claim">Claim</label>
          <select class="select" id="pw-claim" data-claim>${s.claims.filter((x) => !['Approved'].includes(x.status) || x.id === id).map((x) => html`<option value="${x.id}" ${x.id === id ? html`selected` : ''}>${x.id} · ${x.vehicle.year} ${x.vehicle.make} ${x.vehicle.model} · ${x.status}</option>`)}</select></div>
        <p class="t-sm muted pw-incident">${c.holder} · ${c.vehicle.colour} · <span class="num">${c.vehicle.plate}</span> · ${c.incident}</p>
      </div>

      <section aria-labelledby="pw-ph-h">
        <h2 class="label" id="pw-ph-h">Customer photos, ${c.photos} of 8</h2>
        <ol class="pw-photos">${ANGLES.map((a, i) => html`<li data-have="${i < c.photos}" data-scan="${scanning === i}">
          ${i < c.photos ? icon('camera', 'icon-sm') : icon('image-off', 'icon-sm')}<span>${a}</span>${i < c.photos ? '' : html`<span class="t-xs">Missing</span>`}</li>`)}</ol>
      </section>

      ${!done ? html`<div class="panel pw-run"><div class="panel-body">
        ${missing ? html`<p><strong>${missing} angles missing.</strong> The scan needs all eight to see every panel.</p>
            <button type="button" class="btn" data-request>${icon('send', 'icon-sm')} Ask the customer for the missing photos</button>`
          : html`<p>${scanning >= 0 ? html`Reading photo ${scanning + 1} of 8: ${ANGLES[scanning].toLowerCase()}…` : 'Photos are complete. The scan marks every damaged panel and suggests repair or replace.'}</p>
            <button type="button" class="btn btn-primary btn-lg" data-run ${scanning >= 0 ? html`disabled` : ''}>${icon('scan-line', 'icon-sm')} Run photo assessment</button>`}
        <p class="sim-label" style="margin-top:.6rem">${icon('info', 'icon-sm')} Damage detection is simulated, scripted per claim</p></div></div>`
      : html`<div class="pw-result">
        <figure class="pw-map">${carSvg({ found, selected, label: `Damage on ${c.id}` })}${legend()}</figure>
        <section class="pw-found" aria-labelledby="pw-f-h">
          <h2 class="h4" id="pw-f-h">${found.length} damaged panels</h2>
          <ul class="pw-list" data-found>${found.map((d) => html`<li><button type="button" class="pw-item" data-pick="${d.panel}" aria-pressed="${d.panel === selected}">
            <span class="pw-sw sev${d.severity}" aria-hidden="true"></span><span><strong>${PANELS[d.panel].label}</strong><br><span class="t-xs muted">${d.damage}</span></span>
            <span class="chip" data-tone="${d.suggest === 'Replace' ? 'warn' : ''}">${d.suggest}</span></button></li>`)}</ul>
          ${sel ? html`<div class="pw-detail" data-detail aria-live="polite">
            <p class="label">${PANELS[sel.panel].label}</p>
            <dl class="kv"><dt>Damage</dt><dd>${sel.damage}</dd><dt>Severity</dt><dd>${SEV_WORD[sel.severity]}</dd>
              <dt>Confidence</dt><dd><span class="num">${Math.round(sel.confidence * 100)}%</span>${sel.confidence < 0.8 ? html` <span class="chip" data-tone="warn">Check</span>` : ''}</dd>
              <dt>Suggestion</dt><dd>${sel.suggest}</dd></dl>
            <p class="t-sm" style="margin-top:.5rem">${sel.why}</p>
            <p class="sim-label" style="margin-top:.5rem">${icon('info', 'icon-sm')} Simulated AI output</p></div>` : ''}
          <a class="btn btn-primary" href="#/estimate/${c.id}" data-to-estimate>${icon('calculator', 'icon-sm')} Draft the estimate</a>
          <p class="t-xs muted">Assessed ${fmt.ago(c.assessedAt || c.reported)}</p>
        </section></div>`}
    </div>`);
  }

  function run() {
    scanning = 0;
    draw();
    timer = setInterval(() => {
      scanning += 1;
      if (scanning >= 8) {
        clearInterval(timer); timer = null; scanning = -1;
        store.dispatch('assess:run', { id });
        ctx.toast(`${detections(id).length} damaged panels found`);
        $('[data-found] button', el)?.focus();
        return;
      }
      draw();
    }, 140);
  }

  const offs = [
    on(el, 'change', '[data-claim]', (_e, s) => { id = s.value; selected = ''; history.replaceState(null, '', `#/assess/${id}`); draw(); }),
    on(el, 'click', '[data-run]', run),
    on(el, 'click', '[data-request]', () => { ctx.toast('Photo request sent to the customer (simulated)'); store.dispatch('photos:request', { log: `Asked ${claimOf(store.state, id).holder} for missing photos on ${id}` }); }),
    on(el, 'click', '[data-pick]', (_e, b) => { selected = b.dataset.pick; draw(); $(`[data-pick="${selected}"]`, el).focus(); }),
    on(el, 'click', '[data-panel]', (_e, r) => { if (r.dataset.panel) { selected = r.dataset.panel; draw(); } }),
    store.subscribe(draw),
  ];
  draw();
  return () => { offs.forEach((f) => f()); if (timer) clearInterval(timer); };
}
