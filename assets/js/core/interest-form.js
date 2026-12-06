// Interest form: collects details in the browser and hands them off as a prefilled email or WhatsApp message.
// Nothing is sent or stored by this site. The wording never claims a message was received.
import { html, setHTML, icon, $ } from './utils.js';
import { loadRegistry } from './registry.js';
import { loadRules, validateInterest, buildMessage, mailtoLink, whatsappLink, LABELS } from './validate-interest.js';
import { showErrors } from './form-validation.js';
import { openDialog } from './modal.js';
import { config } from '../config.js';

/**
 * Mount the form into an element.
 * @param {HTMLElement} el
 * @param {{product?: string, type?: string, industry?: string, source?: string, compact?: boolean}} opts
 */
export async function mountInterestForm(el, opts = {}) {
  const [rules, { products, industries }] = await Promise.all([loadRules(), loadRegistry()]);
  const product = products.find((p) => p.slug === opts.product);
  const industry = product?.industry || opts.industry || '';
  const type = rules.types.some((t) => t.value === opts.type) ? opts.type : (product ? 'PROTOTYPE' : '');
  const source = opts.source || location.pathname;
  const fid = `interest-${Math.random().toString(36).slice(2, 6)}`;

  const field = (key, control, hint = '') => html`<div class="field" data-field="${key}">
    <label class="label" for="${fid}-${key}">${LABELS[key]}${rules.required.includes(key) ? html`<span aria-hidden="true"> *</span>` : html` <span class="muted">(optional)</span>`}</label>
    ${control}${hint ? html`<span class="field-hint">${hint}</span>` : ''}
    <span class="field-error" id="${fid}-${key}-err"></span></div>`;
  const input = (key, typeAttr = 'text', auto = '') => html`<input class="input" id="${fid}-${key}" name="${key}" type="${typeAttr}"
    maxlength="${rules.maxLength[key] || 200}" autocomplete="${auto}" aria-describedby="${fid}-${key}-err">`;

  setHTML(el, html`<form novalidate data-interest-form>
    <div class="disclaimer" data-error-summary tabindex="-1" hidden></div>
    <div style="display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))">
      ${field('fullName', input('fullName', 'text', 'name'))}
      ${field('email', input('email', 'email', 'email'))}
      ${field('phone', input('phone', 'tel', 'tel'))}
      ${field('organisation', input('organisation', 'text', 'organization'))}
      ${field('country', html`<select class="select" id="${fid}-country" name="country" aria-describedby="${fid}-country-err">
        <option value="">Choose a country</option>${rules.countries.map((c) => html`<option>${c}</option>`)}</select>`)}
      ${field('interestType', html`<select class="select" id="${fid}-interestType" name="interestType" aria-describedby="${fid}-interestType-err">
        <option value="">Choose one</option>${rules.types.map((t) => html`<option value="${t.value}" ${t.value === type ? html`selected` : ''}>${t.label}</option>`)}</select>`)}
      ${field('product', html`<select class="select" id="${fid}-product" name="product">
        <option value="">General enquiry (no specific product)</option>
        ${products.map((p) => html`<option value="${p.slug}" ${p.slug === opts.product ? html`selected` : ''}>${p.name} · ${p.industryName}</option>`)}</select>`)}
      ${field('industry', html`<select class="select" id="${fid}-industry" name="industry">
        <option value="">Not specified</option>
        ${industries.map((i) => html`<option value="${i.slug}" ${i.slug === industry ? html`selected` : ''}>${i.name}</option>`)}</select>`)}
    </div>
    <div style="margin-top:1rem">${field('message', html`<textarea class="textarea" id="${fid}-message" name="message" maxlength="${rules.maxLength.message}"
      aria-describedby="${fid}-message-err"></textarea>`, `Up to ${rules.maxLength.message} characters.`)}</div>
    <p class="t-xs muted" style="margin-top:.75rem">Nothing is sent from this page. On the next screen you choose to send the message yourself by email or WhatsApp.</p>
    <div style="margin-top:1rem;display:flex;gap:.5rem;flex-wrap:wrap">
      <button class="btn btn-primary" type="submit">Review message ${icon('arrow-right', 'icon-sm')}</button>
    </div>
  </form>
  <section data-review hidden aria-live="polite"></section>`);

  const form = $('form', el);
  const productSel = form.elements.product;
  productSel.addEventListener('change', () => {
    const p = products.find((x) => x.slug === productSel.value);
    if (p) form.elements.industry.value = p.industry;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    Object.keys(values).forEach((k) => { values[k] = String(values[k]).trim(); });
    const errors = validateInterest(values, rules);
    // map field ids used by showErrors (summary links use `${fid}-${key}`)
    if (!showErrors(form, errors, fid)) return;
    const p = products.find((x) => x.slug === values.product);
    const ind = industries.find((x) => x.slug === values.industry);
    const msg = buildMessage(values, { rules, productName: p?.name, industryName: ind?.name, source, studioName: config.studioName });
    renderReview(el, msg, rules, form);
  });
  return { form };
}

