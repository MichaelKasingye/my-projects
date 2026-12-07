// Shared helpers. This is the ONLY module allowed to assign innerHTML (see scripts/lint.py):
// data is always escaped by the `html` tagged template before it reaches the DOM.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for safe insertion into HTML text or attributes. */
export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

/** Marker for already-safe markup. */
export class SafeHTML {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

/** Mark trusted, author-written markup as safe. Never pass user or seed data to raw(). */
export function raw(markup) { return new SafeHTML(String(markup)); }

function stringify(value) {
  if (value instanceof SafeHTML) return value.value;
  if (Array.isArray(value)) return value.map(stringify).join('');
  if (value === null || value === undefined || value === false) return '';
  return escapeHTML(value);
}

/**
 * Tagged template: every interpolation is escaped unless it is a SafeHTML (from html`` or raw()).
 * @returns {SafeHTML}
 */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) {
    const v = values[i];
    // inside a quoted attribute value (aria-pressed="${x}"), booleans are written out: "false" must not become ""
    const inAttr = typeof v === 'boolean' && /=\s*"[^"]*$/.test(strings[i]);
    out += (inAttr ? String(v) : stringify(v)) + strings[i + 1];
  }
  return new SafeHTML(out);
}

/** Replace an element's content with SafeHTML. Refuses plain strings. */
export function setHTML(el, safe) {
  if (!(safe instanceof SafeHTML)) throw new TypeError('setHTML expects SafeHTML from html``');
  el.innerHTML = safe.value;
  return el;
}

/** Create an element from SafeHTML and return its first element child. */
export function fragment(safe) {
  const t = document.createElement('template');
  setHTML(t, safe);
  return t.content;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/** Delegate events: on(root, 'click', '[data-act]', (e, el) => ...) */
export function on(root, type, selector, handler, opts) {
  const fn = (e) => {
    const el = e.target.closest(selector);
    if (el && root.contains(el)) handler(e, el);
  };
  root.addEventListener(type, fn, opts);
  return () => root.removeEventListener(type, fn, opts);
}

const ICON_BASE = new URL('../../icons/lucide.svg', import.meta.url).pathname;
/** SVG icon from the local Lucide sprite. */
export function icon(name, cls = '') {
  return raw(`<svg class="icon ${escapeHTML(cls)}" aria-hidden="true" focusable="false"><use href="${ICON_BASE}#i-${escapeHTML(name)}"></use></svg>`);
}

export function debounce(fn, ms = 150) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/** Local calendar date as YYYY-MM-DD (for date inputs; toISOString would give the UTC date). */
export function isoDay(d = new Date()) { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }

export function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------- formatting ---------- */
const nfCache = new Map();
function nf(opts, locale = 'en-GB') {
  const key = locale + JSON.stringify(opts);
  if (!nfCache.has(key)) nfCache.set(key, new Intl.NumberFormat(locale, opts));
  return nfCache.get(key);
}
export const fmt = {
  num: (v, d = 0) => nf({ minimumFractionDigits: d, maximumFractionDigits: d }).format(v ?? 0),
  money: (v, cur = 'USD', d = 0, locale = 'en-US') => nf({ style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }, locale).format(v ?? 0),
  pct: (v, d = 0) => `${nf({ minimumFractionDigits: d, maximumFractionDigits: d }).format(v ?? 0)}%`,
  date: (v) => (v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'),
  dateShort: (v) => (v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'),
  time: (v) => (v ? new Date(v).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'),
  dateTime: (v) => (v ? `${fmt.dateShort(v)}, ${fmt.time(v)}` : '—'),
  ago: (v, now = Date.now()) => {
    const s = Math.round((now - new Date(v).getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    return `${Math.round(s / 86400)} d ago`;
  },
};

export function initials(name) {
  return String(name || '').replace(/^(Dr|Coach|Captain)\.?\s+/i, '').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

/** Simple sortable comparator for mixed values. */
export function compare(a, b) {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}
