// Module configurations: Encounters (records-workspace) and Insights (analytics).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { lineChart, barChart } from '../../../assets/js/core/chart.js';

const TONES = { Signed: 'ok', Draft: 'warn', Transcribed: 'info', Recording: 'info', Scheduled: 'neutral' };

export const encounters = (ctx) => ({
  collection: 'encounters',
  label: 'encounter',
  labelPlural: 'encounters',
  titleField: 'patient',
  search: ['patient', 'reason', 'id'],
  searchPlaceholder: 'Patient or reason',
  columns: [
    { key: 'start', label: 'Time', render: (r) => html`<span class="num">${fmt.time(r.start)}</span>`, sortValue: (r) => r.start },
    { key: 'patient', label: 'Patient', render: (r) => html`<strong>${r.patient}</strong> <span class="muted t-sm">${r.age}</span>` },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Note' },
    { key: 'docMinutes', label: 'Doc time', align: 'r', render: (r) => html`<span class="num">${r.docMinutes ? `${r.docMinutes} min` : '—'}</span>`, sortValue: (r) => r.docMinutes || 0 },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'status', label: 'Note status', options: ['Signed', 'Draft', 'Transcribed', 'Recording', 'Scheduled'] }],
  defaultSort: { key: 'start', dir: 'asc' },
  emptyTitle: 'No encounters match',
  detail: {
    title: (r) => `${fmt.time(r.start)} · ${r.patient}`,
    fields: [
      { key: 'patient', label: 'Patient', render: (r) => `${r.patient}, ${r.age}` }, { key: 'reason', label: 'Reason' },
      { key: 'status', label: 'Note' }, { key: 'docMinutes', label: 'Documentation time', render: (r) => (r.docMinutes ? `${r.docMinutes} min` : 'Not signed yet') },
      { key: 'clinician', label: 'Clinician' }, { key: 'id', label: 'Encounter' },
    ],
    extra: (r, c) => {
      const n = c.store.state.notes[r.id];
      return n?.signedAt ? html`<p class="t-sm"><strong>Assessment:</strong> ${n.sections.find((x) => x.key === 'A').edited ?? n.sections.find((x) => x.key === 'A').sentences.map((x) => x.text).join(' ')}</p>` : '';
    },
    onOpen: (r, dl, c) => c.store.dispatch('encounter:open', { id: r.id }),
    actions: [
      { label: 'Open in Scribe', primary: true, when: (r) => r.status !== 'Signed', run: (r, c) => c.navigate('scribe', r.id) },
      { label: 'View signed note', primary: true, when: (r, c) => Boolean(c.store.state.notes[r.id]?.signedAt), run: (r, c) => c.navigate('review') },
    ],
  },
  ctx,
});

const WEEKS = ['W-7', 'W-6', 'W-5', 'W-4', 'W-3', 'W-2', 'Last', 'This'];

export const insights = (ctx) => ({
  kpis: (s) => {
    const done = s.encounters.filter((x) => x.status === 'Signed');
    const avg = done.length ? done.reduce((a, x) => a + x.docMinutes, 0) / done.length : 0;
    const open = s.encounters.filter((x) => ['Draft', 'Transcribed'].includes(x.status)).length;
    return [
      { label: 'Avg documentation today', value: `${fmt.num(avg, 1)} min`, delta: 'vs 9 min before Clarion', deltaDir: 'down', good: true },
      { label: 'Notes signed today', value: `${done.length} of ${s.encounters.filter((x) => !['Scheduled', 'Recording'].includes(x.status)).length}`, note: 'consults already finished' },
      { label: 'Waiting for review', value: String(open), tone: open ? 'warn' : 'ok' },
      { label: 'After-hours charting', value: `${s.afterHours[7]} h/wk`, delta: `−${fmt.num(s.afterHours[0] - s.afterHours[7], 1)} h since week 1`, deltaDir: 'down', good: true },
    ];
  },
  charts: (s) => [
    { title: 'Documentation minutes per visit, weekly', note: 'Clarion on from W-4',
      svg: lineChart({ series: [{ values: s.weekly }], labels: WEEKS, min: 0, title: `Documentation minutes per visit by week: ${s.weekly.join(', ')}`, markers: [{ index: 3, label: 'Clarion on' }] }) },
    { title: 'After-hours charting, hours per week', note: 'Clarion on from W-4',
      svg: lineChart({ series: [{ values: s.afterHours }], labels: WEEKS, min: 0, title: `After-hours charting hours by week: ${s.afterHours.join(', ')}`, markers: [{ index: 3, label: 'Clarion on' }] }) },
    { title: 'Today: minutes per signed note',
      svg: barChart({ values: s.encounters.filter((x) => x.docMinutes).map((x) => ({ label: fmt.time(x.start), value: x.docMinutes })), title: 'Documentation minutes per signed note today' }) },
  ],
  ctx,
});
