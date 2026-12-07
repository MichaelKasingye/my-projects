// Today (custom): the one next session, the streak with this week's dots, and a few short options.
import { html, setHTML, icon } from '../../../assets/js/core/utils.js';
import { COURSES, SESSIONS, streak, weekDots, courseDay } from '../store.js';

export function nextUp(s) {
  // the course you are in, else the unfinished one with the most progress
  const open = COURSES.filter((x) => s.progress[x.id] < x.days.length);
  const c = open.find((x) => x.id === s.current) || [...open].sort((a, b) => s.progress[b.id] - s.progress[a.id])[0];
  return c ? { ...courseDay(c.id, s.progress[c.id] + 1), href: `#/player/course/${c.id}-${s.progress[c.id] + 1}` } : null;
}

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const st = streak(s.history);
    const dots = weekDots(s.history);
    const doneToday = dots[6].done;
    const next = nextUp(s);
    const stress = COURSES.find((c) => c.id === 'stress');
    const stressNext = s.progress.stress < stress.days.length ? courseDay('stress', s.progress.stress + 1) : null;
    const week = s.history.filter((h) => Date.now() - new Date(h.at).getTime() < 7 * 864e5);
    const quick = SESSIONS.filter((x) => x.minutes <= 5).slice(0, 3);
    setHTML(el, html`<div class="st-today">
      <section class="st-next" aria-labelledby="st-next-h">
        <p class="st-kicker">${doneToday ? 'Done for today. One more, if you like' : 'Up next'}</p>
        ${next ? html`<h2 class="st-display" id="st-next-h">${next.day.title}</h2>
          <p class="st-meta">${next.course.title} course · Day ${next.day.n} of ${next.course.days.length} · ${next.day.minutes} min</p>
          ${next.day.focus ? html`<p class="st-lede">${next.day.focus}</p>` : ''}
          <a class="btn btn-primary btn-lg" href="${next.href}" data-start-next>${icon('play', 'icon-sm')} Begin</a>`
          : html`<h2 class="st-display" id="st-next-h">All courses finished</h2><p><a href="#/library">Choose from the library</a>.</p>`}
        ${stressNext && next && next.course.id !== 'stress' ? html`<p class="t-sm"><a href="#/courses/stress">Continue Stress: Day ${stressNext.n}</a></p>` : ''}
      </section>
      <section class="st-streak" aria-labelledby="st-streak-h">
        <h2 class="st-kicker" id="st-streak-h">Streak</h2>
        <p class="st-streak-n" data-streak><span class="num">${st.days}</span> ${st.days === 1 ? 'day' : 'days'}</p>
        <ol class="st-week" aria-label="Last 7 days">${dots.map((d) => html`<li data-done="${d.done}" data-today="${d.today}"><span aria-hidden="true">${d.label}</span><span class="sr-only">${d.name}${d.today ? ' (today)' : ''}: ${d.done ? 'practised' : d.today ? 'not yet' : 'rest day'}</span></li>`)}</ol>
        <p class="t-sm muted">One rest day a week keeps your streak. ${doneToday ? 'Today counts.' : 'Practise today to add a day.'}</p>
        <p class="t-sm"><strong class="num">${week.length}</strong> sessions · <strong class="num">${week.reduce((a, h) => a + h.minutes, 0)}</strong> minutes in the last 7 days</p>
      </section>
      <section class="st-quick" aria-labelledby="st-quick-h">
        <h2 class="st-kicker" id="st-quick-h">Short on time</h2>
        <ul class="st-quick-list">${quick.map((q) => html`<li><a href="#/player/session/${q.id}"><span class="st-mins num">${q.minutes}</span><span><strong>${q.title}</strong><br><span class="t-sm muted">${q.description}</span></span></a></li>`)}</ul>
        <p class="t-sm"><a href="#/library">All sessions by length</a></p>
      </section>
    </div>`);
  }
  const off = store.subscribe(draw);
  draw();
  return off;
}
