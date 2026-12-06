// The searchable, filterable product directory (homepage index, prototypes.html, industry views).
// State lives in the URL query string so a filtered view can be shared and survives reload.
import { html, setHTML, $, $$, debounce, icon } from '../core/utils.js';
import { loadRegistry } from '../core/registry.js';
import { createIndex } from '../core/search.js';
import { card } from './cards.js';

export const SEARCH_FIELDS = [
  { field: 'name', weight: 6 },
  { field: (p) => p.keywords, weight: 4 },
  { field: 'tagline', weight: 3 },
  { field: 'industryName', weight: 3 },
  { field: 'description', weight: 2 },
  { field: (p) => p.features.map((f) => `${f.title} ${f.description}`), weight: 2 },
  { field: (p) => `${p.story.problem} ${p.story.solution}`, weight: 1 },
  { field: 'longDescription', weight: 1 },
];

const SORTS = {
  number: (a, b) => a.id - b.id,
  az: (a, b) => a.name.localeCompare(b.name),
  industry: (a, b) => a.industryName.localeCompare(b.industryName) || a.id - b.id,
};

/** Pure filter + sort, exported for unit tests. */
export function applyFilters(products, index, s) {
  let list = s.q ? index.search(s.q) : products.slice();
  if (s.ind.length) list = list.filter((p) => s.ind.includes(p.industry));
  if (s.ai.length) list = list.filter((p) => s.ai.includes(p.aiClassification));
  if (s.featured) list = list.filter((p) => p.featured);
  if (!s.q || s.sort !== 'number') list.sort(SORTS[s.sort] || SORTS.number);
  return list;
}

export function readState(params, lockedIndustry) {
  const list = (k) => (params.get(k) || '').split(',').map((v) => v.trim()).filter(Boolean);
  return {
    q: params.get('q') || '',
    ind: lockedIndustry ? [lockedIndustry] : list('ind'),
    ai: list('ai'),
    featured: params.get('featured') === '1',
    sort: SORTS[params.get('sort')] ? params.get('sort') : 'number',
    page: Math.max(1, parseInt(params.get('page'), 10) || 1),
    view: params.get('view') === 'list' ? 'list' : 'grid',
  };
}

export function writeState(params, s, lockedIndustry) {
  const set = (k, v) => (v ? params.set(k, v) : params.delete(k));
  set('q', s.q);
  if (!lockedIndustry) set('ind', s.ind.join(','));
  set('ai', s.ai.join(','));
  set('featured', s.featured ? '1' : '');
  set('sort', s.sort === 'number' ? '' : s.sort);
  set('page', s.page > 1 ? String(s.page) : '');
  set('view', s.view === 'list' ? 'list' : '');
  return params;
}

