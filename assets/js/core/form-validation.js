// Field rendering + validation with inline errors and an accessible summary.
import { html, setHTML } from './utils.js';

/**
 * @typedef {{key: string, label: string, type?: 'text'|'email'|'number'|'date'|'time'|'select'|'textarea'|'tel',
 *   options?: (string|{value:string,label:string})[], required?: boolean, min?: number, max?: number,
 *   maxLength?: number, pattern?: string, hint?: string, placeholder?: string, step?: string}} FieldDef
 */

/** Render fields as SafeHTML. ids are prefixed with formId. */
export function renderFields(formId, fields, values = {}) {
  return html`${fields.map((f) => {
    const id = `${formId}-${f.key}`;
    const v = values[f.key] ?? '';
    const req = f.required ? html`<span aria-hidden="true"> *</span>` : '';
    const describedBy = `${id}-err${f.hint ? ` ${id}-hint` : ''}`;
    let control;
    if (f.type === 'select') {
      control = html`<select class="select" id="${id}" name="${f.key}" aria-describedby="${describedBy}" ${f.required ? html`required` : ''}>
        <option value="">Choose…</option>
        ${(f.options || []).map((o) => {
          const val = typeof o === 'string' ? o : o.value;
          const lab = typeof o === 'string' ? o : o.label;
          return html`<option value="${val}" ${String(val) === String(v) ? html`selected` : ''}>${lab}</option>`;
        })}
      </select>`;
    } else if (f.type === 'textarea') {
      control = html`<textarea class="textarea" id="${id}" name="${f.key}" aria-describedby="${describedBy}"
        ${f.maxLength ? html`maxlength="${f.maxLength}"` : ''} placeholder="${f.placeholder || ''}">${v}</textarea>`;
    } else {
      control = html`<input class="input" id="${id}" name="${f.key}" type="${f.type || 'text'}" value="${v}"
        aria-describedby="${describedBy}" placeholder="${f.placeholder || ''}"
        ${f.min !== undefined ? html`min="${f.min}"` : ''} ${f.max !== undefined ? html`max="${f.max}"` : ''}
        ${f.step ? html`step="${f.step}"` : ''} ${f.maxLength ? html`maxlength="${f.maxLength}"` : ''}>`;
    }
    return html`<div class="field" data-field="${f.key}">
      <label class="label" for="${id}">${f.label}${req}</label>
      ${control}
      ${f.hint ? html`<span class="field-hint" id="${id}-hint">${f.hint}</span>` : ''}
      <span class="field-error" id="${id}-err" aria-live="polite"></span>
    </div>`;
  })}`;
}

/** Validate a values object against field definitions. Returns {key: message}. */
export function validate(fields, values) {
  const errors = {};
  for (const f of fields) {
    const v = values[f.key];
    const empty = v === undefined || v === null || String(v).trim() === '';
    if (f.required && empty) { errors[f.key] = `${f.label} is required.`; continue; }
    if (empty) continue;
    if (f.type === 'number') {
      const n = Number(v);
      if (Number.isNaN(n)) errors[f.key] = `${f.label} must be a number.`;
      else if (f.min !== undefined && n < f.min) errors[f.key] = `${f.label} must be at least ${f.min}.`;
      else if (f.max !== undefined && n > f.max) errors[f.key] = `${f.label} must be at most ${f.max}.`;
    }
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v))) errors[f.key] = 'Enter a valid email address.';
    if (f.maxLength && String(v).length > f.maxLength) errors[f.key] = `${f.label} must be ${f.maxLength} characters or fewer.`;
    if (f.pattern && !new RegExp(`^(?:${f.pattern.replace(/^\^|\$$/g, '')})$`).test(String(v))) errors[f.key] = f.patternMessage || `${f.label} is not in the expected format.`;
  }
  return errors;
}

/** Read values from a form element. Numbers are converted for number fields. */
export function readForm(form, fields) {
  const data = new FormData(form);
  const out = {};
  for (const f of fields) {
    const v = data.get(f.key);
    out[f.key] = f.type === 'number' && v !== '' && v !== null ? Number(v) : (v ?? '');
  }
  return out;
}

/** Show errors inline and in a summary element (if present). Focuses the summary or first invalid field. */
export function showErrors(form, errors, formId) {
  form.querySelectorAll('.field').forEach((el) => {
    const key = el.dataset.field;
    const msg = errors[key] || '';
    const control = el.querySelector('input, select, textarea');
    const err = el.querySelector('.field-error');
    if (control) control.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg;
  });
  const summary = form.querySelector('[data-error-summary]');
  const keys = Object.keys(errors);
  if (summary) {
    summary.hidden = keys.length === 0;
    if (keys.length) {
      setHTML(summary, html`<p><strong>Please fix ${keys.length} ${keys.length === 1 ? 'problem' : 'problems'}:</strong></p>
        <ul>${keys.map((k) => html`<li><a href="#${formId}-${k}">${errors[k]}</a></li>`)}</ul>`);
      summary.focus();
    }
  } else if (keys.length) {
    form.querySelector(`[name="${keys[0]}"]`)?.focus();
  }
  return keys.length === 0;
}
