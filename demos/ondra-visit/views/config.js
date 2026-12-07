// My visits (records-workspace): written summaries. Patients see their own; clinicians see today's list.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { healthNote } from '../../../assets/js/core/notices.js';
import { PATIENT } from '../seed.js';
import { clinician } from '../store.js';

export const visits = (ctx) => {
  const mine = ctx.persona !== 'Clinician';
  return {
    collection: 'visits',
    label: 'visit',
    labelPlural: 'visits',
    titleField: 'reason',
    filterFn: (r) => (mine ? r.patient === PATIENT : true),
    search: ['reason', 'assessment', 'id', 'patient'],
    searchPlaceholder: 'Reason, diagnosis or visit number',
    columns: [
      { key: 'start', label: 'Date', render: (r) => html`<span class="num">${fmt.dateShort(r.start)} ${fmt.time(r.start)}</span>`, sortValue: (r) => r.start },
      ...(mine ? [] : [{ key: 'patient', label: 'Patient' }]),
      { key: 'reason', label: 'Reason', render: (r) => html`${r.isNew ? html`<span class="tag ov-new">New</span> ` : ''}<strong>${r.reason}</strong>` },
      { key: 'clinicianId', label: 'Clinician', render: (r) => clinician(r.clinicianId).name },
      { key: 'minutes', label: 'Length', align: 'r', render: (r) => html`<span class="num">${r.minutes} min</span>`, sortValue: (r) => r.minutes },
      { key: 'id', label: 'Visit', render: (r) => html`<span class="num t-sm">${r.id}</span>` },
    ],
    filters: [{ key: 'reason', label: 'Reason' }],
    defaultSort: { key: 'start', dir: 'desc' },
    emptyTitle: 'No visits yet',
    emptyText: html`<a href="#/book">Book a visit</a>; the written summary appears here when it ends.`,
    detail: {
      title: (r) => `${r.reason} · ${fmt.dateShort(r.start)}`,
      fields: [
        { key: 'assessment', label: 'Assessment', render: (r) => html`<span data-summary>${r.assessment}</span>` },
        { key: 'advice', label: 'Advice', render: (r) => r.advice },
        { key: 'followUp', label: 'Follow-up', render: (r) => r.followUp },
        { key: 'clinicianId', label: 'Clinician', render: (r) => `${clinician(r.clinicianId).name}, ${clinician(r.clinicianId).role}` },
        { key: 'start', label: 'When', render: (r) => `${fmt.dateTime(r.start)} · ${r.minutes} min video` },
        { key: 'id', label: 'Visit number' },
      ],
      extra: () => html`<p class="t-xs muted">Demo summary written for a fictional patient.</p>${healthNote()}`,
      onOpen: (r, dl, c) => { if (r.isNew) c.store.dispatch('visit:read', { id: r.id }); },
      actions: [{ label: 'Book a follow-up', primary: true, when: () => mine && !ctx.store.state.current, run: (r, c) => c.navigate('book') }],
    },
    ctx,
  };
};