export async function mountDirectory(root, { syncUrl = true } = {}) {
  const { products } = await loadRegistry();
  const locked = root.dataset.industry || '';
  const pageSize = parseInt(root.dataset.pageSize, 10) || 24;
  const index = createIndex(products, SEARCH_FIELDS);
  const form = $('[data-filters]', root);
  const results = $('[data-results]', root);
  const countEl = $('[data-count]', root);
  const pager = $('[data-pager]', root);
  const viewBtns = $$('[data-view]', root);
  let state = readState(syncUrl ? new URLSearchParams(location.search) : new URLSearchParams(), locked);

  function syncForm() {
    form.elements.q.value = state.q;
    $$('input[name="ind"]', form).forEach((c) => { c.checked = state.ind.includes(c.value); });
    $$('input[name="ai"]', form).forEach((c) => { c.checked = state.ai.includes(c.value); });
    form.elements.featured.checked = state.featured;
    form.elements.sort.value = state.sort;
  }

  function readForm() {
    return {
      ...state,
      q: form.elements.q.value.trim(),
      ind: locked ? [locked] : $$('input[name="ind"]:checked', form).map((c) => c.value),
      ai: $$('input[name="ai"]:checked', form).map((c) => c.value),
      featured: form.elements.featured.checked,
      sort: form.elements.sort.value,
      page: 1,
    };
  }

  function emptyState() {
    const suggestions = state.q ? index.suggest(state.q) : [];
    const tryList = suggestions.length ? suggestions : ['booking', 'fleet', 'claims', 'inventory'];
    return html`<div class="empty" style="grid-column:1/-1" data-empty>
      ${icon('search-x', 'icon-lg')}
      <h3 class="h3">No prototype matches${state.q ? html` &#8220;${state.q}&#8221;` : ''}</h3>
      <p class="muted">Remove a filter, or try ${suggestions.length ? 'a close match' : 'one of these'}:</p>
      <p style="display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center">
        ${tryList.map((t) => html`<button class="btn btn-sm" type="button" data-try="${t}">${t}</button>`)}</p>
      <p><button class="btn btn-sm btn-quiet" type="button" data-clear-all>Clear all filters</button></p>
    </div>`;
  }

  function render({ focusResults = false } = {}) {
    const list = applyFilters(products, index, state);
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    state.page = Math.min(state.page, pages);
    const slice = list.slice((state.page - 1) * pageSize, state.page * pageSize);
    results.className = state.view === 'list' ? 'cards-list' : 'cards-grid';
    setHTML(results, slice.length ? html`${slice.map((p) => card(p))}` : emptyState());
    const from = list.length ? (state.page - 1) * pageSize + 1 : 0;
    setHTML(countEl, html`<strong>${list.length}</strong> ${list.length === 1 ? 'prototype' : 'prototypes'}${pages > 1 ? html` <span class="muted">· showing ${from}–${from + slice.length - 1}</span>` : ''}`);
    viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
    pager.hidden = pages < 2;
    if (pages > 1) {
      const nums = Array.from({ length: pages }, (_, i) => i + 1);
      setHTML(pager, html`
        <button class="btn btn-sm" type="button" data-page="${state.page - 1}" ${state.page === 1 ? html`disabled` : ''}>Previous</button>
        ${nums.map((n) => html`<button class="btn btn-sm" type="button" data-page="${n}" ${n === state.page ? html`aria-current="page"` : ''} aria-label="Page ${n}">${n}</button>`)}
        <button class="btn btn-sm" type="button" data-page="${state.page + 1}" ${state.page === pages ? html`disabled` : ''}>Next</button>`);
    }
    if (syncUrl) {
      const params = writeState(new URLSearchParams(location.search), state, locked);
      const qs = params.toString();
      history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
    }
    if (focusResults) countEl.focus?.();
  }

  const update = () => { state = readForm(); render(); };
  form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
  form.addEventListener('change', (e) => { if (e.target.name !== 'q') update(); });
  form.elements.q.addEventListener('input', debounce(update, 180));
  form.addEventListener('reset', (e) => {
    e.preventDefault();
    state = { ...readState(new URLSearchParams(), locked), view: state.view };
    syncForm();
    render();
  });
  // on small screens the filters start folded so results come first; on wide screens they are always open
  const more = $('[data-filter-more]', root);
  if (more) {
    const wide = matchMedia('(min-width: 1024px)');
    const sync = () => { more.open = wide.matches; };
    sync();
    wide.addEventListener('change', sync);
  }
  // the Apply button is only needed without JavaScript
  $('[data-apply]', form).hidden = true;
  viewBtns.forEach((b) => b.addEventListener('click', () => { state.view = b.dataset.view; render(); }));
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    state.page = parseInt(b.dataset.page, 10);
    render();
    countEl.setAttribute('tabindex', '-1');
    countEl.focus();
    root.scrollIntoView({ block: 'start' });
  });
  results.addEventListener('click', (e) => {
    const t = e.target.closest('[data-try]');
    if (t) { state = { ...readState(new URLSearchParams(), locked), q: t.dataset.try, view: state.view }; syncForm(); render(); return; }
    if (e.target.closest('[data-clear-all]')) { form.reset(); }
  });
  syncForm();
  render();
  root.dataset.ready = 'true';
  return { getState: () => ({ ...state }), render };
}
