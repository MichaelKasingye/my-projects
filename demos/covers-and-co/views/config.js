// Covers & Co module configs: Book (records-workspace) of tonight's reservations with the guest's profile in the
// detail, Guests (records-workspace) with history and notes, and Insights (analytics) on repeat guests, notes captured
// and spend.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { guestOf, surname, toMin, toHHMM, isManager, priorVisits, today } from '../store.js';
import { noteDialog, finishDialog } from './shared.js';

const TONES = { Booked: 'info', Arrived: 'warn', Seated: 'ok', Finished: 'muted', 'No-show': 'danger', Cancelled: 'muted' };
const TIMES = Array.from({ length: 23 }, (_, i) => toHHMM(17 * 60 + i * 15));
const avgSpend = (g) => { const v = g.history.filter((h) => h.spend != null); return v.length ? v.reduce((a, h) => a + h.spend, 0) / v.length : 0; };
const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
const regular = (g) => g.tags.includes('Regular');
const tagChips = (g) => html`${g.tags.map((t) => html` <span class="tag">${t}</span>`)}`;

export const book = (ctx) => ({
  collection: 'reservations',
  label: 'booking',
  labelPlural: 'bookings',
  titleField: 'id',
  search: ['id', 'note', 'occasion'],
  searchPlaceholder: 'Booking, note or occasion',
  status: { key: 'status', tones: TONES },
  summary: (rows, c) => { const s = c.store.state; const due = rows.filter((r) => r.status === 'Booked' || r.status === 'Arrived'); return html`<p class="t-sm">Service clock <strong>${s.now}</strong> · ${due.length} to seat · ${rows.filter((r) => r.status === 'Seated').length} tables seated · ${rows.filter((r) => !['Cancelled', 'No-show'].includes(r.status)).reduce((a, r) => a + r.covers, 0)} covers tonight</p>`; },
  columns: [
    { key: 'time', label: 'Time', render: (r) => html`<span class="num">${r.time}</span>` },
    { key: 'guest', label: 'Guest', render: (r, c) => { const g = guestOf(c.store.state, r.guest); return html`<strong>${g.name}</strong>${tagChips(g)}${g.allergies ? html`<br><span class="t-xs cc-allergy">Allergy: ${g.allergies}</span>` : ''}`; }, sortValue: (r) => surname(guestOf(ctx.store.state, r.guest)) },
    { key: 'covers', label: 'Covers', align: 'r' },
    { key: 'table', label: 'Table', render: (r) => r.table || html`<span class="muted">—</span>` },
    { key: 'status', label: 'Status' },
    { key: 'note', label: 'Notes', render: (r) => [r.occasion, r.note].filter(Boolean).join(', ') || html`<span class="muted">—</span>` },
  ],
  filters: [{ key: 'status', label: 'Status', options: ['Booked', 'Arrived', 'Seated', 'Finished', 'No-show', 'Cancelled'] }],
  defaultSort: { key: 'time', dir: 'asc' },
  create: {
    label: 'New booking',
    fields: [
      { key: 'name', label: 'Guest name', required: true, maxLength: 60, hint: 'An existing guest is matched by name.' },
      { key: 'time', label: 'Time', type: 'select', required: true, options: TIMES },
      { key: 'covers', label: 'Covers', type: 'number', required: true, min: 1, max: 12 },
      { key: 'occasion', label: 'Occasion', type: 'select', options: ['Birthday', 'Anniversary', 'Business', 'Other'] },
      { key: 'note', label: 'Note', maxLength: 80 },
    ],
    check: (v, c) => {
      const s = c.store.state; const e = {};
      const g = s.guests.find((x) => x.name.toLowerCase() === String(v.name).trim().toLowerCase());
      if (g && s.reservations.some((r) => r.guest === g.id && !['Cancelled', 'No-show', 'Finished'].includes(r.status))) e.name = `${g.name} already has a booking tonight.`;
      if (v.time && toMin(v.time) < toMin(s.now)) e.time = `That time has passed; the clock says ${s.now}.`;
      if (v.covers > 8) e.covers = 'Parties over 8 go to the manager as a private booking.';
      return e;
    },
    build: (v, c) => { const g = c.store.state.guests.find((x) => x.name.toLowerCase() === v.name.trim().toLowerCase()); return { guestName: v.name.trim(), guestId: g?.id || '', time: v.time, covers: v.covers, occasion: v.occasion || '', note: (v.note || '').trim() }; },
    action: 'res:create',
    toast: (r) => `${r.guestName}, ${r.covers} at ${r.time} booked${r.guestId ? '' : '; new guest profile created'}`,
  },
  detail: {
    title: (r) => `${r.time} · ${guestOf(ctx.store.state, r.guest).name}`,
    onOpen: (_r, _dl, c) => c.store.dispatch('res:open'),
    fields: [
      { label: 'Covers', render: (r) => String(r.covers) },
      { label: 'Table', render: (r) => r.table || 'Not seated' },
      { label: 'Occasion', render: (r) => r.occasion || 'None' },
      { label: 'Booking note', render: (r) => r.note || 'None' },
      { label: 'Allergies', render: (r, c) => { const a = guestOf(c.store.state, r.guest).allergies; return a ? html`<strong class="cc-allergy">${a}</strong>` : 'None recorded'; } },
      { label: 'Prefers', render: (r, c) => { const g = guestOf(c.store.state, r.guest); return [g.likes.length ? `likes ${g.likes.join(', ')}` : '', g.dislikes.length ? `avoid ${g.dislikes.join(', ')}` : ''].filter(Boolean).join('; ') || 'Nothing recorded'; } },
      { label: 'Visits', render: (r, c) => { const g = guestOf(c.store.state, r.guest); const p = priorVisits(g); return p ? `${p} before tonight, ${usd(avgSpend(g))} average bill` : 'First visit'; } },
    ],
    extra: (r, c) => { const g = guestOf(c.store.state, r.guest); return html`${g.tags.length ? html`<p style="margin-bottom:.5rem">${tagChips(g)}</p>` : ''}
      <h3 class="h4" style="margin-bottom:.4rem">Notes</h3>${g.notes.length ? html`<ul class="cc-notes">${g.notes.slice(0, 3).map((n) => html`<li>${n.text}<br><span class="t-xs muted">${n.by}, ${fmt.date(n.at)}</span></li>`)}</ul>` : html`<p class="t-sm muted">No notes yet.</p>`}`; },
    actions: [
      { label: 'Seat on floor plan', primary: true, when: (r) => r.status === 'Booked' || r.status === 'Arrived', run: (r, c) => { c.navigate('floor', r.id); } },
      { label: 'Mark arrived', when: (r) => r.status === 'Booked', run: (r, c) => { c.store.dispatch('res:status', { id: r.id, status: 'Arrived' }); }, toast: (r) => `${surname(guestOf(ctx.store.state, r.guest))} arrived` },
      { label: 'Finish table', primary: true, when: (r) => r.status === 'Seated', run: (r, c) => { finishDialog(c, r); return true; } },
      { label: 'Add note', when: () => true, run: (r, c) => { noteDialog(c, r.guest, r.id); return true; } },
      { label: 'No-show', when: (r, c) => r.status === 'Booked' && toMin(r.time) <= toMin(c.store.state.now) - 15, run: (r, c) => { c.store.dispatch('res:status', { id: r.id, status: 'No-show' }); }, toast: (r) => `${surname(guestOf(ctx.store.state, r.guest))} marked as a no-show` },
      { label: 'Cancel booking', when: (r) => r.status === 'Booked' || r.status === 'Arrived', run: (r, c) => { c.confirmDialog('Cancel this booking?', `${guestOf(c.store.state, r.guest).name}, ${r.covers} at ${r.time}.`, 'Cancel booking').then((ok) => { if (ok) { c.store.dispatch('res:status', { id: r.id, status: 'Cancelled' }); c.toast('Booking cancelled'); } }); return true; } },
    ],
  },
});

