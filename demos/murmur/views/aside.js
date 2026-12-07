// Desktop side panel: the week's mood at a glance, what was practised, and the latest balanced thought.
import { html, setHTML } from '../../../assets/js/core/utils.js';
import { weekBars } from './journal.js';

export function aside(el, ctx) {
  const draw = () => {
    const s = ctx.store.state;
    const bars = weekBars(s.moods);
    const tr = s.saved.find((x) => x.kind === 'Thought record');
    const week = s.moods.filter((m) => Date.now() - new Date(m.at).getTime() < 7 * 864e5);
    setHTML(el, html`<section class="mm-aside" aria-labelledby="mm-aside-h">
      <h2 class="mm-aside-h" id="mm-aside-h">This week</h2>
      <ol class="mm-aside-week" aria-label="Mood over the last 7 days">${bars.map((b) => html`<li><span class="mm-aside-bar" style="height:${b.has ? b.value * 10 : 4}%" data-ex="${Boolean(b.exercise)}" aria-hidden="true"></span>
        <span class="t-xs">${b.label}</span><span class="sr-only">${b.has ? `mood ${b.value} of 10${b.exercise ? ', exercise done' : ''}` : 'no check-in'}</span></li>`)}</ol>
      <p class="t-sm">${week.length} check-ins, ${week.filter((m) => m.exercise).length} after an exercise. <a href="#/journal">Journal</a></p>
      ${tr ? html`<h2 class="mm-aside-h">Latest balanced thought</h2><blockquote class="mm-aside-quote">${tr.reframe}</blockquote>
        <p class="t-xs muted">Instead of “${tr.thought}”</p>` : ''}
    </section>`);
  };
  ctx.store.subscribe(draw);
  draw();
}
