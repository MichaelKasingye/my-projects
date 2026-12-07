// industries.html (all 26) and industries.html?i=<slug> (one industry, its products and related industries).
import { html, setHTML, $, icon } from '../core/utils.js';
import { loadRegistry } from '../core/registry.js';
import { mountDirectory } from './directory-core.js';

const params = new URLSearchParams(location.search);
const slug = params.get('i');
const view = $('[data-industry-view]');
const all = $('[data-industry-all]');

const indIcon = (s) => html`<svg class="ind-icon" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><use href="assets/icons/industries.svg#ind-${s}"></use></svg>`;

/** Related industries: neighbours in the registry order, which groups adjacent sectors. */
export function related(industries, slugValue, n = 3) {
  const i = industries.findIndex((x) => x.slug === slugValue);
  const out = [];
  for (let d = 1; out.length < n && d < industries.length; d += 1) {
    for (const j of [i - d, i + d]) {
      if (j >= 0 && j < industries.length && out.length < n) out.push(industries[j]);
    }
  }
  return out;
}

async function showIndustry() {
  const { products, industries } = await loadRegistry();
  const ind = industries.find((x) => x.slug === slug);
  if (!ind) {
    setHTML(view, html`<section class="hero"><div class="wrap"><p class="section-no">Industries</p>
      <h1 class="hero-title" style="font-size:clamp(2.2rem,5vw,3.5rem);margin-top:1rem">No industry called &#8220;${slug}&#8221;</h1>
      <p style="margin-top:1rem"><a href="industries.html">See all ${industries.length} industries</a></p></div></section>`);
    view.hidden = false; all.hidden = true;
    return;
  }
  document.title = `${ind.name} · Proofroom`;
  const items = products.filter((p) => p.industry === ind.slug);
  const rel = related(industries, ind.slug);
  const directoryMarkup = items.length ? html`
    <div class="index-layout" data-directory data-prefix="ind" data-page-size="24" data-industry="${ind.slug}">
      <form class="filters" data-filters aria-label="Filter ${ind.name} prototypes">
        <div class="field"><label class="label" for="ind-q">Search in ${ind.name}</label>
          <input class="input" id="ind-q" name="q" type="search" placeholder="Name, problem or keyword" autocomplete="off"></div>
        <details class="filter-more" open data-filter-more><summary class="btn btn-sm">${icon('sliders-horizontal', 'icon-sm')} Filters and sort</summary><div class="filter-more-body">
        <fieldset><legend>AI</legend>
          <label class="check"><input type="checkbox" name="ai" value="ai-first"> <span>AI-first</span></label>
          <label class="check"><input type="checkbox" name="ai" value="ai-enhanced"> <span>AI-enhanced</span></label>
          <label class="check"><input type="checkbox" name="ai" value="traditional"> <span>Traditional</span></label></fieldset>
        <fieldset><legend>Collection</legend><label class="check"><input type="checkbox" name="featured" value="1"> <span>Featured only</span></label></fieldset>
        <div class="field"><label class="label" for="ind-sort">Sort</label>
          <select class="select" id="ind-sort" name="sort"><option value="number">By number</option><option value="az">A to Z</option><option value="industry">By industry</option></select></div></div></details>
        <div style="display:flex;gap:.5rem"><button class="btn btn-sm btn-primary" type="submit" data-apply>Apply</button><button class="btn btn-sm" type="reset" data-clear>Clear filters</button></div>
      </form>
      <div>
        <h2 class="sr-only">Prototypes</h2><div class="result-bar"><p aria-live="polite" data-count></p>
          <div class="seg" role="group" aria-label="Layout"><button type="button" data-view="grid" aria-pressed="true">${icon('layout-grid', 'icon-sm')} Grid</button><button type="button" data-view="list" aria-pressed="false">${icon('list', 'icon-sm')} List</button></div></div>
        <div class="cards-grid" data-results></div>
        <nav class="pager" aria-label="Pages" data-pager hidden></nav>
      </div>
    </div>` : html`
    <div class="empty" data-empty>${icon('hammer', 'icon-lg')}
      <h3 class="h3">${ind.name} is in development</h3>
      <p class="muted">No prototype is published for this industry yet. If you have a problem worth solving here, tell us about it.</p>
      <p><a class="btn btn-primary" href="interest.html?type=IDEA&industry=${ind.slug}" data-interest data-interest-type="IDEA" data-interest-industry="${ind.slug}">Suggest a product</a></p></div>`;

  setHTML(view, html`
    <section class="hero" style="padding-bottom:2rem" aria-labelledby="ind-h">
      <div class="wrap">
        <p class="section-no"><a href="industries.html" style="text-decoration:underline;text-underline-offset:3px">Industries</a> / ${ind.status === 'live' ? `${items.length} prototypes` : 'In development'}</p>
        <div style="display:flex;gap:1.25rem;align-items:center;margin-top:1.25rem">
          <span style="color:${ind.accent}" class="ind-hero-icon">${indIcon(ind.slug)}</span>
          <h1 class="hero-title" id="ind-h" style="font-size:clamp(2.2rem,5vw,4rem)">${ind.name}</h1></div>
        <p style="color:var(--brand-muted);max-width:40rem;margin-top:1.25rem;font-size:1.125rem">${ind.description}</p>
      </div>
    </section>
    <section class="section" style="padding-top:2rem" aria-label="${ind.name} prototypes"><div class="wrap">${directoryMarkup}</div></section>
    <section class="section" aria-labelledby="rel-h"><div class="wrap">
      <div class="section-head"><p class="section-no">Related</p><h2 class="section-title" id="rel-h">Related industries</h2><div></div></div>
      <div class="industry-grid">${rel.map((r) => html`<a class="industry" href="industries.html?i=${r.slug}" data-status="${r.status}">
        <span style="color:${r.accent}">${indIcon(r.slug)}</span><h3>${r.name}</h3><p>${r.description}</p>
        <span class="count">${r.status === 'live' ? `${r.count} prototypes` : 'In development'}</span></a>`)}</div>
    </div></section>`);
  view.hidden = false;
  all.hidden = true;
  const dir = $('[data-directory]', view);
  if (dir) await mountDirectory(dir);
}

(slug ? showIndustry() : Promise.resolve()).then(() => { document.body.dataset.ready = 'true'; });
