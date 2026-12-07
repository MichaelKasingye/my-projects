// Schedule a pass on an antenna, with conflict detection against existing bookings.
import { html } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { utc, utcDay, bookingFor } from '../orbit.js';

export function openSchedule(ctx, pass) {
  const { store } = ctx;
  const s = store.state;
  const existing = bookingFor(s, pass.id);
  if (existing) { ctx.toast(`${pass.satName} ${utc(pass.aos)} is already scheduled (${existing.id})`); return; }
  const fields = [
    { key: 'antenna', label: 'Antenna', type: 'select', required: true, options: s.station.antennas },
    { key: 'purpose', label: 'Purpose', type: 'select', required: true, options: ['Telemetry download', 'Payload download', 'Command upload', 'Ranging'] },
  ];
  ctx.openDialog({
    title: `Schedule ${pass.satName}`,
    label: 'schedule',
    body: html`<form id="pg-sched" novalidate>
      <dl class="kv num" style="margin-bottom:1rem"><dt>Window</dt><dd>${utcDay(pass.aos)} · ${utc(pass.aos)}–${utc(pass.los)} UTC</dd>
        <dt>Max elevation</dt><dd>${pass.maxEl}°</dd><dt>Duration</dt><dd>${pass.durationMin} min</dd></dl>
      <div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <div style="display:grid;gap:.9rem">${renderFields('pg-sched', fields, { antenna: s.station.antennas[0], purpose: 'Telemetry download' })}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="pg-sched">Schedule pass</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errors = validate(fields, v);
        const pad = 120;
        const clash = !errors.antenna && s.bookings.find((b) => b.status === 'Scheduled' && b.antenna === v.antenna
          && pass.aos - pad < b.los && b.aos < pass.los + pad);
        if (clash) errors.antenna = `Conflict: ${v.antenna.split(' ·')[0]} is tracking ${clash.satName} ${utc(clash.aos)}–${utc(clash.los)} UTC. Choose the other antenna.`;
        if (!showErrors(form, errors, 'pg-sched')) return;
        store.dispatch('pass:schedule', { pass, antenna: v.antenna, purpose: v.purpose });
        dlg.close();
        ctx.toast(`${pass.satName} scheduled for ${utc(pass.aos)} UTC`);
      });
    },
  });
}
