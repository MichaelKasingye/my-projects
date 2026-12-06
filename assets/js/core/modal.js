// Native <dialog> helpers: focus is trapped and restored by the browser; Escape closes.
import { html, setHTML, icon } from './utils.js';

/**
 * Open a dialog.
 * @param {{title: string, body: import('./utils.js').SafeHTML, actions?: import('./utils.js').SafeHTML,
 *          drawer?: boolean, onMount?: (dlg: HTMLDialogElement) => void, onClose?: () => void, label?: string}} opts
 */
export function openDialog({ title, body, actions, drawer = false, onMount, onClose, label }) {
  const dlg = document.createElement('dialog');
  dlg.className = drawer ? 'dialog drawer' : 'dialog';
  const titleId = `dlg-${Math.random().toString(36).slice(2, 7)}`;
  dlg.setAttribute('aria-labelledby', titleId);
  if (label) dlg.dataset.label = label;
  setHTML(dlg, html`
    <div class="dialog-head">
      <h2 id="${titleId}" class="h4">${title}</h2>
      <button type="button" class="btn btn-quiet btn-icon" data-close aria-label="Close">${icon('x')}</button>
    </div>
    <div class="dialog-body">${body}</div>
    ${actions ? html`<div class="dialog-foot">${actions}</div>` : ''}`);
  document.body.append(dlg);
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
  });
  dlg.addEventListener('close', () => {
    onClose?.();
    dlg.remove();
  });
  dlg.showModal();
  onMount?.(dlg);
  return dlg;
}

/** Drawer variant for record details. */
export function openDrawer(opts) { return openDialog({ ...opts, drawer: true }); }

/** Confirm dialog that resolves true/false. */
export function confirmDialog(title, message, confirmLabel = 'Confirm') {
  return new Promise((resolve) => {
    let ok = false;
    openDialog({
      title,
      body: html`<p>${message}</p>`,
      actions: html`<button class="btn" data-close type="button">Cancel</button>
        <button class="btn btn-primary" type="button" data-ok>${confirmLabel}</button>`,
      onMount: (dlg) => dlg.querySelector('[data-ok]').addEventListener('click', () => { ok = true; dlg.close(); }),
      onClose: () => resolve(ok),
    });
  });
}
