// Rounds module configs: feed, directory (records-workspace) and messages (inbox).
import { html } from '../../../assets/js/core/utils.js';

export const feed = (ctx) => ({
  collection: 'posts',
  reactionLabel: 'Useful',
  reactionIcon: 'thumbs-up',
  compose: { label: 'Share with your network', placeholder: 'A question, service update or teaching point. No patient identifiers.', submit: 'Post', extra: () => ({ tag: 'Discussion' }), toast: 'Posted to your network' },
  emptyText: 'Follow colleagues to see their case discussions.',
  ctx,
});

export const directory = (ctx) => ({
  collection: 'clinicians',
  label: 'clinician',
  labelPlural: 'clinicians',
  titleField: 'name',
  search: ['name', 'specialty', 'hospital', 'city', 'languages'],
  searchPlaceholder: 'Name, specialty, hospital or language',
  filters: [{ key: 'specialty', label: 'Specialty' }, { key: 'hospital', label: 'Hospital' }],
  columns: [
    { key: 'name', label: 'Clinician', render: (r) => html`<strong>${r.name}</strong>` },
    { key: 'specialty', label: 'Specialty' },
    { key: 'hospital', label: 'Hospital', render: (r) => html`${r.hospital}<span class="t-xs muted"> · ${r.city}</span>` },
    { key: 'reply', label: 'Usually replies' },
    { key: 'referrals', label: 'Referrals', render: (r) => html`<span class="chip" data-tone="${r.accepts ? 'ok' : 'neutral'}">${r.accepts ? 'Open' : 'Paused'}</span>`, sortValue: (r) => (r.accepts ? 0 : 1) },
  ],
  defaultSort: { key: 'name', dir: 'asc' },
  emptyTitle: 'No clinicians match',
  detail: {
    title: (r) => r.name,
    fields: [
      { key: 'specialty', label: 'Specialty' },
      { key: 'hospital', label: 'Hospital', render: (r) => `${r.hospital}, ${r.city}` },
      { key: 'languages', label: 'Languages' },
      { key: 'reply', label: 'Usually replies in' },
      { key: 'verified', label: 'Registration', render: () => 'Verified against the medical register (simulated)' },
      { key: 'accepts', label: 'Referrals', render: (r) => (r.accepts ? 'Accepting referrals' : 'Not taking referrals this month') },
    ],
    actions: [
      { label: 'Send referral', primary: true, when: (r) => r.accepts, run: (r, c) => c.navigate('referral', r.id) },
      { label: 'Message', run: (r, c) => { c.store.dispatch('thread:start', { to: r.id }); c.navigate('messages', c.store.state.lastThread); } },
    ],
  },
  ctx,
});

export const messages = (ctx) => ({
  collection: 'threads',
  statuses: ['Open', 'Waiting', 'Closed'],
  closeOnSend: true,
  macros: [
    { label: 'Thanks, will action', text: 'Thanks, I will action this today.' },
    { label: 'Ask for bloods', text: 'Could you attach the most recent bloods to the record before clinic?' },
  ],
  autoReply: (t) => (t.tag === 'Direct' ? 'Got it, I will look after clinic. (Scripted demo reply.)' : null),
  side: (t, c) => {
    const r = c.store.state.referrals.find((x) => x.threadId === t.id);
    const who = c.store.state.clinicians.find((x) => x.name === t.from);
    return html`<div class="panel-body t-sm" style="display:grid;gap:.6rem">
      ${who ? html`<p><strong>${who.name}</strong><br>${who.specialty}, ${who.hospital}<br><span class="muted">Usually replies in ${who.reply}</span></p>` : ''}
      ${r ? html`<p data-ref-status>Referral <span class="num">${r.id}</span>: <span class="chip" data-tone="${r.status === 'Accepted' ? 'ok' : 'info'}">${r.status}</span></p>
        <p class="muted">${r.urgency} · ${r.patient}</p>` : html`<p class="muted">Messages are encrypted and kept with the hospital record (simulated).</p>`}
    </div>`;
  },
  ctx,
});
