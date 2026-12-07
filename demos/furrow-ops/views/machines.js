// Machines (custom wrapper around the telemetry module): pick a machine; its live fuel, engine speed, ground speed and
// engine hours stream in, with a low-fuel limit that raises an alarm.
import { mount as telemetry } from '../../../assets/js/modules/telemetry.js';
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { tidyRadios, radioKeys } from '../../../assets/js/core/radios.js';
import { machineOf, field, progress } from '../store.js';

const working = (s, id) => s.jobs.find((j) => j.machine === id && j.status === 'In progress');

function channels(m, s) {
  const job = working(s, m.id);
  const run = Boolean(job);
  return [
    { id: `${m.id}-fuel`, label: `${m.id} fuel`, unit: '%', base: m.fuel, spread: 0.2, min: 0, max: 100, decimals: 0, threshold: 20, thresholdDir: 'below',
      value: (st, t) => Math.max(0, machineOf(st, m.id).fuel - (run && t > 0 ? t * 0.05 : 0)) },
    { id: `${m.id}-rpm`, label: 'Engine speed', unit: 'rpm', base: run ? 1850 : 800, spread: run ? 60 : 15, min: 0, max: 2400, decimals: 0 },
    { id: `${m.id}-speed`, label: 'Ground speed', unit: 'km/h', base: run ? (job.op === 'Spraying' ? 14 : 8) : 0, spread: run ? 0.8 : 0, min: 0, max: 25 },
    { id: `${m.id}-hours`, label: 'Engine hours', unit: 'h', base: m.hours, spread: 0, decimals: 1, value: (st, t) => machineOf(st, m.id).hours + Math.max(0, t) / 3600 },
  ];
}

export function render(el, ctx) {
  const { store } = ctx;
  let id = ctx.params?.[0] && machineOf(store.state, ctx.params[0]) ? ctx.params[0] : 'TR-11';
  let off = null;

  function draw() {
    const s = store.state;
    const m = machineOf(s, id);
    const job = working(s, id);
    off?.();
    setHTML(el, html`<div class="fo-mach">
      <div class="fo-mach-pick" role="radiogroup" aria-label="Machine">${s.machines.map((x) => html`<button type="button" role="radio" aria-checked="${x.id === id}" data-m="${x.id}">
        <strong class="num">${x.id}</strong><span class="t-xs">${x.kind} · ${x.state}</span></button>`)}</div>
      <div class="fo-mach-head"><h2 class="h3">${m.id} <span class="t-sm muted">${m.model}</span></h2>
        <p class="t-sm" data-mach-status>${job ? `${job.op} ${field(job.field).name}, ${Math.round(progress(job) * 100)}% done · ${m.operator}` : m.state === 'Workshop' ? `In the workshop: ${m.note}` : `Idle in the yard${m.fuel < 20 ? ', low fuel' : ''}`}</p></div>
      <div data-telemetry></div>
    </div>`);
    off = m.state === 'Workshop'
      ? (setHTML($('[data-telemetry]', el), html`<div class="empty"><strong>No telemetry</strong>The unit is powered off while the machine is in the workshop.</div>`), null)
      : telemetry($('[data-telemetry]', el), { ctx, channels: channels(m, s), alarmsCollection: 'alarms', alarmTitle: 'Fleet alarms', points: 30 });
    tidyRadios(el);
  }

  const offs = [
    on(el, 'click', '[data-m]', (_e, b) => {
      id = b.dataset.m;
      history.replaceState(null, '', `#/machines/${id}`);
      draw();
      $(`[data-m="${id}"]`, el).focus();
    }),
    radioKeys(el),
  ];
  draw();
  return () => { offs.forEach((f) => f()); off?.(); };
}
