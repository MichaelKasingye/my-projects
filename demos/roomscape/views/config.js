// Roomscape configured views: Tags (every tag across the flat, answered by the agent) and Spaces (a card per room with
// its outline on the plan, size and tag count, and a button to walk there).
import { html } from '../../../assets/js/core/utils.js';
import { ROOMS, KINDS, roomOf, fixtureOf, area, m2, mm, tagsIn, isAgent } from '../store.js';
import { floorPlan, answerDialog } from './draw.js';

export const tags = (ctx) => ({
  collection: 'tags',
  label: 'tag',
  labelPlural: 'tags',
  titleField: 'id',
  search: ['note', 'by', 'id', 'answer'],
  searchPlaceholder: 'Note, person or tag number',
  summary: (rows) => { const open = rows.filter((t) => t.status === 'Open').length; return html`<p class="t-sm" data-open-questions>${open ? html`<strong>${open} ${open === 1 ? 'question waits' : 'questions wait'}</strong> for the agent.` : 'Every question is answered.'} Tags show as markers on the plan.</p>`; },
  columns: [
    { key: 'id', label: 'Tag' },
    { key: 'room', label: 'Where', render: (t) => html`<div><strong>${fixtureOf(t.feature).name}</strong><br><span class="t-xs muted">${roomOf(t.room).name}</span></div>`, sortValue: (t) => roomOf(t.room).name },
    { key: 'kind', label: 'Kind' },
    { key: 'note', label: 'Note', render: (t) => html`<span class="t-sm">${t.note}</span>${t.answer ? html`<br><span class="t-xs muted">Answer: ${t.answer}</span>` : ''}` },
    { key: 'by', label: 'By' },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: { Open: 'warn', Answered: 'ok', Noted: 'neutral' } },
  filters: [
    { key: 'room', label: 'Room', options: ROOMS.map((r) => r.id), optionLabel: (v) => roomOf(v).name },
    { key: 'kind', label: 'Kind', options: KINDS },
    { key: 'status', label: 'Status', options: ['Open', 'Answered', 'Noted'] },
  ],
  defaultSort: { key: 'id', dir: 'desc' },
  detail: {
    title: (t) => `${t.id} · ${fixtureOf(t.feature).name}`,
    fields: [
      { label: 'Room', render: (t) => roomOf(t.room).name },
      { label: 'Kind', render: (t) => t.kind },
      { label: 'Note', render: (t) => t.note },
      { label: 'Answer', render: (t) => t.answer || (t.kind === 'Question' ? 'Not answered yet' : 'Not a question') },
      { label: 'By', render: (t) => `${t.by} (${t.persona})` },
    ],
    actions: [
      { label: 'Show in the room', primary: true, run: (t, x) => { x.store.dispatch('face', { room: t.room, wall: fixtureOf(t.feature).wall }); x.navigate('tour', t.room); return true; } },
      { label: 'Answer', when: (t, x) => isAgent(x) && t.status === 'Open', run: (t, x) => { answerDialog(x, t); return true; } },
      { label: 'Remove', when: (_t, x) => isAgent(x), run: (t, x) => { x.confirmDialog(`Remove ${t.id}`, `${t.by}'s ${t.kind.toLowerCase()} on the ${fixtureOf(t.feature).name.toLowerCase()} is deleted for everyone.`, 'Remove').then((ok) => { if (ok) { x.store.dispatch('tag:remove', { id: t.id }); x.toast(`${t.id} removed`); } }); return true; } },
    ],
  },
});

export const spaces = () => ({
  collection: 'rooms',
  search: ['name', 'kind', 'blurb'],
  searchPlaceholder: 'Room or feature',
  filters: [{ key: 'kind', label: 'Type' }],
  noun: 'rooms',
  minWidth: '15rem',
  image: (r, _ctx, big) => html`<div class="rs-thumb ${big ? 'rs-thumb-big' : ''}">${floorPlan({ highlight: r.id, mini: true, title: `${r.name} on the floor plan` })}</div>`,
  title: (r) => r.name,
  subtitle: (r) => `${m2(area(r))} · ${mm(r.w)} × ${mm(r.h)}`,
  meta: (r, ctx) => { const n = tagsIn(ctx.store.state, r.id).length; return `Ceiling ${mm(r.ceiling)} · ${n} ${n === 1 ? 'tag' : 'tags'}`; },
  detail: (r, ctx) => html`<p>${r.blurb}</p><p class="t-sm muted" style="margin-top:.5rem">${r.kind} · ceiling ${mm(r.ceiling)} · ${tagsIn(ctx.store.state, r.id).length} tags</p>`,
  select: { label: 'Walk here', run: (r, ctx) => ctx.navigate('tour', r.id) },
});
