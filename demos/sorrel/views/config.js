// History (records-workspace): past assessments with their care level.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { LEVELS, symptomLabel } from '../store.js';

const TONES = Object.fromEntries(Object.values(LEVELS).map((l) => [l.label, l.tone]));

export const history = (ctx) => ({
  collection: 'assessments',
  label: 'assessment',
  labelPlural: 'assessments',
  titleField: 'symptom',
  search: ['symptom', 'id', 'level'],
  searchPlaceholder: 'Symptom or reference',
  columns: [
    { key: 'at', label: 'Date', render: (r) => html`<span class="num">${fmt.dateShort(r.at)}</span>`, sortValue: (r) => r.at },
    { key: 'symptom', label: 'Main symptom', render: (r) => html`<strong>${symptomLabel(r.symptom)}</strong>` },
    { key: 'careLevel', label: 'Care level', render: (r) => html`<span class="chip" data-tone="${LEVELS[r.level].tone}">${LEVELS[r.level].label}</span>`, sortValue: (r) => LEVELS[r.level].rank },
    { key: 'shared', label: 'Shared', render: (r) => (r.shared ? 'Yes' : 'No') },
  ],
  defaultSort: { key: 'at', dir: 'desc' },
  emptyTitle: 'No assessments yet',
  emptyText: html`<a href="#/assess">Start one</a>; it takes about three minutes.`,
  detail: {
    title: (r) => `${symptomLabel(r.symptom)} · ${fmt.dateShort(r.at)}`,
    fields: [
      { key: 'level', label: 'Care level', render: (r) => LEVELS[r.level].label },
      { key: 'answers', label: 'Answers', render: (r) => Object.entries(r.answers).map(([k, v]) => `${k}: ${v}`).join(' · ') },
      { key: 'minutes', label: 'Time taken', render: (r) => `${r.minutes} min` },
      { key: 'id', label: 'Reference' },
    ],
    actions: [{ label: 'Open result', primary: true, run: (r, c) => c.navigate('result', r.id) }],
  },
  ctx,
});
