// records-workspace: searchable, filterable, sortable table with detail drawer, create form and status actions.
import { html, setHTML, $, on, icon, fmt, compare, debounce } from '../core/utils.js';
import { renderFields, validate, readForm, showErrors } from '../core/form-validation.js';

/** Format a cell value. f: 'money'|'date'|'dateTime'|'num'|'pct'|function */
export function formatValue(v, f, r, opts = {}) {
  if (typeof f === 'function') return f(v, r);
  if (v === undefined || v === null || v === '') return '—';
  switch (f) {
    case 'money': return fmt.money(v, opts.currency || 'USD', opts.decimals ?? 0, opts.locale);
    case 'date': return fmt.date(v);
    case 'dateShort': return fmt.dateShort(v);
    case 'dateTime': return fmt.dateTime(v);
    case 'time': return fmt.time(v);
    case 'num': return fmt.num(v, opts.decimals ?? 0);
    case 'pct': return fmt.pct(v, opts.decimals ?? 0);
    case 'ago': return fmt.ago(v);
    default: return v;
  }
}

export function statusChip(value, tones = {}) {
  return html`<span class="chip" data-tone="${tones[value] || ''}">${value}</span>`;
}

/**
 * @param {HTMLElement} el
 * @param {object} o see docs/ARCHITECTURE.md (records-workspace options)
 */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const idField = o.idField || 'id';
  const label = o.label || 'record';
  const state = { q: '', filters: {}, sort: o.defaultSort || null };
  const uidp = `rw-${o.collection}`;

  const rows = () => {
    let list = (store.state[o.collection] || []).slice();
    if (o.filterFn) list = list.filter((r) => o.filterFn(r, ctx));
    return list;
  };
  const optionsFor = (f) => f.options || Array.from(new Set(rows().map((r) => r[f.key]).filter((v) => v !== undefined && v !== ''))).sort(compare);

  setHTML(el, html`
    ${o.summary ? html`<div data-summary style="margin-bottom:var(--gap)"></div>` : ''}
    <div class="flex flex-wrap items-end gap-3" style="margin-bottom:var(--gap)">
      <div class="field" style="flex:1 1 14rem;max-width:22rem">
        <label class="label" for="${uidp}-q">Search ${o.labelPlural || `${label}s`}</label>
        <input class="input" id="${uidp}-q" type="search" placeholder="${o.searchPlaceholder || 'Search'}" data-q autocomplete="off">
      </div>
      ${(o.filters || []).map((f) => html`<div class="field" style="min-width:10rem">
        <label class="label" for="${uidp}-f-${f.key}">${f.label}</label>
        <select class="select" id="${uidp}-f-${f.key}" data-filter="${f.key}">
          <option value="">All</option>${optionsFor(f).map((v) => html`<option value="${v}">${f.optionLabel ? f.optionLabel(v) : v}</option>`)}
        </select></div>`)}
      <span class="t-sm muted" data-count aria-live="polite" style="padding-bottom:.55rem"></span>
      ${o.create ? html`<button class="btn btn-primary" type="button" data-create style="margin-left:auto">${icon('plus', 'icon-sm')} ${o.create.label || `New ${label}`}</button>` : ''}
    </div>
    <div class="table-wrap"><table class="table cards">
      <caption class="sr-only">${o.caption || o.labelPlural || `${label}s`}</caption>
      <thead><tr>${o.columns.map((c) => html`<th scope="col" class="${c.align === 'r' ? 'r' : ''}" aria-sort="none" data-col="${c.key}">
        ${c.sortable === false ? c.label : html`<button class="sort-btn" type="button" data-sort="${c.key}">${c.label}<span aria-hidden="true" data-arrow></span></button>`}</th>`)}</tr></thead>
      <tbody data-rows></tbody>
    </table></div>`);

  const tbody = $('[data-rows]', el);

  function filtered() {
    const q = state.q.trim().toLowerCase();
    const fields = o.search || o.columns.map((c) => c.key);
    let list = rows().filter((r) => {
      if (q && !fields.some((k) => String(r[k] ?? '').toLowerCase().includes(q))) return false;
      return Object.entries(state.filters).every(([k, v]) => !v || String(r[k]) === v);
    });
    if (state.sort) {
      const col = o.columns.find((c) => c.key === state.sort.key);
      const val = (r) => (col?.sortValue ? col.sortValue(r) : r[state.sort.key]);
      list = list.sort((a, b) => compare(val(a), val(b)) * (state.sort.dir === 'desc' ? -1 : 1));
    }
    return list;
  }

  function cell(c, r) {
    if (c.render) return c.render(r, ctx);
    if (o.status && c.key === o.status.key) return statusChip(r[c.key], o.status.tones);
    return formatValue(r[c.key], c.format, r, o);
  }

  function draw() {
    const list = filtered();
    $('[data-count]', el).textContent = `${list.length} of ${rows().length}`;
    if (o.summary) setHTML($('[data-summary]', el), o.summary(rows(), ctx));
    if (!list.length) {
      setHTML(tbody, html`<tr><td colspan="${o.columns.length}"><div class="empty" data-empty>
        <strong>${rows().length ? `No ${o.labelPlural || `${label}s`} match` : (o.emptyTitle || `No ${o.labelPlural || `${label}s`} yet`)}</strong>
        ${rows().length ? html`Try a different search or <button class="link-btn" type="button" data-clear>clear the filters</button>.` : (o.emptyText || '')}
      </div></td></tr>`);
      return;
    }
    setHTML(tbody, html`${list.map((r) => html`<tr data-id="${r[idField]}" data-href tabindex="0" aria-label="Open ${label} ${r[o.titleField || idField]}">
      ${o.columns.map((c) => html`<td data-label="${c.label}" class="${c.align === 'r' ? 'r' : ''}">${cell(c, r)}</td>`)}</tr>`)}`);
    $$sortArrows();
  }

  function $$sortArrows() {
    el.querySelectorAll('th[data-col]').forEach((th) => {
      const on = state.sort && state.sort.key === th.dataset.col;
      th.setAttribute('aria-sort', on ? (state.sort.dir === 'desc' ? 'descending' : 'ascending') : 'none');
      const arrow = th.querySelector('[data-arrow]');
      if (arrow) arrow.textContent = on ? (state.sort.dir === 'desc' ? '↓' : '↑') : '';
    });
  }

  function openDetail(id, { fromRoute = false } = {}) {
    const r = (store.state[o.collection] || []).find((x) => String(x[idField]) === String(id));
    if (!r) { if (fromRoute) ctx.toast(`${label} ${id} was not found`, { tone: 'danger' }); return; }
    const d = o.detail || {};
    const fields = d.fields || o.columns;
    const actions = (d.actions || []).filter((a) => !a.when || a.when(r, ctx));
    const title = d.title ? d.title(r) : `${label[0].toUpperCase()}${label.slice(1)} ${r[idField]}`;
    const dlg = ctx.openDrawer({
      title,
      label: 'detail',
      body: html`
        ${o.status ? html`<p style="margin-bottom:1rem">${statusChip(r[o.status.key], o.status.tones)}</p>` : ''}
        <dl class="kv">${fields.map((f) => html`<dt>${f.label}</dt><dd>${f.render ? f.render(r, ctx) : (o.status && f.key === o.status.key ? statusChip(r[f.key], o.status.tones) : formatValue(r[f.key], f.format, r, o))}</dd>`)}</dl>
        ${d.extra ? html`<div style="margin-top:1.25rem">${d.extra(r, ctx)}</div>` : ''}`,
      actions: actions.length ? html`${actions.map((a, i) => html`<button type="button" class="btn ${a.primary ? 'btn-primary' : ''}" data-detail-action="${i}">${a.label}</button>`)}` : null,
      onMount: (dl) => {
        dl.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-detail-action]');
          if (!b) return;
          const a = actions[Number(b.dataset.detailAction)];
          const res = await a.run(r, ctx, dl);
          if (res !== false) { dl.close(); if (a.toast) ctx.toast(typeof a.toast === 'function' ? a.toast(r) : a.toast); }
        });
        d.onOpen?.(r, dl, ctx);
      },
      onClose: () => {
        if (ctx.params?.[0]) history.replaceState(null, '', `#/${ctx.meta.key}`);
      },
    });
    return dlg;
  }

  function openCreate() {
    const c = o.create;
    const values = c.defaults ? c.defaults(ctx) : {};
    const fid = `${uidp}-new`;
    ctx.openDialog({
      title: c.title || c.label || `New ${label}`,
      label: 'create',
      body: html`<form id="${fid}" novalidate>${c.intro ? html`<p class="muted t-sm" style="margin-bottom:1rem">${c.intro}</p>` : ''}
        <div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div style="display:grid;gap:.9rem">${renderFields(fid, c.fields, values)}</div></form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button>
        <button class="btn btn-primary" type="submit" form="${fid}">${c.submitLabel || 'Save'}</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form');
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const vals = readForm(form, c.fields);
          const errors = { ...validate(c.fields, vals), ...(c.check ? c.check(vals, ctx) : {}) };
          if (!showErrors(form, errors, fid)) return;
          const record = c.build ? c.build(vals, ctx) : { ...vals };
          if (c.action) store.dispatch(c.action, { ...record });
          else store.dispatch('record:create', { collection: o.collection, record, prefix: c.prefix, label, log: c.log ? c.log(record) : undefined });
          dlg.close();
          ctx.toast(c.toast ? c.toast(record) : `${label[0].toUpperCase()}${label.slice(1)} created`);
        });
        form.querySelector('input, select, textarea')?.focus();
      },
    });
  }

  const offs = [
    on(el, 'input', '[data-q]', debounce((e) => { state.q = e.target.value; draw(); }, 80)),
    on(el, 'change', '[data-filter]', (e, s) => { state.filters[s.dataset.filter] = s.value; draw(); }),
    on(el, 'click', '[data-sort]', (e, b) => {
      const key = b.dataset.sort;
      state.sort = state.sort && state.sort.key === key ? { key, dir: state.sort.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' };
      draw();
    }),
    on(el, 'click', '[data-clear]', () => {
      state.q = ''; state.filters = {};
      $('[data-q]', el).value = '';
      el.querySelectorAll('[data-filter]').forEach((s) => { s.value = ''; });
      draw();
    }),
    on(el, 'click', 'tr[data-id]', (e, tr) => { if (!e.target.closest('button, a, input, select')) openDetail(tr.dataset.id); }),
    on(el, 'keydown', 'tr[data-id]', (e, tr) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(tr.dataset.id); } }),
    on(el, 'click', '[data-create]', openCreate),
    store.subscribe(draw),
  ];
  draw();
  if (ctx.params?.[0]) openDetail(ctx.params[0], { fromRoute: true });
  return () => offs.forEach((f) => f());
}
