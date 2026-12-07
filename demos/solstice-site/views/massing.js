// Massing (builder): the working massing's blocks as an ordered list with storeys and footprint, a site plan where
// blocks drag or move with the arrow keys, and floor area, coverage and plot ratio that update as the shape changes.
import { mount } from '../../../assets/js/modules/builder.js';
import { html, on, clamp } from '../../../assets/js/core/utils.js';
import { plan } from '../plan.js';
import { SITE, STOREY, gfa, gfaOf, issues, metrics } from '../analysis.js';
import { working, m2 } from '../store.js';

const fields = [
  { key: 'name', label: 'Name', required: true, maxLength: 40 },
  { key: 'storeys', label: 'Storeys', type: 'number', required: true, min: 1, max: 20, hint: `${STOREY} m floor to floor` },
  { key: 'w', label: 'Width, east to west (m)', type: 'number', required: true, min: 6, max: SITE.w },
  { key: 'd', label: 'Depth, north to south (m)', type: 'number', required: true, min: 6, max: SITE.h },
  { key: 'x', label: 'From the west boundary (m)', type: 'number', required: true, min: 0, max: SITE.w - 6 },
  { key: 'y', label: 'From the north boundary (m)', type: 'number', required: true, min: 0, max: SITE.h - 6 },
];

export function render(el, ctx) {
  const { store } = ctx;
  const off = mount(el, {
    ctx,
    collection: 'massings',
    stepsTitle: 'Blocks',
    previewTitle: 'Site plan',
    addEvent: 'massing:add',
    editEvent: 'massing:edit',
    stepTypes: [{
      type: 'block',
      label: 'Block',
      icon: 'box',
      fields,
      defaults: { name: 'New block', storeys: 4, w: 20, d: 12, x: 30, y: 40 },
      describe: (b) => `${b.name}: ${b.storeys} storeys, ${b.w} × ${b.d} m, ${m2(gfaOf(b))}`,
    }],
    toolbar: () => [{ label: 'Run sun analysis', primary: true, run: () => ctx.navigate('sun') }],
    preview: (doc) => {
      const m = metrics(doc.steps);
      const probs = issues(doc.steps);
      return html`<div class="ss-massing">
        ${plan({ blocks: doc.steps, interactive: true, title: `Site plan of ${SITE.name} with ${doc.steps.length} blocks` })}
        <dl class="ss-stats" data-stats>
          <div><dt>Floor area</dt><dd class="num" data-gfa>${m2(gfa(doc.steps))}</dd></div>
          <div><dt>Site coverage</dt><dd class="num">${Math.round(m.coverage)}%</dd></div>
          <div><dt>Plot ratio</dt><dd class="num">${m.plotRatio.toFixed(2)}</dd></div>
          <div><dt>Tallest</dt><dd class="num">${m.tallest} storeys, ${(m.tallest * STOREY).toFixed(1)} m</dd></div>
        </dl>
        ${probs.length ? html`<ul class="ss-issues" data-issues>${probs.map((p) => html`<li>${p}</li>`)}</ul>` : ''}
        <p class="t-xs muted">Drag a block, or focus it and use the arrow keys. Floor area is gross: footprint times storeys.</p>
      </div>`;
    },
  });

  const blockOf = (id) => working(store.state).steps.find((b) => b.id === id);
  const move = (id, x, y) => {
    const b = blockOf(id);
    const nx = clamp(Math.round(x), 0, SITE.w - b.w); const ny = clamp(Math.round(y), 0, SITE.h - b.d);
    if (nx !== b.x || ny !== b.y) store.dispatch('massing:move', { id, x: nx, y: ny });
  };
  const refocus = (id) => requestAnimationFrame(() => el.querySelector(`[data-block="${id}"]`)?.focus());

  let drag = null;
  const pt = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const offs = [
    on(el, 'keydown', '[data-block]', (e, g) => {
      const k = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
      if (!k) return;
      e.preventDefault();
      const b = blockOf(g.dataset.block);
      move(b.id, b.x + k[0], b.y + k[1]);
      refocus(b.id);
    }),
    on(el, 'pointerdown', '[data-block]', (e, g) => {
      const svg = g.ownerSVGElement; const b = blockOf(g.dataset.block); const p = pt(svg, e);
      drag = { id: b.id, g, svg, ox: p.x - b.x, oy: p.y - b.y, x: b.x, y: b.y, rect: g.querySelector('rect'), text: g.querySelector('text') };
      g.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    }),
    on(el, 'pointermove', '[data-block]', (e) => {
      if (!drag) return;
      const b = blockOf(drag.id); const p = pt(drag.svg, e);
      drag.x = clamp(Math.round(p.x - drag.ox), 0, SITE.w - b.w); drag.y = clamp(Math.round(p.y - drag.oy), 0, SITE.h - b.d);
      drag.rect.setAttribute('x', drag.x); drag.rect.setAttribute('y', drag.y);
      drag.text.setAttribute('x', drag.x + b.w / 2); drag.text.setAttribute('y', drag.y + b.d / 2 + 1.6);
    }),
    on(el, 'pointerup', '[data-block]', () => { if (!drag) return; const d = drag; drag = null; move(d.id, d.x, d.y); refocus(d.id); }),
  ];
  return () => { off(); offs.forEach((f) => f()); };
}
