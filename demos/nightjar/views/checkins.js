// Check-ins (custom): fourteen evenings as a strip of moods, minutes listened per night, and what came up most.
import { html, setHTML } from '../../../assets/js/core/utils.js';
import { barChart } from '../../../assets/js/core/chart.js';
import { MOODS, eveningOf } from '../store.js';

const DAY = 864e5;

export function fortnight(checkins, now = new Date()) {
  const out = [];
  for (let i = 13; i >= 0; i -= 1) {
    // anchor at the start of this evening so a 1 a.m. visit still shows the evening that is running
    const d = new Date(new Date(now.getTime() - 4 * 3600e3).setHours(12, 0, 0, 0) - i * DAY);
    const c = checkins.find((x) => eveningOf(x.at) === eveningOf(d));
    out.push({ date: d, today: i === 0, mood: c?.mood || '', minutes: c?.minutes || 0 });
  }
  return out;
}

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const days = fortnight(store.state.checkins);
    const logged = days.filter((d) => d.mood);
    const counts = MOODS.map((m) => ({ ...m, n: logged.filter((d) => d.mood === m.id).length })).sort((a, b) => b.n - a.n);
    const listened = days.filter((d) => d.minutes > 0);
    const label = (id) => MOODS.find((m) => m.id === id)?.label || '';
    setHTML(el, html`<div class="nj-checkins">
      <p class="nj-summary"><strong class="num">${logged.length}</strong> of 14 evenings checked in. Most often <strong>${counts[0].label.toLowerCase()}</strong> (${counts[0].n}).</p>
      <section aria-labelledby="nj-strip-h"><h2 class="nj-kicker" id="nj-strip-h">Last 14 evenings</h2>
        <ol class="nj-strip" data-strip>${days.map((d) => html`<li data-mood="${d.mood || 'none'}" data-today="${d.today}">
          <span class="nj-strip-d" aria-hidden="true">${d.date.toLocaleDateString('en-GB', { weekday: 'narrow' })} <span class="num">${d.date.getDate()}</span></span>
          <span class="nj-strip-m" aria-hidden="true">${d.mood ? label(d.mood)[0] : '·'}</span>
          <span class="sr-only">${d.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric' })}${d.today ? ' (today)' : ''}: ${d.mood ? label(d.mood) : 'no check-in'}</span></li>`)}</ol>
        <p class="nj-legend t-xs" aria-hidden="true">${MOODS.map((m) => html`<span data-mood="${m.id}"><strong>${m.label[0]}</strong> ${m.label}</span>`)}<span><strong>·</strong> No check-in</span></p></section>
      <section aria-labelledby="nj-min-h"><h2 class="nj-kicker" id="nj-min-h">Minutes listened per night</h2>
        <div data-minutes>${barChart({ values: days.map((d) => ({ label: d.today ? 'Today' : String(d.date.getDate()), value: d.minutes })), height: 170, width: 360, title: `Minutes listened per night over 14 nights: ${days.map((d) => `${d.date.getDate()}: ${d.minutes}`).join(', ')}` })}</div>
        <p class="t-sm nj-muted">${listened.length} nights with sound, ${listened.length ? Math.round(listened.reduce((a, d) => a + d.minutes, 0) / listened.length) : 0} minutes on average.</p></section>
      <section aria-labelledby="nj-cnt-h"><h2 class="nj-kicker" id="nj-cnt-h">How evenings felt</h2>
        <ul class="nj-counts">${counts.map((c) => html`<li><span>${c.label}</span><span class="nj-count-bar" aria-hidden="true"><span style="width:${logged.length ? (c.n / logged.length) * 100 : 0}%"></span></span><span class="num">${c.n}</span></li>`)}</ul></section>
    </div>`);
  }
  const off = store.subscribe(draw);
  draw();
  return off;
}
