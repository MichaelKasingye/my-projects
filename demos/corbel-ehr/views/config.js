// Corbel EHR module configs: day sheet (scheduler), billing (ledger), intake (records-workspace), practice (analytics).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { clinicDay, workday } from '../../../assets/js/core/seed.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { CLINICIANS, codeInfo, claimGaps } from '../store.js';

const nameOf = (s, id) => s.patients.find((p) => p.id === id)?.name || '';
const short = (name) => { const [f, ...rest] = name.split(' '); return `${f[0]}. ${rest.join(' ')}`; };
const encOf = (s, apptId) => s.encounters.find((e) => e.apptId === apptId);

export const day = (ctx) => ({
  collection: 'appointments',
  resources: CLINICIANS.map((c) => ({ id: c.id, name: c.name })),
  resourceLabel: 'Clinician',
  hours: [8, 17],
  slotMinutes: 15,
  startDate: () => clinicDay(),
  days: 5,
  title: (ev) => `${short(ev.patient || nameOf(ctx.store.state, ev.patientId))} · ${ev.title}`,
  subtitle: (ev) => `${ev.status} · Chart: ${ev.chart}`,
  eventTone: (ev) => (ev.chart === 'Signed' ? 'ok' : ev.chart === 'Intake pending' ? 'warn' : ''),
  hint: 'Choose a visit to open its chart, or an empty slot to book. Green edge: chart signed. Dashed edge: intake still to review.',
  ariaLabel: 'Day sheet',
  canCancel: (ev) => ev.status === 'Booked',
  eventFields: [{ key: 'patient', label: 'Patient' }, { key: 'chart', label: 'Chart' }],
  eventActions: (ev, c) => {
    const e = encOf(c.store.state, ev.id);
    return e ? [{ label: e.status === 'Signed' ? 'View chart' : 'Open chart', primary: true, run: () => { c.store.dispatch('chart:open', { id: e.id }); c.navigate('chart', e.id); } }] : [];
  },
  booking: {
    title: 'Book a visit',
    action: 'appointment:book',
    fields: [
      { key: 'patientId', label: 'Patient', type: 'select', required: true, options: ctx.store.state.patients.map((p) => ({ value: p.id, label: p.name })) },
      { key: 'title', label: 'Visit type', type: 'select', required: true, options: ['Follow-up', 'Same-day', 'New patient', 'Annual exam', 'Medication review', 'Bloods'] },
    ],
    durations: [15, 30, 45, 60],
    defaults: () => ({ title: 'Follow-up' }),
  },
  ctx,
});

const TONES = { Ready: 'ok', Paid: 'ok', Submitted: 'info', 'Needs code': 'danger', 'Awaiting signature': 'warn', Denied: 'danger' };

export const billing = (ctx) => ({
  collection: 'claims',
  label: 'claim',
  caption: 'Claims',
  currency: 'USD',
  tones: TONES,
  columns: [
    { key: 'id', label: 'Claim', render: (r) => html`<span class="num">${r.id}</span>` },
    { key: 'date', label: 'Visit', render: (r) => html`<span class="num">${fmt.dateShort(r.date)}</span>` },
    { key: 'patient', label: 'Patient' },
    { key: 'codes', label: 'Codes', render: (r) => html`<span class="num">${r.codes.join(', ')}</span>${claimGaps(r.codes).length && r.status === 'Needs code' ? html`<div class="t-xs" style="color:var(--status-danger)">Missing ${claimGaps(r.codes).join(' and ')}</div>` : ''}${r.note ? html`<div class="t-xs muted">${r.note}</div>` : ''}` },
    { key: 'payer', label: 'Payer' },
    { key: 'amount', label: 'Amount', align: 'r', format: 'money' },
    { key: 'status', label: 'Status' },
  ],
  totals: (rows) => {
    const sum = (st) => rows.filter((r) => st.includes(r.status)).reduce((a, r) => a + r.amount, 0);
    return [
      { label: 'Ready to submit', value: fmt.money(sum(['Ready']), 'USD', 0), note: `${rows.filter((r) => r.status === 'Ready').length} claims` },
      { label: 'Blocked', value: String(rows.filter((r) => ['Needs code', 'Awaiting signature'].includes(r.status)).length), note: 'missing code or signature' },
      { label: 'With payers', value: fmt.money(sum(['Submitted']), 'USD', 0) },
      { label: 'Paid this week', value: fmt.money(sum(['Paid']), 'USD', 0) },
    ];
  },
  actions: [
    { label: 'Open chart', when: (r) => ['Needs code', 'Awaiting signature'].includes(r.status) && r.encounterId, run: (r, c) => c.navigate('chart', r.encounterId) },
    { label: 'Submit', primary: true, when: (r) => r.status === 'Ready', patch: () => ({ status: 'Submitted', submittedAt: new Date().toISOString() }), event: 'claim:submit', log: (r) => `Submitted claim ${r.id}, ${fmt.money(r.amount, 'USD', 0)} (simulated)`, toast: (r) => `Claim ${r.id} submitted (simulated)` },
    { label: 'Record payment', when: (r) => r.status === 'Submitted', patch: () => ({ status: 'Paid' }), log: (r) => `Recorded payment for ${r.id} (simulated)`, toast: (r) => `Payment recorded for ${r.id}` },
    { label: 'Fix and resubmit', when: (r) => r.status === 'Denied', patch: (r) => ({ status: 'Submitted', codes: r.codes.map((c) => (c === 'Z00.00' ? 'Z23' : c)), note: 'Resubmitted with Z23 (vaccination encounter)' }), log: (r) => `Corrected and resubmitted ${r.id} (simulated)`, toast: (r) => `${r.id} resubmitted` },
  ],
  bulk: {
    label: 'Submit all ready',
    when: (rows) => rows.some((r) => r.status === 'Ready'),
    confirm: (rows) => `Send ${rows.filter((r) => r.status === 'Ready').length} ready claims to payers? This is simulated; nothing is sent.`,
    run: (rows, c) => { c.store.dispatch('claims:submit-ready'); c.toast('Ready claims submitted (simulated)'); },
  },
  ctx,
});