export const guests = (ctx) => ({
  collection: 'guests',
  label: 'guest',
  labelPlural: 'guests',
  titleField: 'name',
  search: ['name', 'allergies'],
  searchPlaceholder: 'Name or allergy',
  columns: [
    { key: 'name', label: 'Guest', render: (g) => html`<strong>${g.name}</strong>${tagChips(g)}` },
    { key: 'visits', label: 'Visits', align: 'r', render: (g) => html`<span class="num">${g.history.length}</span>`, sortValue: (g) => g.history.length },
    { key: 'last', label: 'Last visit', render: (g) => (g.history[0] ? (g.history[0].date === today() ? 'Tonight' : fmt.date(g.history[0].date)) : html`<span class="muted">Never</span>`), sortValue: (g) => g.history[0]?.date || '' },
    { key: 'avg', label: 'Average bill', align: 'r', render: (g) => html`<span class="num">${avgSpend(g) ? usd(avgSpend(g)) : '—'}</span>`, sortValue: avgSpend },
    { key: 'allergies', label: 'Allergies', render: (g) => (g.allergies ? html`<span class="cc-allergy">${g.allergies}</span>` : html`<span class="muted">None</span>`) },
  ],
  defaultSort: { key: 'visits', dir: 'desc' },
  detail: {
    title: (g) => g.name,
    onOpen: (_g, _dl, c) => c.store.dispatch('guest:open'),
    fields: [
      { label: 'Tags', render: (g) => g.tags.join(', ') || 'None' },
      { label: 'Allergies', render: (g) => (g.allergies ? html`<strong class="cc-allergy">${g.allergies}</strong>` : 'None recorded') },
      { label: 'Likes', render: (g) => g.likes.join(', ') || '—' },
      { label: 'Avoid', render: (g) => g.dislikes.join(', ') || '—' },
      { label: 'Visits', render: (g) => `${g.history.length}${g.history[0]?.date === today() ? ' (including tonight)' : ''}` },
      { label: 'Average bill', render: (g) => (avgSpend(g) ? usd(avgSpend(g)) : '—') },
    ],
    extra: (g) => html`<h3 class="h4" style="margin-bottom:.4rem">Notes</h3>${g.notes.length ? html`<ul class="cc-notes" data-notes>${g.notes.map((n) => html`<li>${n.text}<br><span class="t-xs muted">${n.by}, ${fmt.date(n.at)}</span></li>`)}</ul>` : html`<p class="t-sm muted">No notes yet.</p>`}
      <h3 class="h4" style="margin:1rem 0 .4rem">Recent visits</h3>${g.history.length ? html`<ul class="cc-notes" data-history>${g.history.slice(0, 5).map((h) => html`<li>${h.date === today() ? 'Tonight' : fmt.date(h.date)} · ${h.covers} covers${h.table ? ` · ${h.table}` : ''} · ${h.spend == null ? 'bill pending' : usd(h.spend)}</li>`)}</ul>` : html`<p class="t-sm muted">No visits yet.</p>`}`,
    actions: [
      { label: 'Add note', primary: true, run: (g, c) => { noteDialog(c, g.id); return true; } },
      { label: 'Tag as regular', when: (g, c) => isManager(c) && !regular(g), run: (g, c) => { c.store.dispatch('guest:tag', { id: g.id, tag: 'Regular' }); }, toast: (g) => `${g.name} tagged as a regular` },
      { label: 'Remove regular tag', when: (g, c) => isManager(c) && regular(g), run: (g, c) => { c.store.dispatch('guest:tag', { id: g.id, tag: 'Regular' }); }, toast: (g) => `${g.name} untagged` },
    ],
  },
});

