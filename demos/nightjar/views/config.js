// Nightjar stories (catalogue): typographic night tiles, filterable by narrator, length and mood.
import { html } from '../../../assets/js/core/utils.js';

export const stories = (ctx) => ({
  collection: 'stories',
  noun: 'stories',
  minWidth: '12rem',
  search: ['title', 'narrator', 'setting', 'blurb'],
  searchPlaceholder: 'Title, narrator or place',
  filters: [{ key: 'narrator', label: 'Narrator' }, { key: 'length', label: 'Length' }, { key: 'mood', label: 'For a day that felt' }],
  image: (r) => html`<div class="nj-tile" data-setting="${r.setting}"><span class="nj-tile-min num">${r.minutes}</span><span class="nj-tile-u">min · ${r.setting}</span></div>`,
  title: (r) => r.title,
  subtitle: (r) => r.blurb,
  meta: (r) => `Read by ${r.narrator} · for ${r.mood.toLowerCase()} days`,
  detail: (r) => html`<p>${r.blurb}</p><dl class="kv" style="margin-top:1rem"><dt>Narrator</dt><dd>${r.narrator}</dd><dt>Length</dt><dd>${r.minutes} minutes, fades out at the end</dd><dt>Setting</dt><dd>${r.setting}</dd></dl>`,
  select: { label: (r, c) => (c.store.state.nowPlaying?.storyId === r.id ? 'Playing' : 'Play'), disabled: (r, c) => c.store.state.nowPlaying?.storyId === r.id,
    run: (r, c) => { c.store.dispatch('play:story', { id: r.id }); c.toast(`Playing ${r.title}`); c.navigate('tonight'); } },
  ctx,
});