export const intake = (ctx) => ({
  collection: 'intake',
  label: 'intake form',
  labelPlural: 'intake forms',
  titleField: 'patient',
  search: ['patient', 'visit', 'reason', 'id'],
  searchPlaceholder: 'Patient, visit or reference',
  filters: [{ key: 'status', label: 'Status', options: ['Awaiting review', 'Reviewed'] }],
  status: { key: 'status', tones: { 'Awaiting review': 'warn', Reviewed: 'ok' } },
  columns: [
    { key: 'patient', label: 'Patient', render: (r) => html`<strong>${r.patient}</strong>` },
    { key: 'visit', label: 'Visit' },
    { key: 'submitted', label: 'Submitted', render: (r) => html`<span class="num">${fmt.time(r.submitted)}</span>`, sortValue: (r) => r.submitted },
    { key: 'flags', label: 'Needs attention', render: (r) => {
      const f = [r.consent === 'Missing' ? 'Consent missing' : '', /expired/.test(r.insurance) ? 'Insurance card expired' : '', r.changes !== 'None' ? 'Health changes' : ''].filter(Boolean);
      return f.length ? html`${f.map((x) => html`<span class="tag">${x}</span> `)}` : html`<span class="muted">Nothing</span>`;
    } },
    { key: 'status', label: 'Status' },
  ],
  defaultSort: { key: 'submitted', dir: 'asc' },
  emptyTitle: 'No intake forms',
  detail: {
    title: (r) => `${r.patient} · ${r.visit}`,
    fields: [
      { key: 'reason', label: 'Reason for visit' },
      { key: 'changes', label: 'Changes since last visit' },
      { key: 'insurance', label: 'Insurance' },
      { key: 'consent', label: 'Consent to treat' },
      { key: 'status', label: 'Status' },
    ],
    actions: [{ label: 'Mark reviewed', primary: true, when: (r) => r.status !== 'Reviewed', run: (r, c) => { c.store.dispatch('intake:review', { id: r.id }); c.toast(`Intake reviewed; ${r.patient}'s chart is open`); } }],
  },
  ctx,
});

// the four days before today, then today
const dayLabels = () => [-4, -3, -2, -1].map((n) => new Date(workday(n)).toLocaleDateString('en-GB', { weekday: 'short' })).concat(clinicDay().toDateString() === new Date().toDateString() ? 'Today' : 'Mon');
const trim = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

export const practice = (ctx) => ({
  kpis: (s) => {
    const todays = s.claims.filter((c) => new Date(c.date).toDateString() === clinicDay().toDateString());
    const billed = todays.filter((c) => ['Ready', 'Submitted', 'Paid'].includes(c.status)).reduce((a, c) => a + c.amount, 0);
    const open = s.encounters.filter((e) => e.status !== 'Signed' && new Date(e.start) < new Date());
    const missing = s.claims.filter((c) => c.status === 'Needs code').length;
    const clean = Math.round((s.firstPass.clean / s.firstPass.total) * 100);
    return [
      { label: 'Billed today', value: fmt.money(billed, 'USD', 0), note: 'signed charts with complete codes' },
      { label: 'Open charts', value: String(open.length), tone: open.length ? 'warn' : 'ok', note: 'visits already started, not yet signed' },
      { label: 'Claims missing a code', value: String(missing), tone: missing ? 'danger' : 'ok' },
      { label: 'First-pass acceptance', value: `${clean}%`, note: `${s.firstPass.clean} of ${s.firstPass.total} claims, last 90 days` },
    ];
  },
  charts: (s) => {
    const todays = s.claims.filter((c) => new Date(c.date).toDateString() === clinicDay().toDateString() && ['Ready', 'Submitted', 'Paid'].includes(c.status)).reduce((a, c) => a + c.amount, 0);
    const openBy = CLINICIANS.map((c) => ({ label: c.short, value: s.encounters.filter((e) => e.clinician === c.id && e.status !== 'Signed' && new Date(e.start) < new Date()).length }));
    const codeUse = {};
    s.claims.forEach((c) => c.codes.forEach((k) => { if (codeInfo(k)?.kind === 'Diagnosis') codeUse[k] = (codeUse[k] || 0) + 1; }));
    return [
      { title: 'Billed per day, last five days', note: 'USD, ready or later',
        svg: barChart({ values: [...s.weekRevenue, todays].map((v, i) => ({ label: dayLabels()[i], value: v })), title: 'Billed amount per day over the last five days', width: 420, height: 200 }) },
      { title: 'Open charts by clinician', note: 'started visits not signed',
        svg: hBarChart({ values: openBy, title: 'Open charts by clinician', labelWidth: 70, width: 400 }) },
      { title: 'Diagnosis codes this week',
        svg: hBarChart({ values: Object.entries(codeUse).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: `${k} ${trim(codeInfo(k).desc, 20)}`, value: v })), title: `Diagnosis codes used this week: ${Object.entries(codeUse).map(([k, v]) => `${k} ${codeInfo(k).desc}, ${v}`).join('; ')}`, labelWidth: 200, width: 440 }) },
    ];
  },
  ctx,
});