export const insights = (ctx) => ({
  kpis: (s) => {
    const live = s.reservations.filter((r) => !['Cancelled', 'No-show'].includes(r.status));
    const repeat = live.filter((r) => priorVisits(guestOf(s, r.guest)) > 0);
    const visited = s.reservations.filter((r) => r.status === 'Seated' || r.status === 'Finished');
    const noted = visited.filter((r) => guestOf(s, r.guest).notes.some((n) => n.res === r.id));
    const regs = s.guests.filter(regular); const others = s.guests.filter((g) => !regular(g) && avgSpend(g));
    const ar = regs.reduce((a, g) => a + avgSpend(g), 0) / Math.max(1, regs.length); const ao = others.reduce((a, g) => a + avgSpend(g), 0) / Math.max(1, others.length);
    return [
      { label: 'Covers tonight', value: String(live.reduce((a, r) => a + r.covers, 0)), note: `${live.length} parties` },
      { label: 'Repeat guests tonight', value: `${Math.round((repeat.length / Math.max(1, live.length)) * 100)}%`, note: `${repeat.length} of ${live.length} parties have been before` },
      { label: 'Visits with a note', value: `${noted.length} of ${visited.length}`, note: 'seated tonight, note added this visit' },
      { label: 'Average bill, regulars', value: usd(ar), note: `others ${usd(ao)}`, delta: ao ? `${ar >= ao ? '+' : ''}${Math.round(((ar - ao) / ao) * 100)}% vs others` : '', deltaDir: ar >= ao ? 'up' : 'down' },
    ];
  },
  charts: (s) => {
    const slots = ['17:00', '18:00', '19:00', '20:00', '21:00'];
    const by = slots.map((h) => ({ label: h, value: s.reservations.filter((r) => !['Cancelled', 'No-show'].includes(r.status) && toMin(r.time) >= toMin(h) && toMin(r.time) < toMin(h) + 60).reduce((a, r) => a + r.covers, 0) }));
    const sp = [{ label: 'Regulars', value: Math.round(s.guests.filter(regular).reduce((a, g) => a + avgSpend(g), 0) / Math.max(1, s.guests.filter(regular).length)) },
      { label: 'Others', value: Math.round(s.guests.filter((g) => !regular(g) && avgSpend(g)).reduce((a, g) => a + avgSpend(g), 0) / Math.max(1, s.guests.filter((g) => !regular(g) && avgSpend(g)).length)) }].map((x) => ({ ...x, display: usd(x.value) }));
    return [
      { title: 'Covers booked by hour', svg: barChart({ values: by, width: 460, height: 220, title: `Covers by hour: ${by.map((b) => `${b.label} ${b.value}`).join('; ')}` }) },
      { title: 'Average bill per visit', note: 'all recorded visits', svg: hBarChart({ values: sp, width: 460, labelWidth: 90, title: `Average bill: ${sp.map((x) => `${x.label} ${x.display}`).join('; ')}` }) },
    ];
  },
  below: (s) => {
    const rep = s.reservations.filter((r) => !['Cancelled', 'No-show'].includes(r.status) && priorVisits(guestOf(s, r.guest)) > 0);
    return html`<section class="panel" aria-labelledby="cc-rep-h"><div class="panel-head"><h2 class="h4" id="cc-rep-h">Repeat guests tonight</h2></div>
      <div class="panel-body"><ul class="cc-notes" data-repeat>${rep.map((r) => { const g = guestOf(s, r.guest); return html`<li><strong>${r.time} ${g.name}</strong>${tagChips(g)} · visit ${priorVisits(g) + 1} · ${r.status.toLowerCase()}${r.occasion ? ` · ${r.occasion.toLowerCase()}` : ''}</li>`; })}</ul></div></section>`;
  },
  ctx,
});
