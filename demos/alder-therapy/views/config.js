// Alder Therapy module configs: therapists (records-workspace), messages (inbox), sessions (scheduler).
import { html, fmt } from '../../../assets/js/core/utils.js';
import { THERAPISTS, fullName, therapist } from '../store.js';

const isClient = (ctx) => ctx.persona !== 'Therapist';

export const therapists = (ctx) => ({
  collection: 'therapists',
  label: 'therapist',
  labelPlural: 'therapists',
  titleField: 'name',
  search: ['name', 'creds', 'bio', 'languages', 'focus'],
  searchPlaceholder: 'Name, focus or language',
  filters: [{ key: 'gender', label: 'Gender' }, { key: 'creds', label: 'Licence' }],
  columns: [
    { key: 'name', label: 'Therapist', render: (r) => html`<strong>${fullName(r)}</strong>${ctx.store.state.myTherapist === r.id ? html` <span class="chip" data-tone="ok">Yours</span>` : ''}` },
    { key: 'focus', label: 'Focus', render: (r) => r.focus.join(', '), sortValue: (r) => r.focus[0] },
    { key: 'modes', label: 'Meets by', render: (r) => r.modes.join(', ') },
    { key: 'times', label: 'Available', render: (r) => r.times.join(', ') },
    { key: 'fee', label: 'Fee', render: (r) => html`<span class="num">$${r.fee}</span>`, sortValue: (r) => r.fee },
  ],
  defaultSort: { key: 'name', dir: 'asc' },
  emptyTitle: 'No therapists match',
  detail: {
    title: (r) => fullName(r),
    fields: [
      { key: 'bio', label: 'About' },
      { key: 'focus', label: 'Focus areas', render: (r) => r.focus.join(', ') },
      { key: 'approaches', label: 'Approach', render: (r) => r.approaches.join(', ') },
      { key: 'languages', label: 'Languages', render: (r) => r.languages.join(', ') },
      { key: 'insurers', label: 'Insurance', render: (r) => (r.insurers.length ? `${r.insurers.join(', ')} (simulated insurers)` : 'Self-pay only') },
      { key: 'years', label: 'Experience', render: (r) => `${r.years} years, licence verified (simulated)` },
    ],
    actions: [
      { label: 'Choose as my therapist', primary: true, when: (r, c) => isClient(c) && c.store.state.myTherapist !== r.id, run: (r, c) => { c.store.dispatch('match:choose', { id: r.id }); c.toast(`${r.name} is now your therapist`); } },
      { label: 'Book a session', when: (r, c) => isClient(c) && c.store.state.myTherapist === r.id, run: (r, c) => c.navigate('sessions') },
    ],
  },
  ctx,
});

export const messages = (ctx) => ({
  collection: 'threads',
  statuses: ['Open', 'Closed'],
  statusReadOnly: isClient(ctx),
  closeOnSend: !isClient(ctx),
  defaultFilter: 'all',
  autoReply: (t) => (t.tag === 'Your therapist' ? 'Thank you for sharing that. We can start there in our first session. (Scripted demo reply.)' : 'Thanks, the care team will reply within one working day. (Scripted demo reply.)'),
  side: (t, c) => {
    const id = t.id.replace(/^th-/, '');
    const th = therapist(id);
    if (!th) return html`<div class="panel-body t-sm"><p>Messages are private between you and Alder. They are not monitored around the clock.</p></div>`;
    const next = c.store.state.sessions.filter((x) => x.resource === id && x.client === 'You' && x.status === 'Booked').sort((a, b) => new Date(a.start) - new Date(b.start))[0];
    return html`<div class="panel-body t-sm" style="display:grid;gap:.6rem"><p><strong>${fullName(th)}</strong><br>${th.focus.join(', ')}</p>
      <p>${next ? html`Next session: <strong>${fmt.dateTime(next.start)}</strong>` : html`No session booked yet. <a href="#/sessions">Book one</a>.`}</p>
      <p class="muted">Not for emergencies. Replies usually within a day.</p></div>`;
  },
  ctx,
});

export const sessions = (ctx) => {
  const s = ctx.store.state;
  const client = isClient(ctx);
  const ids = client ? (s.myTherapist ? [s.myTherapist] : THERAPISTS.map((t) => t.id)) : ['okoro'];
  return {
    collection: 'sessions',
    resources: ids.map((id) => ({ id, name: fullName(therapist(id)) })),
    resourceLabel: 'Therapist',
    defaultMode: 'week',
    startDate: () => new Date(Date.now() + 864e5),
    hours: [8, 20],
    slotMinutes: 60,
    days: 5,
    weekdaysOnly: true,
    title: (ev) => (client ? (ev.client === 'You' ? ev.title : 'Unavailable') : `${ev.client} · ${ev.title}`),
    subtitle: (ev) => (client && ev.client !== 'You' ? '' : `${ev.mode} · 50 min`),
    canOpen: (ev) => !client || ev.client === 'You',
    eventTone: (ev) => (ev.client === 'You' ? 'ok' : ''),
    readOnly: !client,
    hint: client ? (s.myTherapist ? 'Choose an empty hour to book a 50-minute session. Grey blocks are taken.' : 'Choose a therapist in Matching first, or pick any therapist here.') : 'Your week. Clients book open hours themselves.',
    ariaLabel: 'Session calendar',
    eventFields: [{ key: 'mode', label: 'How' }],
    booking: {
      title: 'Book a session',
      action: 'session:book',
      fields: [{ key: 'mode', label: 'How would you like to meet?', type: 'select', required: true, options: ['Video', 'Phone'] }],
      durations: [50],
      defaults: () => ({ mode: s.match.answers.mode === 'Phone' ? 'Phone' : 'Video' }),
      submitLabel: 'Book session',
      simulated: true,
    },
    ctx,
  };
};
