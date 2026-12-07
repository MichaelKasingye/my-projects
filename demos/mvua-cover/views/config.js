// Mvua module configs: Rainfall index (telemetry in history mode, driven by the season clock), Payouts (ledger, KES) and
// Enrolled farmers (records-workspace).
import { html, icon, on } from '../../../assets/js/core/utils.js';
import { AREAS, WINDOW, SEASON_DAYS, SUM_INSURED, PREMIUM, area, cum, series, payoutPct, standing, kes, kesM } from '../store.js';

export const rainfall = (ctx) => ({
  // no channel threshold: the tiles would turn red for any area under its season-end trigger mid-season; the chart carries it
  channels: AREAS.map((a) => ({ id: a.id, label: a.name, unit: 'mm', base: 0, spread: 0, min: 0, max: 320, decimals: 0 })),
  tickMs: 0,
  chartNote: 'Cumulative rainfall by season day (simulated estimate)',
  alarmTitle: 'Trigger events',
  alarmsCollection: 'alerts',
  raiseAlarms: false,
  history: (s, c) => {
    const a = area(c.id);
    const v = series(s, c.id).map((x) => Math.round(x));
    return { values: v.length ? v : [0], labels: v.map((_, i) => `Day ${i + 1}`), title: `${a.name}: cumulative rainfall to day ${s.day}, trigger ${a.trigger} mm`, threshold: a.trigger, thresholdLabel: `Trigger ${a.trigger} mm` };
  },
  above: (s) => {
    const open = s.day < SEASON_DAYS;
    const next = Math.min(SEASON_DAYS, s.day + 10);
    return html`<div class="mc-clock" data-clock><span class="mc-clock-day num">Day ${s.day}</span>
      <span>of ${SEASON_DAYS}. Rain is counted to day ${WINDOW}; areas under their trigger then pay out without a claim.</span>
      <span class="mc-clock-bar" aria-hidden="true"><i style="width:${(s.day / SEASON_DAYS) * 100}%"></i><b style="left:${(WINDOW / SEASON_DAYS) * 100}%"></b></span>
      ${open ? html`<button type="button" class="btn btn-primary" data-advance>${icon('skip-forward', 'icon-sm')} Advance to day ${next}</button>` : html`<span class="chip" data-tone="info">Season closed</span>`}
      ${s.day < WINDOW ? html`<span class="t-xs muted">${AREAS.filter((a) => standing(s, a) === 'Below trigger pace').map((a) => a.name).join(', ') || 'No area'} below trigger pace</span>` : ''}</div>`;
  },
  onMount: (el, c) => on(el, 'click', '[data-advance]', () => {
    c.store.dispatch('season:advance', { days: 10 });
    const s = c.store.state;
    const trig = s.runs.filter((r) => r.status === 'Pending approval');
    c.toast(s.day >= WINDOW && trig.length ? `Day ${s.day}: ${trig.map((r) => area(r.area).name).join(' and ')} triggered` : `Day ${s.day}`);
    el.querySelector('[data-advance]')?.focus();
  }),
  ctx,
});

