// Covers & Co shared dialogs: add a service note to a guest, and finish a table with the bill (logged on the guest's
// visit history).
import { html, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { guestOf, surname } from '../store.js';

export function noteDialog(ctx, gid, resId) {
  const g = guestOf(ctx.store.state, gid);
  const fid = 'cc-note';
  const fields = [{ key: 'text', label: 'Note', type: 'textarea', required: true, maxLength: 300, hint: 'Shared with the floor team. Preferences, allergies, what they ordered.' }];
  ctx.openDialog({
    title: `Note for ${g.name}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${renderFields(fid, fields, {})}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save note</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); form.querySelector('textarea').focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (!errs.text && v.text.trim().length < 3) errs.text = 'Write a little more so the team knows what it means.';
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('guest:note', { id: gid, text: v.text.trim(), by: ctx.product.demo.demoUser.name, res: resId });
        dlg.close(); ctx.toast(`Note saved to ${g.name}`);
      });
    },
  });
}

export function finishDialog(ctx, res) {
  const g = guestOf(ctx.store.state, res.guest);
  const fid = 'cc-finish';
  const fields = [{ key: 'spend', label: 'Bill total, $', type: 'number', required: true, min: 1, max: 5000, step: '0.01', hint: 'From the till, before tip. Logged on the guest\'s visit.' }];
  ctx.openDialog({
    title: `Finish ${res.table}: ${surname(g)}, ${res.covers}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${renderFields(fid, fields, {})}</form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Finish and free table</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); $(`#${fid}-spend`, form).focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        const errs = { ...validate(fields, v) };
        if (!showErrors(form, errs, fid)) return;
        ctx.store.dispatch('res:finish', { id: res.id, spend: v.spend });
        dlg.close(); ctx.toast(`${res.table} is free. ${surname(g)} bill logged.`);
      });
    },
  });
}
