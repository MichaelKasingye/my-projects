// Module configurations for Results, Messages and Appointments.
import { html, icon, fmt } from '../../../assets/js/core/utils.js';
import { lineChart } from '../../../assets/js/core/chart.js';
import { CLINICIANS } from '../seed.js';

export const HEALTH_NOTE = () => html`<p class="disclaimer" role="note"><strong>Not medical advice.</strong> In an emergency, contact local emergency services.</p>`;
const TONES = { High: 'danger', Low: 'warn', Normal: 'ok' };

/** Scripted plain-language summary (simulated AI). */
export function explain(r) {
  const prev = r.history[r.history.length - 2];
  const dir = r.value > prev ? 'up' : r.value < prev ? 'down' : 'unchanged';
  const range = r.low === null ? `below ${r.high}` : r.high === null ? `above ${r.low}` : `between ${r.low} and ${r.high}`;
  const where = r.status === 'Normal' ? 'inside the usual range' : r.status === 'High' ? 'a little above the usual range' : 'a little below the usual range';
  return `Your ${r.test} is ${r.value} ${r.unit}, ${where} (${range}). It is ${dir} from ${prev} last time${r.history.length > 3 ? `, and ${r.history[0]} a year ago` : ''}. ${r.status === 'Normal' ? 'No action is suggested by this result alone.' : `${r.orderedBy} has been notified and will tell you if anything needs to change.`}`;
}

export const results = (ctx) => ({
  collection: 'results',
  label: 'result',
  labelPlural: 'results',
  titleField: 'test',
  search: ['test', 'panel', 'orderedBy'],
  searchPlaceholder: 'Test or panel',
  columns: [
    { key: 'test', label: 'Test', render: (r) => html`${r.viewed ? '' : html`<span class="hc-new" title="New">New</span> `}<strong>${r.test}</strong>` },
    { key: 'value', label: 'Value', align: 'r', render: (r) => html`<span class="num">${r.value} ${r.unit}</span>`, sortValue: (r) => r.value },
    { key: 'reference', label: 'Reference', render: (r) => html`<span class="t-sm muted">${r.reference} ${r.unit}</span>`, sortable: false },
    { key: 'status', label: 'Status' },
    { key: 'panel', label: 'Panel' },
    { key: 'collected', label: 'Collected', format: 'dateShort', sortValue: (r) => r.collected },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'panel', label: 'Panel' }, { key: 'status', label: 'Status', options: ['High', 'Low', 'Normal'] }],
  defaultSort: { key: 'collected', dir: 'desc' },
  detail: {
    title: (r) => r.test,
    fields: [
      { key: 'value', label: 'Value', render: (r) => html`<strong class="num">${r.value} ${r.unit}</strong>` },
      { key: 'reference', label: 'Reference range', render: (r) => `${r.reference} ${r.unit}` },
      { key: 'panel', label: 'Panel' },
      { key: 'collected', label: 'Collected', format: 'dateTime' },
      { key: 'orderedBy', label: 'Ordered by' },
      { key: 'id', label: 'Lab number' },
    ],
    extra: (r) => {
      const values = r.history;
      const top = Math.max(...values, r.high ?? 0) * 1.15;
      const bottom = Math.min(...values, r.low ?? values[0]) * 0.85;
      return html`<h3 class="h4" style="margin-bottom:.5rem">Last four readings</h3>
        <div class="chart" data-trend>${lineChart({ series: [{ values, label: r.test }], labels: ['12 mo', '8 mo', '4 mo', 'Now'],
          min: bottom, max: top, threshold: r.high ?? r.low, thresholdLabel: r.high !== null ? `upper limit ${r.high}` : `lower limit ${r.low}`,
          width: 420, height: 180, title: `${r.test} trend`, markers: [{ index: values.length - 1, label: 'Latest' }] })}</div>
        <div class="panel" style="margin-top:1rem;padding:.9rem 1rem" data-summary-ai>
          <p class="sim-label" style="margin-bottom:.5rem">${icon('message-square', 'icon-sm')} Plain-language summary · simulated AI output</p>
          <p class="t-sm">${explain(r)}</p></div>
        <div style="margin-top:.75rem">${HEALTH_NOTE()}</div>`;
    },
    onOpen: (r, dlg, c) => c.store.dispatch('result:open', { id: r.id }),
    actions: [{ label: 'Ask about this result', primary: true, run: (r, c) => { composeMessage(c, { subject: `Question about my ${r.test} result` }); } }],
  },
  emptyTitle: 'No results yet',
  ctx,
});

const ROUTES = [
  { match: /refill|prescription|tablet|pharmac|medic|dose/i, to: 'Riverside Pharmacy', tag: 'Pharmacy', why: 'mentions medication or refills' },
  { match: /bill|invoice|address|insurance|letter|form/i, to: 'Front desk', tag: 'Admin', why: 'is an admin question' },
  { match: /blood pressure|heart|chest|palpitation|cardio/i, to: 'Dr. Ravi Iyer', tag: 'Cardiology', why: 'mentions heart or blood pressure' },
  { match: /result|blood test|sample|potassium|glucose|hba1c|cholesterol/i, to: 'Kofi Asante', tag: 'Results', why: 'is about tests or samples' },
];
export function suggestRoute(text) {
  return ROUTES.find((r) => r.match.test(text)) || { to: 'Dr. Lena Whitfield', tag: 'General', why: 'goes to your GP by default' };
}