export const payouts = (ctx) => ({
  collection: 'runs',
  label: 'payout run',
  caption: 'Payout runs by area',
  currency: 'KES',
  tones: { 'Pending approval': 'warn', Paid: 'ok' },
  columns: [
    { key: 'id', label: 'Run', render: (r) => html`<div><strong class="num">${r.id}</strong><br><span class="t-xs muted">${r.season}</span></div>` },
    { key: 'area', label: 'Area', render: (r) => area(r.area).name },
    { key: 'pct', label: 'Rain / payout', align: 'r', render: (r) => html`<span class="num">${r.mm ? `${Math.round(r.mm)} mm · ` : ''}${Math.round(r.pct * 100)}%</span>` },
    { key: 'farmers', label: 'Farmers', align: 'r', render: (r) => html`<span class="num">${r.farmers.toLocaleString('en-US')}</span>` },
    { key: 'amount', label: 'Total', align: 'r', render: (r) => html`<div class="num"><strong>${kesM(r.amount)}</strong><br><span class="t-xs muted">${kes(SUM_INSURED * r.pct)} each</span></div>` },
    { key: 'status', label: 'Status' },
    { key: 'paidAt', label: 'Paid in', render: (r) => (r.paidAt ? html`<span class="num">${Math.max(1, Math.round((new Date(r.paidAt) - new Date(r.calculated)) / 864e5))} ${Math.max(1, Math.round((new Date(r.paidAt) - new Date(r.calculated)) / 864e5)) === 1 ? 'day' : 'days'}</span>` : '—') },
  ],
  totals: (all) => [
    { label: 'Awaiting approval', value: kesM(all.filter((r) => r.status !== 'Paid').reduce((a, r) => a + r.amount, 0)), note: `${all.filter((r) => r.status !== 'Paid').length} runs` },
    { label: 'Paid this year', value: kesM(all.filter((r) => r.status === 'Paid').reduce((a, r) => a + r.amount, 0)) },
    { label: 'Farmers paid', value: all.filter((r) => r.status === 'Paid').reduce((a, r) => a + r.farmers, 0).toLocaleString('en-US'), note: 'no claims filed' },
  ],
  actions: [
    {
      label: 'Approve run',
      primary: true,
      when: (r) => r.status === 'Pending approval',
      confirm: { title: 'Approve payout run', message: (r) => `Send ${kes(SUM_INSURED * r.pct)} by mobile money to each of ${r.farmers.toLocaleString('en-US')} farmers in ${area(r.area).name}: ${kesM(r.amount)} in total. Simulated — no real transaction.` },
      run: (r, c) => c.store.dispatch('run:approve', { id: r.id }),
      toast: (r) => `${r.id} approved: ${kesM(r.amount)} sent (simulated)`,
    },
  ],
  ctx,
});

export const farmers = (ctx) => ({
  collection: 'farmers',
  label: 'farmer',
  labelPlural: 'farmers',
  titleField: 'name',
  search: ['name', 'id', 'phone'],
  searchPlaceholder: 'Name, policy or phone',
  columns: [
    { key: 'name', label: 'Farmer', render: (r) => html`<div><strong>${r.name}</strong><br><span class="t-xs muted num">${r.id}</span></div>` },
    { key: 'area', label: 'Area', render: (r) => area(r.area).name, sortValue: (r) => area(r.area).name },
    { key: 'acres', label: 'Acres', align: 'r', render: (r) => html`<span class="num">${r.acres}</span>` },
    { key: 'payout', label: 'Payout', align: 'r', render: (r) => (r.payout ? html`<div class="num">${kes(r.payout)}<br><span class="t-xs">${r.payoutStatus}</span></div>` : '—'), sortValue: (r) => r.payout },
  ],
  filters: [{ key: 'area', label: 'Area', options: AREAS.map((a) => a.id), optionLabel: (v) => area(v).name }, { key: 'payoutStatus', label: 'Payout' }],
  defaultSort: { key: 'name', dir: 'asc' },
  detail: {
    title: (r) => r.name,
    fields: [
      { key: 'id', label: 'Policy' },
      { key: 'phone', label: 'Mobile money' },
      { key: 'area', label: 'Area', render: (r) => `${area(r.area).name}, ${area(r.area).crop.toLowerCase()}` },
      { key: 'acres', label: 'Acres', render: (r) => String(r.acres) },
      { key: 'enrolled', label: 'Enrolled', format: 'date' },
      { key: 'cover', label: 'Cover', render: () => `${kes(SUM_INSURED)} sum insured, ${kes(PREMIUM)} premium` },
      { key: 'payout', label: 'Payout', render: (r) => (r.payout ? `${kes(r.payout)}, ${r.payoutStatus.toLowerCase()}` : 'None so far') },
    ],
    extra: (r, c) => {
      const s = c.store.state; const a = area(r.area); const mm = cum(s, a.id); const p = payoutPct(a, mm);
      return html`<div class="panel"><div class="panel-body"><p class="label">How ${r.name.split(' ')[0]}'s cover works</p>
        <p class="t-sm">If ${a.name} gets less than ${a.trigger} mm by day ${WINDOW}, the cover pays part of ${kes(SUM_INSURED)}, rising to all of it at ${a.exit} mm. ${a.name} has had ${Math.round(mm)} mm by day ${Math.min(s.day, WINDOW)}${p > 0 ? `: ${Math.round(p * 100)}%, ${kes(SUM_INSURED * p)}` : ', above the trigger'}.</p>
        <p class="t-xs muted" style="margin-top:.4rem">Paid to the number on the policy. There is no claim to file.</p></div></div>`;
    },
  },
  ctx,
});
