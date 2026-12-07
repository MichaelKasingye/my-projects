// Consult (custom): simulated video room with call controls, chat and (for clinicians) the summary they will sign.
import { html, setHTML, icon, fmt, on, $, initials } from '../../../assets/js/core/utils.js';
import { healthNote } from '../../../assets/js/core/notices.js';
import { SUMMARIES, PATIENT } from '../seed.js';
import { reasonOf, clinician } from '../store.js';

const clock = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

export function render(el, ctx) {
  const { store } = ctx;
  const clinicianView = ctx.persona === 'Clinician';
  const ui = { mic: true, cam: true, notes: '' };

  function draw() {
    const c = store.state.current;
    if (!c || c.status === 'Waiting') {
      setHTML(el, html`<div class="empty"><strong>${c ? 'Your clinician is not ready yet' : 'No consult in progress'}</strong>
        ${c ? `You are number ${c.ahead + 1} in the queue.` : 'Book a visit and join the queue first.'}
        <p style="margin-top:1rem"><a class="btn btn-primary" href="#/${c ? 'waiting' : 'book'}">${c ? 'Back to the waiting room' : 'Book a visit'}</a></p></div>`);
      return;
    }
    const doc = clinician(c.clinicianId);
    if (c.status === 'Ready') {
      setHTML(el, html`<section class="ov-ready" aria-labelledby="ov-r-h">${icon('video', 'icon-lg')}
        <div><h2 class="h2" id="ov-r-h">${doc.name} is ready</h2><p class="muted">${doc.role} · visit ${c.id}</p></div>
        <button class="btn btn-primary btn-lg" type="button" data-join>Join consult</button></section>`);
      return;
    }
    if (!ui.notes) ui.notes = SUMMARIES[c.reason].assessment;
    setHTML(el, html`<div class="ov-room">
      <section class="ov-stage" aria-label="Video call (simulated)">
        <div class="ov-tile ov-tile-main"><span class="ov-face" aria-hidden="true">${initials(doc.name.replace('Dr. ', ''))}</span>
          <span class="ov-name">${doc.name} · ${doc.role}</span><span class="ov-sim">Simulated video</span></div>
        <div class="ov-tile ov-tile-self" data-cam="${ui.cam}"><span class="ov-face" aria-hidden="true">${ui.cam ? initials(PATIENT) : ''}</span>
          <span class="ov-name">You${ui.mic ? '' : ' · muted'}</span></div>
        <div class="ov-bar">
          <span class="num ov-timer" data-timer>${clock(Date.now() - new Date(c.startedAt).getTime())}</span>
          <button type="button" class="btn btn-sm" data-toggle="mic" aria-pressed="${!ui.mic}">${icon(ui.mic ? 'mic' : 'mic-off', 'icon-sm')} ${ui.mic ? 'Mute' : 'Unmute'}</button>
          <button type="button" class="btn btn-sm" data-toggle="cam" aria-pressed="${!ui.cam}">${icon(ui.cam ? 'video' : 'video-off', 'icon-sm')} ${ui.cam ? 'Stop video' : 'Start video'}</button>
          <button type="button" class="btn btn-sm btn-danger" data-end>End visit</button>
        </div>
      </section>
      <aside class="ov-side">
        <section aria-labelledby="ov-chat-h"><h2 class="h4" id="ov-chat-h">Chat</h2>
          <ol class="ov-chat" data-chat aria-live="polite">${c.chat.map((m) => html`<li class="ov-msg" data-from="${m.from}">
            <span class="t-xs muted">${m.from === 'clinician' ? doc.name : 'You'} · ${fmt.time(m.at)}</span><p>${m.text}</p></li>`)}</ol>
          <form class="ov-compose" data-send novalidate><label class="sr-only" for="ov-msg">Message</label>
            <input class="input" id="ov-msg" maxlength="240" placeholder="Type a message" autocomplete="off" data-msg>
            <button class="btn btn-primary" type="submit">Send</button></form>
        </section>
        ${clinicianView ? html`<section aria-labelledby="ov-notes-h" style="margin-top:1.25rem"><h2 class="h4" id="ov-notes-h">Assessment for the summary</h2>
          <label class="sr-only" for="ov-notes">Assessment</label><textarea class="textarea" id="ov-notes" rows="4" maxlength="400" data-notes>${ui.notes}</textarea>
          <p class="t-xs muted">Advice and follow-up are added from the visit reason.</p></section>` : ''}
        ${healthNote()}
      </aside></div>`);
  }

  const tick = setInterval(() => {
    const t = $('[data-timer]', el); const c = store.state.current;
    if (t && c?.startedAt) t.textContent = clock(Date.now() - new Date(c.startedAt).getTime());
  }, 1000);

  const offs = [
    on(el, 'click', '[data-join]', () => store.dispatch('consult:join')),
    on(el, 'click', '[data-toggle]', (e, b) => { ui[b.dataset.toggle] = !ui[b.dataset.toggle]; draw(); $(`[data-toggle="${b.dataset.toggle}"]`, el)?.focus(); }),
    on(el, 'input', '[data-notes]', (e, t) => { ui.notes = t.value; }),
    on(el, 'submit', '[data-send]', (e) => {
      e.preventDefault();
      const text = $('[data-msg]', el).value.trim();
      if (!text) return;
      store.dispatch('consult:chat', { text });
      $('[data-msg]', el)?.focus();
      const list = $('[data-chat]', el); if (list) list.scrollTop = list.scrollHeight;
    }),
    on(el, 'click', '[data-end]', () => {
      const c = store.state.current;
      ctx.openDialog({
        title: 'End this visit?',
        body: html`<p>${clinicianView ? 'The summary is signed and sent to the patient.' : 'The call ends and your written summary appears in My visits.'}</p>`,
        actions: html`<button class="btn" type="button" data-close>Keep talking</button><button class="btn btn-primary" type="button" data-ok>End visit</button>`,
        onMount: (dlg) => dlg.querySelector('[data-ok]').addEventListener('click', () => {
          store.dispatch('consult:end', { notes: clinicianView ? ui.notes.trim() : '' });
          dlg.close();
          ctx.toast(`Visit ended · summary for ${reasonOf(c.reason).label.toLowerCase()} is ready`);
          ctx.navigate('visits', c.id);
        }),
      });
    }),
    store.subscribe(draw),
    () => clearInterval(tick),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
