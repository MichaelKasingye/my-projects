// Roomscape drawings shared by Tour, Measure and Spaces: the floor plan (rooms, doors, tag markers, where you stand and
// which way you face) and a wall elevation (fixtures, doors, tag pins, optional measuring line). Units are metres.
import { html } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { ROOMS, DOORS, FIXTURES, KINDS, PEOPLE, roomOf, fixtureOf, area, m2, mm, wallLen, wallItems, planPoint, isAgent } from '../store.js';

const W = 9.5; const H = 7.55;
const ARROW = { N: 0, E: 90, S: 180, W: 270 };

/** @param {{here?: string, facing?: string, tags?: object[], interactive?: boolean, highlight?: string, mini?: boolean, title: string}} o */
export function floorPlan(o) {
  const pad = o.mini ? 0.25 : 0.6;
  return html`<svg class="rs-plan ${o.mini ? 'rs-plan-mini' : ''}" viewBox="${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2 + (o.mini ? 0 : 0.5)}" role="${o.interactive ? 'group' : 'img'}" aria-label="${o.title}">
    <rect class="rs-outline" x="0" y="0" width="${W}" height="${H}"/>
    ${ROOMS.map((r) => html`<g class="rs-room" data-room="${r.id}" data-here="${o.here === r.id}" data-hl="${o.highlight === r.id}" ${o.interactive ? html`tabindex="0" role="button" aria-label="${o.here === r.id ? `${r.name}, you are here` : `Walk to the ${r.name.toLowerCase()}`}"` : ''}>
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>
      ${o.mini ? '' : html`<text class="rs-rname" x="${r.x + r.w / 2}" y="${r.y + r.h / 2 - (r.w < 2.2 ? 0.1 : 0.05)}" text-anchor="middle">${r.w < 2.2 && r.name.length > 7 ? r.name.split(' ')[0] : r.name}</text>
      <text class="rs-rarea" x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 0.38}" text-anchor="middle">${m2(area(r))}</text>`}</g>`)}
    ${DOORS.map((d) => (d.o === 'h'
      ? html`<line class="rs-door" x1="${d.x}" x2="${d.x + d.w}" y1="${d.y}" y2="${d.y}"/>`
      : html`<line class="rs-door" x1="${d.x}" x2="${d.x}" y1="${d.y}" y2="${d.y + d.w}"/>`))}
    ${o.mini ? '' : html`<text class="rs-rarea" x="${6.75}" y="${H + 0.5}" text-anchor="middle">Entrance</text>`}
    ${(o.tags || []).map((t) => { const [x, y] = planPoint(fixtureOf(t.feature)); return html`<circle class="rs-mark" data-kind="${t.kind}" data-mark="${t.id}" cx="${x}" cy="${y}" r="0.17"><title>${t.id}: ${fixtureOf(t.feature).name}, ${t.kind.toLowerCase()}</title></circle>`; })}
    ${o.here ? (() => { const r = roomOf(o.here); const cx = r.x + r.w / 2; const cy = r.h < 2 ? r.y + r.h / 2 : Math.min(r.y + r.h - 0.5, r.y + r.h / 2 + 1.05); const cxx = r.h < 2 ? r.x + 0.35 : cx; return html`<g class="rs-you" transform="translate(${cxx} ${cy}) rotate(${ARROW[o.facing || 'N']}) scale(0.8)" aria-hidden="true"><path d="M0,-0.55 L0.32,0.05 L-0.32,0.05 Z"/><circle r="0.2"/></g>`; })() : ''}
  </svg>`;
}