function renderReview(el, msg, rules, form) {
  const review = $('[data-review]', el);
  const text = `${msg.subject}\n\n${msg.body}`;
  const mail = mailtoLink(config.contactEmail, msg.subject, msg.body, rules.mailtoMaxLength);
  const wa = whatsappLink(config.whatsappNumber, text);
  form.hidden = true;
  review.hidden = false;
  setHTML(review, html`
    <h2 class="h3" tabindex="-1" data-review-title>Your message is ready</h2>
    <p class="muted" style="margin:.4rem 0 1rem">Send it by email or WhatsApp and we'll get back to you. Nothing leaves this page until you do.</p>
    <div class="panel" style="padding:1rem;white-space:pre-wrap;font-size:var(--fs-sm)" data-message-preview>${text}</div>
    ${mail.trimmed ? html`<p class="t-xs muted" style="margin-top:.5rem">The email link carries a shortened version. Use Copy message for the full text.</p>` : ''}
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">
      <a class="btn btn-primary" href="${mail.url}" data-send-email>${icon('mail', 'icon-sm')} Send by email</a>
      ${wa ? html`<a class="btn" href="${wa}" target="_blank" rel="noopener" data-send-whatsapp>${icon('message-square', 'icon-sm')} Send on WhatsApp</a>` : ''}
      <button class="btn" type="button" data-copy>${icon('copy', 'icon-sm')} Copy message</button>
      <button class="btn btn-quiet" type="button" data-edit>${icon('pencil', 'icon-sm')} Edit details</button>
    </div>
    <div data-copy-fallback hidden style="margin-top:1rem">
      <label class="label" for="copy-fallback-text">Copy the text below</label>
      <textarea class="textarea" id="copy-fallback-text" readonly rows="10">${text}</textarea>
    </div>
    <p class="t-sm" style="margin-top:1.25rem">No email app? Write to <strong>${config.contactEmail}</strong> and paste the message.</p>`);
  $('[data-review-title]', review).focus();
  $('[data-edit]', review).addEventListener('click', () => { review.hidden = true; form.hidden = false; form.querySelector('input')?.focus(); });
  $('[data-copy]', review).addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied';
    } catch {
      const fb = $('[data-copy-fallback]', review);
      fb.hidden = false;
      const ta = $('textarea', fb);
      ta.focus();
      ta.select();
    }
  });
}

/** Open the form in a dialog (product cards, landing pages, app shells). */
export function openInterestModal(opts = {}) {
  const dlg = openDialog({ title: 'Express interest', body: html`<div data-interest-host><p class="muted">Loading form…</p></div>`, label: 'interest' });
  dlg.style.width = 'min(46rem, calc(100vw - 2rem))';
  mountInterestForm(dlg.querySelector('[data-interest-host]'), opts);
  return dlg;
}

/** Wire any [data-interest] trigger in a root: data-interest-product, data-interest-type, data-interest-industry. */
export function wireInterestTriggers(root = document) {
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-interest]');
    if (!t) return;
    e.preventDefault();
    openInterestModal({ product: t.dataset.interestProduct, type: t.dataset.interestType, industry: t.dataset.interestIndustry, source: location.pathname });
  });
}
