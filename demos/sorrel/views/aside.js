// Desktop side panel: the five care levels Sorrel can recommend, the profile facts it weighs, and the latest result.
import { html, setHTML, fmt } from '../../../assets/js/core/utils.js';
import { LEVELS, symptomLabel } from '../store.js';

export function aside(el, ctx) {
  const draw = () => {
    const s = ctx.store.state;
    const last = [...s.assessments].sort((a, b) => new Date(b.at) - new Date(a.at))[0];
    const p = s.profile;
    setHTML(el, html`<section class="sr-aside" aria-labelledby="sr-aside-h">
      <h2 class="sr-aside-h" id="sr-aside-h">Five possible answers</h2>
      <ol class="sr-aside-ladder">${Object.entries(LEVELS).sort((a, b) => b[1].rank - a[1].rank).map(([k, l]) => html`<li data-tone="${l.tone}" data-current="${last?.level === k}"><strong>${l.label}</strong><span>${l.action}</span></li>`)}</ol>
      <h2 class="sr-aside-h">What changes the advice</h2>
      <p class="t-sm">Age ${p.age}${p.pregnant !== 'No' && p.sex === 'Female' ? ', possibly pregnant' : ''}${p.conditions.length ? `, ${p.conditions.join(', ').toLowerCase()}` : ''}. These can move a result one step sooner. <a href="#/profile">Edit profile</a></p>
      ${last ? html`<h2 class="sr-aside-h">Last result</h2><p class="t-sm"><strong>${LEVELS[last.level].label}</strong> for ${symptomLabel(last.symptom).toLowerCase()}, ${fmt.ago(last.at)}. <a href="#/result/${last.id}">Open</a></p>` : ''}
    </section>`);
  };
  ctx.store.subscribe(draw);
  draw();
}