/** @param {{room: string, wall: string, tags?: object[], interactive?: boolean, line?: object[], title: string, measure?: boolean}} o */
export function elevation(o) {
  const r = roomOf(o.room); const len = wallLen(r, o.wall); const ch = r.ceiling;
  const Y = (y) => ch - y; // height above the floor to SVG y
  const items = wallItems(o.room, o.wall);
  const fs = Math.max(0.12, Math.min(0.2, len / 34));
  const tagged = (o.tags || []).filter((t) => items.some((i) => i.id === t.feature));
  return html`<svg class="rs-elev" data-elev viewBox="${-0.35} ${-0.35} ${len + 0.7} ${ch + 0.85}" role="${o.interactive ? 'group' : 'img'}" aria-label="${o.title}">
    <rect class="rs-wall" x="0" y="0" width="${len}" height="${ch}"/>
    <line class="rs-floor" x1="-0.3" x2="${len + 0.3}" y1="${ch}" y2="${ch}"/>
    ${items.map((i) => {
      const small = i.h < 0.3;
      const lab = i.door ? (i.to ? `To ${roomOf(i.to).name.toLowerCase()}` : 'Front door') : i.name;
      const act = o.interactive && !o.measure;
      return html`<g class="rs-fix ${i.door ? 'rs-fix-door' : ''}" ${i.door ? html`data-go="${i.to}"` : html`data-feature="${i.id}"`} data-kind="${i.door ? 'door' : 'fixture'}"
        ${act && (!i.door || i.to) ? html`tabindex="0" role="button" aria-label="${i.door ? `Walk through: ${lab}` : `${i.name}: add a tag`}"` : ''}>
        <rect x="${i.x}" y="${Y(i.y0 + i.h)}" width="${i.w}" height="${i.h}"/>
        <text x="${i.x + i.w / 2}" y="${small ? Y(i.y0 + i.h) - 0.06 : Y(i.y0 + i.h / 2) + fs * 0.35}" text-anchor="middle" style="font-size:${fs}px">${!small && lab.length * fs * 0.55 > i.w ? lab.split(/[ ,]/)[0] : lab}</text></g>`;
    })}
    ${tagged.map((t, k) => { const i = items.find((x) => x.id === t.feature); const n = tagged.filter((u, j) => j < k && u.feature === t.feature).length; return html`<g class="rs-pin" data-kind="${t.kind}" data-pin="${t.id}" aria-hidden="true"><circle cx="${i.h < 0.3 ? i.x + i.w + 0.12 + n * 0.22 : i.x + i.w - 0.11 - n * 0.22}" cy="${i.h < 0.3 ? Y(i.y0 + i.h / 2) : Y(i.y0 + i.h) + 0.11}" r="0.08"/></g>`; })}
    <text class="rs-dim" x="${len / 2}" y="${ch + 0.38}" text-anchor="middle" style="font-size:${fs}px">${mm(len)} wide · ${mm(ch)} ceiling</text>
    ${o.line?.length ? html`<g class="rs-mline" aria-hidden="true">${o.line.map((p) => html`<circle cx="${p.x}" cy="${Y(p.y)}" r="${fs * 0.4}"/>`)}
      ${o.line.length === 2 ? html`<line x1="${o.line[0].x}" y1="${Y(o.line[0].y)}" x2="${o.line[1].x}" y2="${Y(o.line[1].y)}"/>` : ''}</g>` : ''}
  </svg>`;
}

/** Tag dialog: a fixture in the room, a kind and a note. Viewers default to a question for the agent. */
export function tagDialog(ctx, room, feature) {
  const fid = 'rs-tag';
  const fx = FIXTURES.filter((f) => f.room === room);
  const f = [
    { key: 'feature', label: 'Tag on', type: 'select', required: true, options: fx.map((x) => ({ value: x.id, label: x.name })) },
    { key: 'kind', label: 'Kind', type: 'select', required: true, options: KINDS },
    { key: 'note', label: 'Note', type: 'textarea', required: true, maxLength: 240, placeholder: isAgent(ctx) ? 'What a buyer should know about it' : 'Your question for the agent' },
  ];
  ctx.openDialog({
    title: `Tag in the ${roomOf(room).name.toLowerCase()}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${isAgent(ctx) ? 'Everyone viewing the tour sees agent notes.' : 'Questions go to the agent; the answer shows on the tag.'}</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, { feature: feature || fx[0].id, kind: isAgent(ctx) ? 'Note' : 'Question' })}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Add tag</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('textarea')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        v.note = v.note.trim();
        if (!showErrors(form, validate(f, v), fid)) return;
        ctx.store.dispatch('tag:add', { feature: v.feature, kind: v.kind, note: v.note, by: PEOPLE[ctx.persona] || PEOPLE.Viewer, persona: ctx.persona });
        dlg.close();
        ctx.toast(`Tag added to the ${fixtureOf(v.feature).name.toLowerCase()}`);
      });
    },
  });
}

/** Agent answer to a viewer's question. */
export function answerDialog(ctx, t) {
  const fid = 'rs-answer';
  const f = [{ key: 'answer', label: 'Answer', type: 'textarea', required: true, maxLength: 240 }];
  ctx.openDialog({
    title: `Answer ${t.id}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem"><strong>${t.by}</strong> asked about the ${fixtureOf(t.feature).name.toLowerCase()}: ${t.note}</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Send answer</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('textarea')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        v.answer = v.answer.trim();
        if (!showErrors(form, validate(f, v), fid)) return;
        ctx.store.dispatch('tag:answer', { id: t.id, answer: v.answer });
        dlg.close();
        ctx.toast(`${t.id} answered`);
      });
    },
  });
}
