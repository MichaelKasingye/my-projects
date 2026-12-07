// Guided "Try this" panel. Steps tick when their view is visited, or when a mapped store event fires.
import { html, setHTML, icon, $ } from './utils.js';

/**
 * @param {{product: object, store: object, events?: Record<number, string|string[]>, onInterest: () => void}} o
 */
export function createTour({ product, store, events = {}, onInterest }) {
  const key = `demo:${product.slug}:tour`;
  const steps = product.demoTour;
  let state = read();
  let visits = 0;
  const panel = document.createElement('aside');
  panel.className = 'tour';
  panel.setAttribute('aria-label', 'Guided demo tour');
  document.body.append(panel);

  function read() {
    // on phones the tour starts as a one-line bar so it does not cover the view
    const fresh = () => ({ done: [], dismissed: false, collapsed: window.innerWidth < 768 });
    try { return JSON.parse(sessionStorage.getItem(key)) || fresh(); } catch { return fresh(); }
  }
  function write() { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* ignore */ } }

  const eventFor = (i) => {
    const e = events[i];
    return e ? (Array.isArray(e) ? e : [e]) : null;
  };

  function render() {
    panel.hidden = state.dismissed;
    const done = new Set(state.done);
    const allDone = steps.every((_, i) => done.has(i));
    const outcome = product.story.outcomes[0];
    const nextIdx = steps.findIndex((_, i) => !done.has(i));
    const collapsed = Boolean(state.collapsed) && !allDone;
    panel.dataset.collapsed = String(collapsed);
    setHTML(panel, html`
      <div class="tour-head">
        <strong class="t-sm">Try this · ${done.size}/${steps.length}</strong>
        ${collapsed && nextIdx >= 0 ? html`<a class="tour-next t-sm" href="#/${steps[nextIdx].viewKey}" data-tour-step="${nextIdx}">Next: ${steps[nextIdx].step}</a>` : ''}
        <span class="flex">
          <button class="btn btn-quiet btn-icon btn-sm" type="button" data-tour-toggle aria-expanded="${!collapsed}" aria-label="${collapsed ? 'Show all steps' : 'Collapse the tour'}">${icon(collapsed ? 'chevron-up' : 'chevron-down', 'icon-sm')}</button>
          <button class="btn btn-quiet btn-icon btn-sm" type="button" data-tour-close aria-label="Hide the tour">${icon('x', 'icon-sm')}</button>
        </span>
      </div>
      <ol ${collapsed ? html`hidden` : ''}>${steps.map((s, i) => html`<li data-done="${done.has(i)}">
        <a href="#/${s.viewKey}" data-tour-step="${i}"><span class="tick" aria-hidden="true">${done.has(i) ? icon('check', 'icon-sm') : i + 1}</span>
        <span class="step-text">${s.step}</span><span class="sr-only">${done.has(i) ? '(done)' : ''}</span></a></li>`)}
      </ol>
      <div class="tour-outcome" data-tour-outcome ${collapsed ? html`hidden` : ''}>
        ${allDone ? html`<p><strong>Done.</strong> ${outcome.label}: <strong>${outcome.value}</strong></p>`
          : html`<p class="muted">Finish the steps to see the result: ${outcome.label.toLowerCase()}.</p>`}
        <p class="t-xs muted">Illustrative demo figure.</p>
        <button type="button" class="btn ${allDone ? 'btn-primary' : ''} btn-sm" data-tour-interest style="margin-top:.5rem">Express interest</button>
      </div>`);
  }

  function complete(i) {
    if (i < 0 || i >= steps.length || state.done.includes(i)) return;
    state.done.push(i);
    write();
    render();
  }

  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-tour-close]')) { state.dismissed = true; write(); render(); document.querySelector('[data-action="tour"]')?.focus(); }
    if (e.target.closest('[data-tour-interest]')) onInterest();
    if (e.target.closest('[data-tour-toggle]')) { state.collapsed = !state.collapsed; state.userSet = true; write(); render(); panel.querySelector('[data-tour-toggle]')?.focus(); }
  });

  store.onEvent((name) => {
    steps.forEach((_, i) => { const ev = eventFor(i); if (ev && ev.includes(name)) complete(i); });
  });

  render();
  return {
    visit(viewKey) {
      // The panel opens expanded; after the visitor moves to a second view it folds to one line showing the next step,
      // so it never covers working controls. The visitor's own expand/collapse choice wins.
      visits += 1;
      if (visits === 2 && !state.userSet && !state.collapsed) { state.collapsed = true; write(); render(); }
      steps.forEach((s, i) => { if (s.viewKey === viewKey && !eventFor(i)) complete(i); });
    },
    complete,
    open() { state.dismissed = false; write(); render(); $('a', panel)?.focus(); },
    reset() { state = { done: [], dismissed: false, collapsed: state.collapsed, userSet: state.userSet }; write(); render(); },
    get progress() { return { done: state.done.length, total: steps.length }; },
  };
}
