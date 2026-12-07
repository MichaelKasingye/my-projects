// Furrow Ops state and actions: jobs run on wall-clock time at demo speed; when a job finishes it writes the operations log.
import { createStore } from '../../assets/js/core/store.js';
import { along } from '../../assets/js/modules/map-ops.js';
import { seed, FIELDS, OPS, PRODUCTS, OPERATORS, YARD } from './seed.js';

export { FIELDS, OPS, PRODUCTS, OPERATORS, YARD };
export const field = (id) => FIELDS.find((f) => f.id === id);
export const machineOf = (s, id) => s.machines.find((m) => m.id === id);
export const WIND_LIMIT = 15;

/** Demo speed: one real second is one simulated minute, so a 42 ha spraying job takes about half a minute. */
export function jobDuration(op, ha) { return Math.round(ha * ({ Spraying: 0.7, Drilling: 2.2, Fertiliser: 1.2, Tillage: 2.6, Harvest: 3.5 }[op])); }
export function progress(job, now = Date.now()) {
  if (job.status === 'Complete') return 1;
  return Math.max(0, Math.min(1, (now - new Date(job.startedAt).getTime()) / 1000 / job.duration));
}

/** Pass pattern: from the yard to the gate, then up-and-down passes across the field's work box. */
export function route(f, passes = 8) {
  const [x0, y0, x1, y1] = f.box;
  const pts = [YARD, f.gate];
  for (let i = 0; i < passes; i += 1) {
    const x = x0 + ((x1 - x0) * i) / (passes - 1);
    pts.push(...(i % 2 ? [[x, y1], [x, y0]] : [[x, y0], [x, y1]]));
  }
  return pts;
}
export function position(job) {
  const f = field(job.field);
  const travel = 0.08;
  const p = progress(job);
  const pts = route(f);
  return along(pts, p < 1 ? travel + p * (1 - travel) : 1);
}

export const store = createStore({
  key: 'demo:furrow-ops',
  seed,
  actions: {
    'machine:select': (_s, { id }) => ({ log: false, event: id.startsWith('TR') || id.startsWith('CB') ? 'machine:select:moving' : 'machine:select' }),
    'job:send': (s, j, api) => {
      const id = api.nextId('JB');
      const f = field(j.field);
      s.jobs.unshift({ id, ...j, startedAt: new Date().toISOString(), duration: jobDuration(j.op, f.ha), status: 'In progress' });
      const m = machineOf(s, j.machine);
      m.state = 'Working'; m.operator = j.operator;
      return { log: `Sent ${id}: ${j.op.toLowerCase()} ${f.name} with ${j.machine} (${j.operator})`, event: 'job:send' };
    },
    'job:skip': (s, { id }) => {
      const j = s.jobs.find((x) => x.id === id);
      j.startedAt = new Date(Date.now() - j.duration * 1000).toISOString();
      return { log: false, event: 'job:skip' };
    },
    'job:cancel': (s, { id }) => {
      const j = s.jobs.find((x) => x.id === id);
      j.status = 'Cancelled';
      machineOf(s, j.machine).state = 'Idle';
      return { log: `Cancelled ${id}` };
    },
    'job:complete': (s, { id }, api) => {
      const j = s.jobs.find((x) => x.id === id);
      if (j.status !== 'In progress') return { log: false };
      j.status = 'Complete';
      j.finishedAt = new Date().toISOString();
      const m = machineOf(s, j.machine);
      m.state = 'Idle'; m.operator = '';
      m.hours = Math.round((m.hours + j.duration / 60) * 10) / 10;
      m.fuel = Math.max(5, Math.round(m.fuel - j.duration / 4));
      const f = field(j.field);
      const overlap = j.op === 'Spraying' ? 2.6 : 4.4;
      s.log.unshift({ id: api.nextId('OP'), date: j.finishedAt, field: j.field, op: j.op, machine: j.machine, operator: j.operator, product: j.product, rate: j.rate, area: f.ha, overlap, minutes: j.duration, job: j.id });
      return { log: `${j.id} complete: ${j.op.toLowerCase()} ${f.name}, ${f.ha} ha logged`, event: 'job:complete' };
    },
  },
});

/** Finish jobs whose time is up, wherever the user is in the app. */
export function startJobClock() {
  return setInterval(() => {
    store.state.jobs.filter((j) => j.status === 'In progress' && progress(j) >= 1).forEach((j) => store.dispatch('job:complete', { id: j.id }));
  }, 1000);
}
