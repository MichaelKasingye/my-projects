// Review & sign (custom): accept, edit or reject each section, confirm codes, then sign.
import { simLabel } from '../../../assets/js/core/notices.js';
import { html, setHTML, icon, fmt, on, $ } from '../../../assets/js/core/utils.js';
import { sectionText, readyToSign } from '../store.js';

export function render(el, ctx) {
  const { store } = ctx;
  let editing = '';

  function draw() {
    const s = store.state;
    const e = s.encounters.find((x) => x.id === s.activeId);
    const note = s.notes[e.id];
    if (!note) {
      setHTML(el, html`<div class="empty"><strong>No draft to review for ${e.patient}</strong>Generate the draft in Scribe first.
        <p style="margin-top:1rem"><a class="btn btn-primary" href="#/scribe">Open Scribe</a></p></div>`);
      return;
    }
    const pending = note.sections.filter((x) => x.state === 'pending').length;
    const signed = Boolean(note.signedAt);
    setHTML(el, html`
      ${signed ? html`<div class="cn-signed" role="status" data-signed>${icon('circle-check')}<div><strong>Signed by ${note.signedBy}, ${fmt.time(note.signedAt)}</strong>
        <p class="t-sm">${e.patient}'s note is final and the encounter is marked Signed. Review took ${e.docMinutes} min.</p></div>
        <a class="btn btn-sm" href="#/encounters/${e.id}">Encounter</a><a class="btn btn-sm" href="#/insights">Insights</a></div>` : ''}
      <div class="cn-review">
        <div class="cn-secs">
          <p class="cn-who-line"><strong>${e.patient}</strong>, ${e.age} · ${e.reason} · ${fmt.time(e.start)} · ${e.id}</p>
          ${note.sections.map((sec) => html`<section class="cn-card" data-card="${sec.key}" data-state="${sec.state}" aria-labelledby="cn-${sec.key}-h">
            <header><h2 class="cn-sec-h" id="cn-${sec.key}-h"><span>${sec.key}</span>${sec.title}</h2>
              <span class="chip" data-tone="${{ pending: 'warn', accepted: 'ok', edited: 'info', rejected: 'danger' }[sec.state]}">${sec.state === 'pending' ? 'Needs review' : sec.state}</span></header>
            ${editing === sec.key ? html`<label class="sr-only" for="cn-edit-${sec.key}">Edit ${sec.title}</label>
              <textarea class="textarea" id="cn-edit-${sec.key}" rows="4" data-edit-text>${sectionText(sec)}</textarea>
              <div class="flex gap-2" style="margin-top:.5rem"><button type="button" class="btn btn-sm btn-primary" data-save="${sec.key}">Save edit</button><button type="button" class="btn btn-sm" data-cancel>Cancel</button></div>`
            : html`<p class="${sec.state === 'rejected' ? 'cn-struck' : ''}">${sectionText(sec)}</p>
              ${signed ? '' : html`<div class="flex flex-wrap gap-2" style="margin-top:.6rem">
                <button type="button" class="btn btn-sm ${sec.state === 'accepted' ? 'btn-primary' : ''}" data-set="${sec.key}:accepted" aria-pressed="${sec.state === 'accepted'}">${icon('check', 'icon-sm')} Accept</button>
                <button type="button" class="btn btn-sm" data-edit="${sec.key}">${icon('pen-line', 'icon-sm')} Edit</button>
                <button type="button" class="btn btn-sm btn-quiet" data-set="${sec.key}:rejected" aria-pressed="${sec.state === 'rejected'}">Reject</button>
                ${sec.state !== 'pending' ? html`<button type="button" class="btn btn-sm btn-quiet" data-set="${sec.key}:pending">Undo</button>` : ''}</div>`}`}
          </section>`)}
        </div>
        <aside class="cn-sign" aria-labelledby="cn-sign-h">
          <h2 class="h4" id="cn-sign-h">Sign-off</h2>
          <p class="t-sm" data-pending>${pending ? `${pending} of ${note.sections.length} sections still need review.` : 'All sections reviewed.'}</p>
          <fieldset class="cn-codes"><legend class="label">Problem codes (confirm to add)</legend>
            ${note.codes.map((c) => html`<label class="check"><input type="checkbox" data-code="${c.code}" ${c.confirmed ? html`checked` : ''} ${signed ? html`disabled` : ''}> <span class="num">${c.code}</span> ${c.label}</label>`)}</fieldset>
          <p class="t-xs muted">Allergy recorded: ${note.allergies.map((a) => `${a.name} (${a.reaction})`).join(', ')}.</p>
          ${signed ? '' : html`<button type="button" class="btn btn-primary btn-lg" data-sign ${readyToSign(note) ? '' : html`disabled`} style="width:100%;margin-top:1rem">${icon('pen-line', 'icon-sm')} Sign note</button>
            <button type="button" class="btn btn-sm btn-quiet" data-accept-all style="margin-top:.5rem">Accept all remaining sections</button>
            ${simLabel()}`}
        </aside>
      </div>`);
  }

  const id = () => store.state.activeId;
  const offs = [
    on(el, 'click', '[data-set]', (e, b) => { const [key, state] = b.dataset.set.split(':'); store.dispatch('section:set', { id: id(), key, state }); $(`[data-card="${key}"] button`, el)?.focus(); }),
    on(el, 'click', '[data-edit]', (e, b) => { editing = b.dataset.edit; draw(); $('[data-edit-text]', el)?.focus(); }),
    on(el, 'click', '[data-cancel]', () => { const k = editing; editing = ''; draw(); $(`[data-edit="${k}"]`, el)?.focus(); }),
    on(el, 'click', '[data-save]', (e, b) => {
      const text = $('[data-edit-text]', el).value.trim();
      editing = '';
      store.dispatch('section:set', { id: id(), key: b.dataset.save, state: text ? 'edited' : 'rejected', text });
    }),
    on(el, 'change', '[data-code]', (e, c) => store.dispatch('code:toggle', { id: id(), code: c.dataset.code })),
    on(el, 'click', '[data-accept-all]', () => {
      store.state.notes[id()].sections.filter((x) => x.state === 'pending').forEach((x) => store.dispatch('section:set', { id: id(), key: x.key, state: 'accepted' }));
    }),
    on(el, 'click', '[data-sign]', () => {
      const e = store.state.encounters.find((x) => x.id === id());
      ctx.openDialog({
        title: 'Sign this note?',
        body: html`<p>The note for ${e.patient} becomes final and is filed to the record (simulated). Rejected sections are left out.</p>`,
        actions: html`<button class="btn" type="button" data-close>Keep reviewing</button><button class="btn btn-primary" type="button" data-ok>Sign as ${store.state.encounters[0].clinician}</button>`,
        onMount: (dlg) => dlg.querySelector('[data-ok]').addEventListener('click', () => {
          store.dispatch('note:sign', { id: e.id });
          dlg.close();
          ctx.toast(`Note signed · ${e.patient}`);
          $('[data-signed]', el)?.focus?.();
        }),
      });
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
