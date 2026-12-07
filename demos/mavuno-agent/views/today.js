// Today (custom): the agent's visits in time order, each with the one action that visit needs.
import { html, setHTML, icon, on } from '../../../assets/js/core/utils.js';
import { farmerOf, nextDue, kes, pkgOf } from '../store.js';

const KIND_ICON = { Enrolment: 'user-plus', Delivery: 'package', 'Repayment follow-up': 'smartphone' };

export function render(el, ctx) {
  const { store } = ctx;
  function draw() {
    const s = store.state;
    const visits = [...s.visits].sort((a, b) => new Date(a.time) - new Date(b.time));
    const today = visits.filter((v) => new Date(v.time).toDateString() === new Date().toDateString());
    const later = visits.filter((v) => !today.includes(v));
    const left = today.filter((v) => v.status !== 'Done').length;
    const overdue = s.instalments.filter((i) => i.status === 'Overdue');
    const item = (v) => {
      const f = v.farmer && farmerOf(s, v.farmer);
      const due = f && nextDue(s, f.id);
      return html`<li class="ma-visit" data-visit="${v.id}" data-done="${v.status === 'Done'}">
        <span class="ma-time num">${new Date(v.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}${new Date(v.time).toDateString() !== new Date().toDateString() ? html`<br><span class="t-xs">${new Date(v.time).toLocaleDateString('en-GB', { weekday: 'short' })}</span>` : ''}</span>
        <div class="ma-visit-body">
          <p class="ma-kind">${icon(KIND_ICON[v.kind] || 'map-pin', 'icon-sm')} ${v.kind} · ${v.village}</p>
          <p class="ma-who">${v.who}</p>
          <p class="t-sm muted">${v.note}${v.kind === 'Repayment follow-up' && due ? ` · ${kes(due.amount)} due` : ''}</p>
          ${v.status === 'Done' ? html`<p class="ma-done">${icon('check', 'icon-sm')} Done${v.kind === 'Enrolment' && v.farmer ? html` · <a href="#/farmers/${v.farmer}">${v.farmer}</a>` : ''}</p>`
          : v.kind === 'Enrolment' ? html`<a class="btn btn-primary btn-sm" href="#/enrol?visit=${v.id}">Start enrolment</a>`
          : v.kind === 'Delivery' ? html`<button type="button" class="btn btn-sm btn-primary" data-deliver="${v.id}">Confirm delivery</button>`
          : html`<div class="flex flex-wrap gap-2"><a class="btn btn-sm" href="#/repayments">Repayments</a><button type="button" class="btn btn-sm" data-visit-done="${v.id}">Mark visited</button></div>`}
        </div></li>`;
    };
    setHTML(el, html`<div class="ma-today">
      <p class="ma-summary"><strong>${left} of ${today.length}</strong> visits left today${overdue.length ? html` · <a href="#/repayments">${overdue.length} instalments overdue</a>` : ''}</p>
      <ol class="ma-visits" aria-label="Today's visits">${today.map(item)}</ol>
      ${later.length ? html`<h2 class="ma-h">Coming up</h2><ol class="ma-visits" aria-label="Coming up">${later.map(item)}</ol>` : ''}
    </div>`);
  }
  const offs = [
    on(el, 'click', '[data-deliver]', async (_e, b) => {
      const v = store.state.visits.find((x) => x.id === b.dataset.deliver);
      const f = farmerOf(store.state, v.farmer);
      const ok = await ctx.confirmDialog('Confirm delivery', `${f.name} received the ${pkgOf(f.pkg).name.toLowerCase()} package: ${pkgOf(f.pkg).items.join(', ')}.`, 'Confirm delivery');
      if (!ok) return;
      store.dispatch('visit:done', { id: v.id });
      ctx.toast(`Delivery to ${f.name} confirmed`);
    }),
    on(el, 'click', '[data-visit-done]', (_e, b) => { store.dispatch('visit:done', { id: b.dataset.visitDone }); ctx.toast('Visit marked done'); }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
