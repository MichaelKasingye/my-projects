// Courses (custom): three ten-day paths with progress; one course opens to its days. Only the next day can be started.
import { html, setHTML, icon } from '../../../assets/js/core/utils.js';
import { COURSES } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  const open = COURSES.find((c) => c.id === ctx.params?.[0]);
  if (open) store.dispatch('course:open', { id: open.id });

  function draw() {
    const s = store.state;
    if (!open) {
      setHTML(el, html`<ul class="st-courses">${COURSES.map((c) => {
        const done = s.progress[c.id];
        return html`<li><a class="st-course" href="#/courses/${c.id}" data-course="${c.id}">
          <span class="st-course-t">${c.title}</span>
          <span class="t-sm">${c.blurb}</span>
          <span class="st-bar" aria-hidden="true"><span style="width:${(done / c.days.length) * 100}%"></span></span>
          <span class="t-sm muted">${done === 0 ? 'Not started' : done === c.days.length ? 'Finished' : `${done} of ${c.days.length} days done`}</span></a></li>`;
      })}</ul>`);
      return;
    }
    const done = s.progress[open.id];
    setHTML(el, html`<div class="st-course-detail">
      <p class="t-sm"><a href="#/courses">All courses</a></p>
      <h2 class="st-display">${open.title}</h2>
      <p class="st-lede">${open.blurb}</p>
      <p class="t-sm muted" data-progress>${done} of ${open.days.length} days done</p>
      <ol class="st-days" data-days>${open.days.map((d) => {
        const state = d.n <= done ? 'done' : d.n === done + 1 ? 'next' : 'locked';
        return html`<li data-state="${state}" data-day="${d.n}">
          <span class="st-day-n num">${d.n}</span>
          <span class="st-day-t"><strong>${d.title}</strong><span class="t-sm muted">${d.minutes} min${d.focus ? ` · ${d.focus}` : ''}</span></span>
          ${state === 'done' ? html`<span class="st-day-s">${icon('check', 'icon-sm')} Done <a href="#/player/course/${open.id}-${d.n}" aria-label="Repeat day ${d.n}, ${d.title}">Repeat</a></span>`
            : state === 'next' ? html`<a class="btn btn-primary" href="#/player/course/${open.id}-${d.n}" data-play-next>${icon('play', 'icon-sm')} Start day ${d.n}</a>`
            : html`<span class="st-day-s muted">${icon('lock', 'icon-sm')} After day ${d.n - 1}</span>`}
        </li>`;
      })}</ol></div>`);
  }
  const off = store.subscribe(draw);
  draw();
  return off;
}
