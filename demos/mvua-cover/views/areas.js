// Areas (custom): one rain gauge per area, filled to this season's cumulative rainfall, with the trigger and exit marked.
// Below, the same numbers as a table with the payout that would be due if the window closed today.
import { html, setHTML, icon } from '../../../assets/js/core/utils.js';
import { AREAS, WINDOW, SEASON_DAYS, SUM_INSURED, cum, payoutPct, standing, TONE, kesM } from '../store.js';

const TOP = 320; // mm at the top of every gauge

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const H = 220;
    const y = (mm) => H - (Math.min(mm, TOP) / TOP) * H;
    setHTML(el, html`<div class="mc-areas">
      <div class="mc-clock" data-clock><span class="mc-clock-day num">Day ${s.day}</span><span>of ${SEASON_DAYS} · short rains · rainfall counted to day ${WINDOW}</span>
        <span class="mc-clock-bar" aria-hidden="true"><i style="width:${(s.day / SEASON_DAYS) * 100}%"></i><b style="left:${(WINDOW / SEASON_DAYS) * 100}%"></b></span>
        ${s.day < SEASON_DAYS ? html`<a class="btn btn-sm" href="#/rainfall">${icon('cloud-rain', 'icon-sm')} Rainfall and season clock</a>` : ''}</div>
      <figure class="mc-gauges" aria-labelledby="mc-g-cap">
        ${AREAS.map((a) => {
          const mm = cum(s, a.id);
          const st = standing(s, a);
          return html`<div class="mc-gauge" data-area="${a.id}">
            <svg viewBox="0 0 64 ${H + 2}" width="64" height="${H + 2}" role="img" aria-label="${a.name}: ${Math.round(mm)} mm so far, trigger ${a.trigger} mm, exit ${a.exit} mm">
              <rect x="10" y="1" width="44" height="${H}" class="mc-tube"/>
              <rect x="10" y="${y(mm) + 1}" width="44" height="${H - y(mm)}" class="mc-fill" data-tone="${TONE[st]}"/>
              <line x1="2" x2="62" y1="${y(a.trigger) + 1}" y2="${y(a.trigger) + 1}" class="mc-trig"/>
              <line x1="6" x2="58" y1="${y(a.exit) + 1}" y2="${y(a.exit) + 1}" class="mc-exit"/>
            </svg>
            <p class="mc-mm num">${Math.round(mm)}<span> mm</span></p>
            <p class="mc-name">${a.name}</p>
            <span class="chip" data-tone="${TONE[st]}">${st}</span>
          </div>`;
        })}
        <figcaption id="mc-g-cap" class="mc-legend"><span><i class="mc-k-trig"></i>Trigger: payout starts below it</span><span><i class="mc-k-exit"></i>Exit: full payout at or below it</span><span>Payouts under 10% are not made</span><span>Gauges top out at ${TOP} mm</span></figcaption>
      </figure>
      <div class="table-wrap"><table class="table cards" data-area-table><caption class="sr-only">Areas this season</caption>
        <thead><tr><th scope="col">Area</th><th scope="col">Crop</th><th scope="col" class="r">Farmers</th><th scope="col" class="r">Rain so far</th><th scope="col" class="r">Trigger / exit</th><th scope="col" class="r">${s.day >= WINDOW ? 'Payout' : 'Payout if closed today'}</th></tr></thead>
        <tbody>${AREAS.map((a) => {
          const mm = cum(s, a.id); const p = payoutPct(a, mm);
          return html`<tr data-row="${a.id}"><td data-label="Area"><strong>${a.name}</strong></td><td data-label="Crop">${a.crop}</td><td data-label="Farmers" class="r num">${a.farmers.toLocaleString('en-US')}</td>
            <td data-label="Rain so far" class="r num">${Math.round(mm)} mm</td><td data-label="Trigger / exit" class="r num">${a.trigger} / ${a.exit} mm</td>
            <td data-label="Payout" class="r num">${p > 0 ? html`<div>${Math.round(p * 100)}%<br><span class="t-xs muted">${kesM(a.farmers * SUM_INSURED * p)}</span></div>` : '—'}</td></tr>`;
        })}</tbody></table></div>
      <p class="sim-label">${icon('info', 'icon-sm')} Rainfall per area is estimated from simulated satellite and gauge data</p>
    </div>`);
  }
  const offs = [store.subscribe(draw)];
  draw();
  return () => offs.forEach((f) => f());
}
