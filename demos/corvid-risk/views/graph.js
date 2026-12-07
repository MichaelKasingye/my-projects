// Link graph (custom): a radial network around one focus (an entity or a claim): its direct links on the inner ring,
// their other links on the outer ring. The side panel lists every node as a button (keyboard path) and opens a case for a ring.
import { html, setHTML, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { ENTITIES, KINDS, entity, alertOf, claimsFor, sharedEntities } from '../store.js';

const W = 760; const H = 640; const CX = W / 2; const CY = H / 2; const R1 = 145; const R2 = 255;
const isClaim = (id) => id.startsWith('CL-');
const money = (v) => fmt.money(v, 'USD', 0);
const OPEN = ['New', 'Review'];

function neighbours(s, id) {
  return isClaim(id) ? alertOf(s, id).links : claimsFor(s, id).map((x) => x.id);
}

/** Positions: focus in the centre, inner ring evenly spaced, outer ring at the mean angle of its inner links, spread apart. */
function layout(s, focus) {
  const pos = { [focus]: { x: CX, y: CY, ring: 0 } };
  const inner = neighbours(s, focus);
  inner.forEach((id, i) => {
    const t = -Math.PI / 2 + (i * 2 * Math.PI) / inner.length;
    pos[id] = { x: CX + R1 * Math.cos(t), y: CY + R1 * Math.sin(t), ring: 1, t };
  });
  const outer = {};
  inner.forEach((id) => neighbours(s, id).forEach((n) => { if (!(n in pos)) (outer[n] ||= []).push(pos[id].t); }));
  const list = Object.entries(outer).map(([id, ts]) => ({ id, t: Math.atan2(ts.reduce((a, t) => a + Math.sin(t), 0), ts.reduce((a, t) => a + Math.cos(t), 0)) })).sort((a, b) => a.t - b.t);
  const gap = Math.min(0.42, (2 * Math.PI) / Math.max(1, list.length));
  for (let i = 1; i < list.length; i += 1) if (list[i].t - list[i - 1].t < gap) list[i].t = list[i - 1].t + gap;
  list.forEach((o) => { pos[o.id] = { x: CX + R2 * Math.cos(o.t), y: CY + R2 * Math.sin(o.t), ring: 2, t: o.t }; });
  const edges = [];
  Object.keys(pos).forEach((a) => neighbours(s, a).forEach((b) => { if (b in pos && a < b) edges.push([a, b]); }));
  return { pos, edges };
}

function shape(id, p, s, focus) {
  const strong = id === focus;
  if (isClaim(id)) {
    const x = alertOf(s, id);
    return html`<g class="cr-node" data-node="${id}" data-kind="claim" data-score="${x.score >= 80 ? 'high' : x.score >= 60 ? 'mid' : 'low'}" data-focus="${strong}" data-status="${x.status}">
      <circle cx="${p.x}" cy="${p.y}" r="${strong ? 26 : 20}"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle" class="cr-score">${x.score}</text>
      <text x="${p.x}" y="${p.y + (strong ? 42 : 36)}" text-anchor="middle" class="cr-label">${id}</text><title>${id} · ${x.claimant} · score ${x.score} · ${x.status}</title></g>`;
  }
  const e = entity(id);
  const r = strong ? 20 : 14;
  const pts = {
    phone: `${p.x - r},${p.y - r} ${p.x + r},${p.y - r} ${p.x + r},${p.y + r} ${p.x - r},${p.y + r}`,
    address: `${p.x},${p.y - r * 1.3} ${p.x + r * 1.3},${p.y} ${p.x},${p.y + r * 1.3} ${p.x - r * 1.3},${p.y}`,
    repairer: `${p.x - r},${p.y - r * 0.6} ${p.x},${p.y - r * 1.2} ${p.x + r},${p.y - r * 0.6} ${p.x + r},${p.y + r * 0.6} ${p.x},${p.y + r * 1.2} ${p.x - r},${p.y + r * 0.6}`,
    bank: `${p.x - r * 1.2},${p.y - r * 0.8} ${p.x + r * 1.2},${p.y - r * 0.8} ${p.x + r * 1.2},${p.y + r * 0.8} ${p.x - r * 1.2},${p.y + r * 0.8}`,
  }[e.kind];
  return html`<g class="cr-node" data-node="${id}" data-kind="${e.kind}" data-focus="${strong}"><polygon points="${pts}"/>
    <text x="${p.x}" y="${p.y + r + 16}" text-anchor="middle" class="cr-label">${e.label}</text><title>${KINDS[e.kind]} ${e.label} · ${claimsFor(s, id).length} claims</title></g>`;
}

export function render(el, ctx) {
  const { store } = ctx;
  let focus = ctx.params?.[0] && (ENTITIES.some((e) => e.id === ctx.params[0]) || isClaim(ctx.params[0])) ? ctx.params[0] : 'ph1';
  let picked = null;
  if (ctx.params?.[0]) store.dispatch('graph:focus', { id: focus });

  function draw() {
    const s = store.state;
    const { pos, edges } = layout(s, focus);
    const inner = neighbours(s, focus);
    const ringClaims = isClaim(focus) ? [] : claimsFor(s, focus);
    if (picked === null) picked = new Set(ringClaims.filter((x) => OPEN.includes(x.status)).map((x) => x.id));
    const label = isClaim(focus) ? `${focus} · ${alertOf(s, focus).claimant}` : `${KINDS[entity(focus).kind]} ${entity(focus).label}`;
    const exposure = ringClaims.reduce((t, x) => t + x.amount, 0);
    const chosen = ringClaims.filter((x) => picked.has(x.id));
    const inCase = ringClaims.filter((x) => x.caseId);
    setHTML(el, html`<div class="cr-graph">
      <figure class="cr-canvas">
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Link graph centred on ${label}: ${inner.length} direct links, ${Object.keys(pos).length - inner.length - 1} further links">
          ${edges.map(([a, b]) => html`<line x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}" class="cr-edge" data-hot="${a === focus || b === focus}"/>`)}
          ${Object.entries(pos).sort((a, b) => b[1].ring - a[1].ring).map(([id, p]) => shape(id, p, s, focus))}
        </svg>
        <figcaption class="cr-legend"><span><i class="cr-k" data-kind="claim"></i>Claim, score inside</span><span><i class="cr-k" data-kind="phone"></i>Phone</span>
          <span><i class="cr-k" data-kind="address"></i>Address</span><span><i class="cr-k" data-kind="repairer"></i>Repairer</span><span><i class="cr-k" data-kind="bank"></i>Bank account</span></figcaption>
      </figure>
      <aside class="cr-side" aria-labelledby="cr-focus-h">
        <p class="label">Focus</p>
        <h2 class="h3" id="cr-focus-h" data-focus-label>${label}</h2>
        ${isClaim(focus) ? html`<p class="t-sm muted">Score ${alertOf(s, focus).score} · ${alertOf(s, focus).type} · ${money(alertOf(s, focus).amount)} · ${alertOf(s, focus).status}</p>`
          : html`<p class="t-sm muted">${ringClaims.length} claims, ${money(exposure)} claimed</p>`}

        ${!isClaim(focus) && ringClaims.length > 1 ? html`<form class="cr-case" data-case-form>
          <fieldset><legend class="label">Claims in this ring</legend>
            ${ringClaims.map((x) => html`<label class="check"><input type="checkbox" value="${x.id}" data-pick ${picked.has(x.id) ? html`checked` : ''} ${OPEN.includes(x.status) ? '' : html`disabled`}>
              <span><span class="num">${x.id}</span> ${x.claimant} · ${x.score}${x.caseId ? html` · <a href="#/cases">${x.caseId}</a>` : x.status === 'New' || x.status === 'Review' ? '' : ` · ${x.status}`}</span></label>`)}</fieldset>
          ${chosen.length >= 2 ? html`<div class="field"><label class="label" for="cr-title">Case title</label><input class="input" id="cr-title" maxlength="60" value="Shared ${KINDS[entity(focus).kind].toLowerCase()} ${entity(focus).label}" required></div>
            <button type="submit" class="btn btn-primary" data-create>Open a case for ${chosen.length} claims, ${money(chosen.reduce((t, x) => t + x.amount, 0))}</button>`
          : html`<p class="t-sm muted" data-case-note>${inCase.length ? `${inCase.length} of these claims are already in ${inCase[0].caseId}.` : 'Choose at least two open claims to open a case.'}</p>`}
        </form>` : ''}

        <p class="label" style="margin-top:1rem">Direct links</p>
        <ul class="cr-links" data-links>${inner.map((id) => html`<li><button type="button" class="link-btn" data-go="${id}">${isClaim(id) ? `${id} · ${alertOf(s, id).claimant}` : `${KINDS[entity(id).kind]}: ${entity(id).label}`}</button>
          <span class="t-xs muted">${isClaim(id) ? `score ${alertOf(s, id).score}` : `${claimsFor(s, id).length} claims`}</span></li>`)}</ul>
        <p class="label" style="margin-top:1rem">Strongest shared links</p>
        <ul class="cr-links">${sharedEntities(s).slice(0, 5).map((e) => html`<li><button type="button" class="link-btn" data-go="${e.id}" aria-current="${e.id === focus}">${KINDS[e.kind]}: ${e.label}</button><span class="t-xs muted">${e.n} claims</span></li>`)}</ul>
      </aside>
    </div>`);
  }

  function go(id) {
    focus = id; picked = null;
    history.replaceState(null, '', `#/graph/${id}`);
    store.dispatch('graph:focus', { id });
    $('[data-focus-label]', el)?.setAttribute('tabindex', '-1');
    $('[data-focus-label]', el)?.focus();
  }

  const offs = [
    on(el, 'click', '[data-go]', (_e, b) => go(b.dataset.go)),
    on(el, 'click', '[data-node]', (_e, g) => { if (g.dataset.node !== focus) go(g.dataset.node); }),
    on(el, 'change', '[data-pick]', (_e, c) => { if (c.checked) picked.add(c.value); else picked.delete(c.value); draw(); $(`[data-pick][value="${c.value}"]`, el)?.focus(); }),
    on(el, 'submit', '[data-case-form]', (e) => {
      e.preventDefault();
      const title = $('#cr-title', el).value.trim() || `Ring around ${entity(focus).label}`;
      store.dispatch('case:create', { ids: [...picked], title, focus });
      ctx.toast(`${store.state.lastCase} opened with ${picked.size} claims`);
      picked = null; draw();
    }),
    store.subscribe(() => draw()),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
