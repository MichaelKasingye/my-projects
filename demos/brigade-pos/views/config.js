// Brigade POS Sales (analytics): covers and takings tonight from closed and open checks, average spend per cover, and
// kitchen ticket times by station against the mains target.
import { html } from '../../../assets/js/core/utils.js';
import { barChart, hBarChart } from '../../../assets/js/core/chart.js';
import { STATIONS, MAINS_TARGET, tableOf, checkTotal, money, minsSince } from '../store.js';

const railMins = (t) => minsSince(t.firedAt, t.bumpedAt);
const avg = (xs) => (xs.length ? xs.reduce((a, v) => a + v, 0) / xs.length : 0);

export const sales = (ctx) => ({
  kpis: (s) => {
    const closed = s.checks.filter((c) => c.closed);
    const open = s.checks.filter((c) => !c.closed);
    const covers = s.checks.reduce((a, c) => a + c.covers, 0);
    const takings = closed.reduce((a, c) => a + c.total, 0);
    const mains = s.tickets.filter((t) => t.bumpedAt && t.course === 2).map(railMins);
    const m = avg(mains);
    return [
      { label: 'Covers tonight', value: String(covers), note: `${open.reduce((a, c) => a + c.covers, 0)} still at tables` },
      { label: 'Takings, closed checks', value: money(takings), note: `${closed.length} checks, tips ${money(closed.reduce((a, c) => a + c.tip, 0))} on top` },
      { label: 'Average per cover', value: money(takings / Math.max(1, closed.reduce((a, c) => a + c.covers, 0))), note: 'closed checks' },
      { label: 'Mains ticket time', value: `${m.toFixed(1)} min`, note: `target ${MAINS_TARGET} min, ${mains.filter((x) => x > MAINS_TARGET).length} of ${mains.length} over`, tone: m > MAINS_TARGET ? 'danger' : '' },
    ];
  },
  charts: (s) => {
    // bucket by hours since seating, so the chart reads the same whatever the clock says
    const LABELS = ['2 to 3 h ago', '1 to 2 h ago', 'Last hour'];
    const byHour = [2, 1, 0].map((h, i) => ({ label: LABELS[i], value: s.checks.filter((c) => Math.min(2, Math.floor(minsSince(c.seatedAt) / 60)) === h).reduce((a, c) => a + c.covers, 0) }));
    const st = STATIONS.map((x) => { const v = avg(s.tickets.filter((t) => t.bumpedAt && t.station === x).map(railMins)); return { label: x, value: Math.round(v * 10) / 10, display: `${v.toFixed(1)} min` }; });
    return [
      { title: 'Covers seated', note: 'by time since seating', svg: barChart({ values: byHour, width: 460, height: 220, title: `Covers seated: ${byHour.map((b) => `${b.label} ${b.value}`).join('; ')}` }) },
      { title: 'Average ticket time by station', note: 'bumped tickets tonight', svg: hBarChart({ values: st, width: 460, labelWidth: 80, title: `Average ticket time: ${st.map((x) => `${x.label} ${x.display}`).join('; ')}` }) },
    ];
  },
  below: (s) => {
    const open = s.checks.filter((c) => !c.closed);
    return html`<section class="panel" aria-labelledby="bp-open-h"><div class="panel-head"><h2 class="h4" id="bp-open-h">Open checks</h2></div>
      <div class="panel-body table-wrap"><table class="table cards"><thead><tr><th scope="col">Table</th><th scope="col">Server</th><th scope="col" class="r">Covers</th><th scope="col" class="r">Seated</th><th scope="col" class="r">So far</th></tr></thead>
      <tbody>${open.map((c) => html`<tr data-check="${c.id}"><td data-label="Table"><a href="#/order/${c.table}">${tableOf(c.table).name}</a></td><td data-label="Server">${c.server}</td><td data-label="Covers" class="r num">${c.covers}</td><td data-label="Seated" class="r num">${Math.round(minsSince(c.seatedAt))} min</td><td data-label="So far" class="r num">${money(checkTotal(c))}</td></tr>`)}</tbody></table></div></section>`;
  },
  ctx,
});