export const messages = (ctx) => ({
  collection: 'threads',
  statuses: ['Open', 'Pending', 'Closed'],
  statusReadOnly: ctx.persona !== 'Care coordinator',
  closeOnSend: false,
  compose: (c) => composeMessage(c),
  autoReply: (t) => (t.from.startsWith('Dr.') || t.from === 'Kofi Asante'
    ? `Thanks for your message. ${t.from === 'Kofi Asante' ? 'I' : 'The team'} will reply within one working day. (Scripted demo reply.)` : null),
  ctx,
});

/** New-message dialog with simulated routing; used by Messages and by "Ask about this result". */
export function composeMessage(c, { subject = '' } = {}) {
    c.openDialog({
      title: 'New message to your care team',
      label: 'compose',
      body: html`<form id="hc-new" novalidate style="display:grid;gap:.9rem">
        <div class="field"><label class="label" for="hc-new-subject">Subject</label><input class="input" id="hc-new-subject" name="subject" maxlength="80" required value="${subject}"></div>
        <div class="field"><label class="label" for="hc-new-text">Message</label><textarea class="textarea" id="hc-new-text" name="text" maxlength="800" required></textarea>
          <span class="field-error" data-err></span></div>
        <div class="panel" style="padding:.75rem 1rem" aria-live="polite" data-route>
          <p class="sim-label">${icon('route', 'icon-sm')} Routing suggestion · simulated AI output</p>
          <p class="t-sm" data-route-text style="margin-top:.4rem">Start typing and Halden suggests who should read it.</p></div>
        ${HEALTH_NOTE()}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="hc-new">Send message</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        const update = () => {
          const r = suggestRoute(`${form.elements.subject.value} ${form.elements.text.value}`);
          dlg.querySelector('[data-route-text]').textContent = `Send to ${r.to}: your message ${r.why}.`;
        };
        form.addEventListener('input', update);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const subject = form.elements.subject.value.trim();
          const text = form.elements.text.value.trim();
          if (!subject || text.length < 5) { dlg.querySelector('[data-err]').textContent = 'Add a subject and a message of at least 5 characters.'; return; }
          const r = suggestRoute(`${subject} ${text}`);
          c.store.dispatch('message:new', { to: r.to, subject, text, tag: r.tag });
          dlg.close();
          c.toast(`Sent to ${r.to}`);
        });
        form.elements.subject.focus();
        update();
      },
    });
}

export const appointments = (ctx) => ({
  collection: 'appointments',
  // patients book their GP or the nurse; specialist slots are booked by the care coordinator after a referral
  resources: CLINICIANS.filter((c) => ctx.persona === 'Care coordinator' || c.role !== 'Cardiology').map((c) => ({ id: c.id, name: `${c.name} · ${c.role}` })),
  resourceLabel: 'Clinician',
  // open on the patient's next booked day rather than an empty weekend
  startDate: (c) => {
    const next = c.store.state.appointments.filter((a) => !a.other && a.status === 'Booked' && new Date(a.start) > new Date())
      .sort((a, b) => new Date(a.start) - new Date(b.start))[0];
    return next ? new Date(next.start) : new Date();
  },
  hours: [8, 17],
  slotMinutes: 30,
  days: 5,
  title: (ev) => (ev.other ? 'Unavailable' : ev.title),
  canOpen: (ev) => !ev.other,
  subtitle: (ev) => (ev.other ? '' : `${ev.mode}`),
  hint: 'Choose an empty slot to book. Grey blocks are other patients’ visits; the calendar stops you double-booking.',
  ariaLabel: 'Clinic calendar',
  eventFields: [{ key: 'mode', label: 'Type' }, { key: 'location', label: 'Where' }],
  booking: {
    title: 'Book an appointment',
    fields: [
      { key: 'title', label: 'Reason', type: 'select', required: true, options: ['Follow-up', 'Results review', 'Medication review', 'Repeat blood test', 'Something else'] },
      { key: 'mode', label: 'Type', type: 'select', required: true, options: ['In person', 'Video'] },
    ],
    durations: ctx.persona === 'Care coordinator' ? [30, 60] : [30],
    defaults: () => ({ title: 'Follow-up', mode: 'In person' }),
    build: (v) => ({ title: v.title, mode: v.mode, location: v.mode === 'Video' ? 'Video link sent by email' : 'Halden Riverside Practice' }),
    log: (rec, who) => `Booked ${rec.title.toLowerCase()} with ${who.split(' · ')[0]}, ${fmt.dateTime(rec.start)}`,
  },
  ctx,
});
