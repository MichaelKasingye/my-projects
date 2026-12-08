// Tour (custom): the floor plan on the left (click or press Enter on a room to walk there, through the doors) and the room
// view on the right: turn to face each wall, walk through a door, or pick a fixture to tag it. The room's tags are listed
// with their answers.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { PROPERTY, WALLS, WALL_NAME, roomOf, fixtureOf, area, m2, mm, tagsIn, doorsOf, isAgent } from '../store.js';
import { floorPlan, elevation, tagDialog, answerDialog } from './draw.js';

const TONE = { Question: 'info', Note: 'neutral', Issue: 'warn' };

export function render(el, ctx) {
  const { store } = ctx;
  const want = ctx.params?.[0];
  if (want && roomOf(want) && want !== store.state.here) store.dispatch('walk', { to: want });

  function draw() {
    const s = store.state; const r = roomOf(s.here); const wall = s.facing[r.id] || 'N';
    const tags = tagsIn(s, r.id);
    setHTML(el, html`<div class="rs-tour">
      <section class="panel rs-planbox" aria-labelledby="rs-plan-h">
        <div class="panel-head"><div><h2 class="h4" id="rs-plan-h">${PROPERTY.name}</h2><span class="t-xs muted">${PROPERTY.floor} · ${PROPERTY.price}</span></div><span class="t-xs muted">${s.tags.length} tags</span></div>
        <div class="panel-body">${floorPlan({ here: r.id, facing: wall, tags: s.tags, interactive: true, title: `Floor plan. You are in the ${r.name.toLowerCase()}, facing the ${WALL_NAME[wall].toLowerCase()}. Choose a room to walk there.` })}
          <ul class="rs-legend t-xs" aria-label="Tag markers"><li><span class="rs-key" data-kind="Question"></span>Question</li><li><span class="rs-key" data-kind="Note"></span>Note</li><li><span class="rs-key" data-kind="Issue"></span>Issue</li></ul></div>
      </section>
      <section class="panel rs-roombox" aria-labelledby="rs-room-h" data-room-view="${r.id}">
        <div class="panel-head"><div><h2 class="h3" id="rs-room-h" tabindex="-1">${r.name}</h2><span class="t-sm muted">${m2(area(r))} · ${mm(r.w)} × ${mm(r.h)} · ceiling ${mm(r.ceiling)}</span></div>
          <button type="button" class="btn btn-primary btn-sm" data-tag>Add tag</button></div>
        <div class="panel-body">
          <p class="t-sm" style="margin-bottom:.75rem">${r.blurb}</p>
          <div class="rs-faces" role="group" aria-label="Face a wall">${WALLS.map((w) => html`<button type="button" class="btn btn-sm" data-face="${w}" aria-pressed="${w === wall}">${WALL_NAME[w]}</button>`)}</div>
          ${elevation({ room: r.id, wall, tags, interactive: true, title: `${r.name}, ${WALL_NAME[wall].toLowerCase()}. Choose a fixture to tag it, or a door to walk through.` })}
          <div class="rs-doors"><span class="t-xs muted">Doors</span>${doorsOf(r.id).filter((d) => d.to).map((d) => html`<button type="button" class="btn btn-sm" data-walk="${d.to}">${roomOf(d.to).name}</button>`)}</div>
        </div>
        <div class="rs-tags" data-room-tags>
          <h3 class="t-sm" style="font-weight:700">Tags in this room <span class="muted">(${tags.length})</span></h3>
          ${tags.length ? html`<ul>${tags.map((t) => html`<li data-tag-id="${t.id}"><span class="chip" data-tone="${TONE[t.kind]}">${t.kind}</span>
            <div><strong>${fixtureOf(t.feature).name}</strong> <span class="t-xs muted">${t.id} · ${t.by} · ${fmt.dateShort(t.at)}</span><br><span class="t-sm">${t.note}</span>
            ${t.answer ? html`<p class="t-sm rs-answer"><strong>Answer:</strong> ${t.answer}</p>` : (t.kind === 'Question' && isAgent(ctx) ? html`<br><button type="button" class="link-btn t-sm" data-answer="${t.id}">Answer</button>` : t.kind === 'Question' ? html`<br><span class="t-xs muted">Waiting for the agent</span>` : '')}</div></li>`)}</ul>`
            : html`<p class="t-sm muted">No tags yet. Choose a fixture in the room view to add one.</p>`}
        </div>
      </section></div>`);
  }

  const walk = (to) => {
    if (!to || to === store.state.here) return;
    store.dispatch('walk', { to });
    ctx.toast(`You are in the ${roomOf(to).name.toLowerCase()}`);
    $('#rs-room-h', el)?.focus?.();
  };
  const act = (e, g) => {
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    if (e.type === 'keydown') e.preventDefault();
    if (g.dataset.room) walk(g.dataset.room);
    else if (g.dataset.go !== undefined) walk(g.dataset.go);
    else if (g.dataset.feature) tagDialog(ctx, store.state.here, g.dataset.feature);
  };
  const offs = [
    ...['click', 'keydown'].map((ev) => on(el, ev, '[data-room][role="button"], [data-go][role="button"], [data-feature][role="button"]', act)),
    on(el, 'click', '[data-walk]', (_e, b) => walk(b.dataset.walk)),
    on(el, 'click', '[data-face]', (_e, b) => { store.dispatch('face', { room: store.state.here, wall: b.dataset.face }); $(`[data-face="${b.dataset.face}"]`, el)?.focus(); }),
    on(el, 'click', '[data-tag]', () => tagDialog(ctx, store.state.here)),
    on(el, 'click', '[data-answer]', (_e, b) => answerDialog(ctx, store.state.tags.find((t) => t.id === b.dataset.answer))),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
