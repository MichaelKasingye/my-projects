// Portfolio card markup, kept in step with card() in scripts/build_portfolio.py.
import { html } from '../core/utils.js';
import { productNo, AI_LABELS } from '../core/registry.js';

export function firstSentence(text) {
  const m = String(text).match(/^(.+?[.!?])(\s|$)/);
  return m ? m[1] : String(text);
}

function mini(p) {
  const t = p.theme;
  const style = `--m-primary:${t.primary};--m-bg:${t.background};--m-surface:${t.surface};--m-border:${t.border};--m-text:${t.text};--m-on:${t.onPrimary}`;
  const shell = p.app.shell;
  const inner = shell === 'mobile-frame'
    ? html`<div class="mini-phone"><b>${p.brandMark.text}</b><span class="mini-rows"><i></i><i></i><i></i></span><i></i></div>`
    : html`<div class="mini-side"><b>${shell === 'icon-rail' ? '' : p.brandMark.text}</b><i></i><i></i><i></i></div>
      <div class="mini-main"><b>${p.app.views[0].label}</b><div class="mini-kpis"><i></i><i></i><i></i></div>
      <div class="mini-rows"><i></i><i></i><i></i><i></i></div></div>`;
  return html`<div class="mini" data-shell="${shell}" style="${style}" role="img" aria-label="${p.preview.alt}">${inner}</div>`;
}

export function preview(p) {
  return p.preview.image
    ? html`<img src="${p.preview.image}" width="1280" height="800" alt="${p.preview.alt}" loading="lazy" decoding="async">`
    : mini(p);
}

export function card(p, size = '') {
  const url = `demos/${p.slug}/`;
  return html`<article class="work ${size}" data-slug="${p.slug}">
  <a class="work-frame" href="${url}" tabindex="-1" aria-hidden="true">${preview(p)}</a>
  <div class="work-body">
    <p class="work-meta"><span class="no">${productNo(p.id)}</span><span>${p.industryName}</span></p>
    <h3><a href="${url}">${p.name}</a></h3>
    <p class="tagline">${p.tagline}</p>
    <p class="problem">${firstSentence(p.story.problem)}</p>
    <p class="work-tags"><span class="badge">${AI_LABELS[p.aiClassification]}</span>${p.buildStatus === 'complete' ? '' : html`<span class="badge badge-build">In build</span>`}</p>
  </div>
  <div class="work-actions">
    <a class="btn btn-sm" href="${url}">View prototype</a>
    <a class="btn btn-sm btn-quiet" href="interest.html?product=${p.slug}&type=PROTOTYPE" data-interest data-interest-product="${p.slug}" data-interest-type="PROTOTYPE">Express interest</a>
  </div>
</article>`;
}
