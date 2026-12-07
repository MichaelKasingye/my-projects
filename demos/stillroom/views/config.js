// Stillroom library (catalogue): sessions as typographic tiles, filterable by theme, length and kind.
import { html } from '../../../assets/js/core/utils.js';

export const library = (ctx) => ({
  collection: 'library',
  noun: 'sessions',
  minWidth: '13rem',
  search: ['title', 'theme', 'description', 'guide'],
  searchPlaceholder: 'Try "sleep" or "breath"',
  filters: [{ key: 'length', label: 'Length' }, { key: 'theme', label: 'Theme' }, { key: 'kind', label: 'Kind' }],
  image: (r, c, big) => html`<div class="st-tile" data-theme="${r.theme}" ${big ? html`data-big` : ''}><span class="st-tile-n num">${r.minutes}</span><span class="st-tile-u">min</span></div>`,
  title: (r) => r.title,
  subtitle: (r) => r.description,
  meta: (r) => `${r.theme} · ${r.kind}${r.guide !== 'None' ? ` · ${r.guide}` : ''}`,
  detail: (r) => html`<p>${r.description}</p><dl class="kv" style="margin-top:1rem"><dt>Length</dt><dd>${r.minutes} minutes</dd><dt>Theme</dt><dd>${r.theme}</dd><dt>Voice</dt><dd>${r.guide === 'None' ? 'No voice' : r.guide}</dd></dl>`,
  select: { label: 'Play', run: (r, c) => c.navigate('player', 'session', r.id) },
  ctx,
});
