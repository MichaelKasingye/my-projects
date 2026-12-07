// telemetry: live-updating time series with thresholds and an alarm list with acknowledge.
import { html, setHTML, $, on, fmt } from '../core/utils.js';
import { lineChart } from '../core/chart.js';

/**
 * o.channels: [{id, label, unit, base, spread, min?, max?, threshold?, thresholdDir?: 'above'|'below', value?: (state,t)=>number}]
 * o.alarmsCollection (optional): state collection of alarms {id, channel, text, at, acknowledged}
 * History mode (optional): o.history(state, channel, ctx) -> {values, labels, title, threshold?} replaces the live buffer, for
 *   series driven by the demo state (a season clock, say). o.tickMs: 0 turns the timer off. o.chartNote replaces the live note.
 * o.above(state, ctx) -> SafeHTML above the tiles; o.onMount(el, ctx) -> cleanup, for handlers on that content.
 */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const N = o.points || 40;
  let t = 0;
  let selected = o.channels[0].id;
  let seed = 7;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const buffers = Object.fromEntries(o.channels.map((c) => {
    const arr = [];
    let v = c.base;
    for (let i = 0; i < N; i += 1) { v += (rand() - 0.5) * c.spread; arr.push(c.value ? c.value(store.state, i - N, ctx) : v); }
    return [c.id, arr];
  }));

  setHTML(el, html`
    ${o.above ? html`<div data-above style="margin-bottom:var(--gap)"></div>` : ''}
    <div class="kpis" data-tiles style="margin-bottom:var(--gap)"></div>
    <div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,26rem),1fr));align-items:start">
      <section class="panel">
        <div class="panel-head"><strong class="t-sm" data-chart-title></strong><span class="t-xs muted">${o.chartNote || 'Live · updates every second (simulated)'}</span></div>
        <div class="panel-body" data-chart></div>
      </section>
      <section class="panel">
        <div class="panel-head"><strong class="t-sm">${o.alarmTitle || 'Alarms'}</strong><span class="t-xs muted" data-alarm-count></span></div>
        <ul data-alarms style="list-style:none;margin:0;padding:0"></ul>
      </section>
    </div>`);

  const breached = (c, v) => c.threshold !== undefined && (c.thresholdDir === 'below' ? v < c.threshold : v > c.threshold);

  function tick() {
    t += 1;
    o.channels.forEach((c) => {
      const buf = buffers[c.id];
      const last = buf[buf.length - 1];
      let v = c.value ? c.value(store.state, t, ctx) : last + (rand() - 0.5) * c.spread + ((c.base - last) * 0.08);
      if (c.min !== undefined) v = Math.max(c.min, v);
      if (c.max !== undefined) v = Math.min(c.max, v);
      buf.push(Number(v.toFixed(2))); buf.shift();
      if (o.alarmsCollection && breached(c, v) && o.raiseAlarms !== false) maybeRaise(c, v);
    });
    draw();
  }

  function maybeRaise(c, v) {
    const alarms = store.state[o.alarmsCollection] || [];
    if (alarms.some((a) => a.channel === c.id && !a.acknowledged)) return;
    store.dispatch('record:create', {
      collection: o.alarmsCollection, prefix: 'ALM', label: 'alarm',
      record: { channel: c.id, text: `${c.label} ${c.thresholdDir === 'below' ? 'below' : 'above'} ${c.threshold} ${c.unit} (${v.toFixed(1)})`, at: new Date().toISOString(), acknowledged: false },
      log: `Alarm raised: ${c.label} ${v.toFixed(1)} ${c.unit}`,
    });
  }

  const hist = (c) => o.history(store.state, c, ctx);
  const lastOf = (c) => (o.history ? hist(c).values.at(-1) ?? 0 : buffers[c.id][N - 1]);

  function draw() {
    if (o.above) setHTML($('[data-above]', el), o.above(store.state, ctx));
    const tiles = $('[data-tiles]', el);
    setHTML(tiles, html`${o.channels.map((c) => {
      const v = lastOf(c);
      return html`<button type="button" class="kpi" data-ch="${c.id}" aria-pressed="${c.id === selected}" style="text-align:left;background:${c.id === selected ? 'var(--brand-tint)' : 'transparent'};border-top:0;border-bottom:0;border-left:0;cursor:pointer;color:inherit;font:inherit">
        <span class="label">${c.label}</span>
        <span class="kpi-value" style="color:${breached(c, v) ? 'var(--status-danger)' : 'inherit'}">${fmt.num(v, c.decimals ?? 1)}</span> <span class="t-xs muted">${c.unit}</span></button>`;
    })}`);
    const c = o.channels.find((x) => x.id === selected);
    $('[data-chart-title]', el).textContent = `${c.label} (${c.unit})`;
    if (o.history) {
      const h = hist(c);
      const thr = h.threshold ?? c.threshold;
      setHTML($('[data-chart]', el), lineChart({
        title: h.title, series: [{ values: h.values }], labels: h.labels, threshold: thr, thresholdLabel: thr !== undefined ? (h.thresholdLabel || `Limit ${thr}`) : '',
        min: c.min, max: c.max, height: 200,
      }));
    } else {
      setHTML($('[data-chart]', el), lineChart({
        title: `${c.label} over the last ${N} seconds`, series: [{ values: buffers[c.id] }],
        labels: buffers[c.id].map((_, i) => `${i - N + 1}s`), threshold: c.threshold, thresholdLabel: c.threshold !== undefined ? `Limit ${c.threshold}` : '',
        min: c.min, max: c.max, height: 200,
      }));
    }
    const alarms = o.alarmsCollection ? (store.state[o.alarmsCollection] || []) : [];
    const open = alarms.filter((a) => !a.acknowledged).length;
    $('[data-alarm-count]', el).textContent = `${open} open`;
    const list = $('[data-alarms]', el);
    const focusAck = document.activeElement?.closest?.('[data-ack]')?.dataset.ack;
    setHTML(list, alarms.length ? html`${alarms.slice(0, 8).map((a) => html`<li style="display:flex;gap:.75rem;align-items:center;padding:.6rem var(--cell-x);border-top:1px solid var(--brand-border)">
      <span class="chip" data-tone="${a.acknowledged ? 'ok' : 'danger'}">${a.acknowledged ? 'Acknowledged' : 'Active'}</span>
      <span class="t-sm" style="flex:1">${a.text}<br><span class="t-xs muted">${fmt.dateTime(a.at)}</span></span>
      ${a.acknowledged ? '' : html`<button type="button" class="btn btn-sm" data-ack="${a.id}">Acknowledge</button>`}</li>`)}`
      : html`<li class="panel-body t-sm muted">No alarms. Values within limits.</li>`);
    if (focusAck) list.querySelector(`[data-ack="${CSS.escape(focusAck)}"]`)?.focus();
  }

  const timer = o.tickMs === 0 ? null : setInterval(tick, o.tickMs || 1000);
  const offs = [
    ...(o.history || o.above ? [store.subscribe(() => draw())] : []),
    ...(o.onMount ? [o.onMount(el, ctx) || (() => {})] : []),
    on(el, 'click', '[data-ch]', (e, b) => { selected = b.dataset.ch; draw(); }),
    on(el, 'click', '[data-ack]', (e, b) => {
      const a = store.state[o.alarmsCollection].find((x) => x.id === b.dataset.ack);
      store.dispatch(o.ackAction || 'record:update', { collection: o.alarmsCollection, id: a.id, patch: { acknowledged: true }, label: 'alarm', event: 'alarm:ack', log: `Alarm acknowledged: ${a.text}` });
      ctx.toast('Alarm acknowledged');
    }),
    () => { if (timer) clearInterval(timer); },
  ];
  draw();
  return () => offs.forEach((f) => f());
}
