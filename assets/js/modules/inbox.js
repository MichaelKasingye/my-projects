// inbox: conversations list + thread pane, macros, assignment and status.
import { html, setHTML, $, on, icon, fmt, initials } from '../core/utils.js';

/**
 * o.collection: [{id, subject, from, status, assignee?, unread?, at, messages: [{from, text, at, me?}], tag?}]
 * o.macros: [{label, text: string|(t, ctx) => string}]; o.statuses: ['Open','Pending','Closed']; o.statusReadOnly: bool (e.g. patients cannot close threads); o.assignees: string[]
 * o.side?: (t, ctx) => SafeHTML context panel (e.g. order history)
 */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const statuses = o.statuses || ['Open', 'Pending', 'Closed'];
  let filter = o.defaultFilter || 'all';
  let selected = ctx.params?.[0] || null;
  const threads = () => (store.state[o.collection] || []).filter((t) => !o.filterFn || o.filterFn(t, ctx));
  const me = ctx.product.demo.demoUser.name;
  /** Unsent reply text per thread, kept across redraws (a macro or status change must not wipe what is typed). */
  const drafts = {};

  setHTML(el, html`<div class="grid gap-4" data-inbox style="grid-template-columns:minmax(0,1fr);align-items:start">
    <section class="panel" style="overflow:hidden">
      <div class="panel-head"><div class="seg" role="group" aria-label="Filter conversations">
        ${['all', ...statuses].map((s) => html`<button type="button" data-filter="${s}" aria-pressed="${s === filter}">${s === 'all' ? 'All' : s}</button>`)}</div>
        ${o.compose ? html`<button type="button" class="btn btn-sm" data-new>${icon('plus', 'icon-sm')} New</button>` : ''}</div>
      <ul data-list style="list-style:none;margin:0;padding:0;max-height:34rem;overflow:auto"></ul>
    </section>
    <section class="panel" data-thread aria-live="polite"></section>
  </div>`);
  const layout = $('[data-inbox]', el);
  const mq = window.matchMedia('(min-width: 1000px)');
  const applyLayout = () => { layout.style.gridTemplateColumns = mq.matches ? `20rem minmax(0,1fr)${o.side ? ' 17rem' : ''}` : 'minmax(0,1fr)'; };
  applyLayout();
  mq.addEventListener('change', applyLayout);

  function draw() {
    const list = threads().filter((t) => filter === 'all' || t.status === filter);
    el.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    setHTML($('[data-list]', el), list.length ? html`${list.map((t) => html`<li style="border-top:1px solid var(--brand-border)">
      <button type="button" data-open="${t.id}" aria-current="${t.id === selected ? 'true' : 'false'}" style="all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;padding:.7rem var(--cell-x);background:${t.id === selected ? 'var(--brand-tint)' : 'transparent'}">
        <span class="flex justify-between gap-2 t-sm"><strong style="${t.unread ? '' : 'font-weight:400'}">${t.from}</strong><span class="t-xs muted">${fmt.ago(t.at)}</span></span>
        <span class="t-sm" style="display:block;margin-top:.15rem">${t.subject}</span>
        <span class="flex gap-2" style="margin-top:.35rem"><span class="chip" data-tone="${t.status === 'Closed' ? 'ok' : t.status === 'Open' ? 'warn' : 'info'}">${t.status}</span>
        ${t.tag ? html`<span class="tag">${t.tag}</span>` : ''}${t.assignee ? html`<span class="t-xs muted">→ ${t.assignee}</span>` : ''}</span>
      </button></li>`)}` : html`<li class="panel-body t-sm muted">No conversations in this view.</li>`);
    drawThread();
  }

  function drawThread() {
    const pane = $('[data-thread]', el);
    const t = threads().find((x) => x.id === selected);
    const sideEl = el.querySelector('[data-side]');
    const hadFocus = document.activeElement?.id === 'ib-reply';
    if (!t) { setHTML(pane, html`<div class="panel-body empty"><strong>Select a conversation</strong>Pick one from the list to read and reply.</div>`); sideEl?.remove(); return; }
    setHTML(pane, html`<div class="panel-head"><div><strong>${t.subject}</strong><div class="t-xs muted">${t.from}</div></div>
      <div class="flex gap-2 items-center">
        ${o.assignees ? html`<label class="sr-only" for="ib-assign">Assign to</label><select class="select" id="ib-assign" data-assign style="width:auto;min-height:2rem">
          <option value="">Unassigned</option>${o.assignees.map((a) => html`<option ${a === t.assignee ? html`selected` : ''}>${a}</option>`)}</select>` : ''}
        ${o.statusReadOnly ? html`<span class="tag">${t.status}</span>` : html`<label class="sr-only" for="ib-status">Status</label><select class="select" id="ib-status" data-status style="width:auto;min-height:2rem">${statuses.map((s) => html`<option ${s === t.status ? html`selected` : ''}>${s}</option>`)}</select>`}
      </div></div>
      <div class="chat panel-body" style="max-height:24rem;overflow:auto">${t.messages.map((m) => html`<div class="bubble ${m.me ? 'me' : ''}">${m.text}
        <div class="t-xs" style="opacity:.7;margin-top:.25rem">${m.from} · ${fmt.dateTime(m.at)}</div></div>`)}</div>
      <form data-reply style="padding:var(--cell-x);border-top:1px solid var(--brand-border);display:grid;gap:.5rem">
        ${o.macros ? html`<div class="chips-row" aria-label="Macros">${o.macros.map((m, i) => html`<button type="button" class="btn btn-sm" data-macro="${i}">${icon('zap', 'icon-sm')} ${m.label}</button>`)}</div>` : ''}
        <label class="label" for="ib-reply">Reply</label>
        <textarea class="textarea" id="ib-reply" name="text" maxlength="1000" style="min-height:5rem"></textarea>
        <span class="field-error" data-err></span>
        <div class="flex gap-2 justify-end"><button class="btn btn-primary btn-sm" type="submit">Send reply</button>
        ${o.closeOnSend !== false ? html`<button class="btn btn-sm" type="submit" data-send-close>Send and close</button>` : ''}</div>
      </form>`);
    const box = $('#ib-reply', el);
    if (box && drafts[t.id]) box.value = drafts[t.id];
    if (box && hadFocus) box.focus({ preventScroll: true });
    if (o.side) {
      let side = sideEl;
      if (!side) { side = document.createElement('aside'); side.className = 'panel'; side.dataset.side = ''; layout.append(side); }
      setHTML(side, o.side(t, ctx));
    }
  }

  function open(id) {
    selected = id;
    const t = threads().find((x) => x.id === id);
    if (t?.unread) { t.unread = false; store.dispatch('inbox:read', { id }); } else draw();
    requestAnimationFrame(() => $('#ib-reply', el)?.focus({ preventScroll: true }));
  }

  const offs = [
    on(el, 'click', '[data-filter]', (e, b) => { filter = b.dataset.filter; draw(); }),
    on(el, 'click', '[data-open]', (e, b) => open(b.dataset.open)),
    on(el, 'click', '[data-macro]', (e, b) => {
      const t = threads().find((x) => x.id === selected);
      const m = o.macros[Number(b.dataset.macro)];
      $('#ib-reply', el).value = typeof m.text === 'function' ? m.text(t, ctx) : m.text;
      drafts[selected] = $('#ib-reply', el).value;
      $('#ib-reply', el).focus();
      store.dispatch('inbox:macro', { macro: m.label });
    }),
    on(el, 'change', '[data-status]', (e, s) => {
      store.dispatch('record:update', { collection: o.collection, id: selected, patch: { status: s.value }, label: 'conversation', event: `inbox:status:${s.value}`, log: `Conversation "${threads().find((x) => x.id === selected).subject}" set to ${s.value}` });
    }),
    on(el, 'change', '[data-assign]', (e, s) => {
      store.dispatch('record:update', { collection: o.collection, id: selected, patch: { assignee: s.value }, label: 'conversation', event: 'inbox:assign', log: `Assigned to ${s.value || 'nobody'}` });
    }),
    on(el, 'submit', '[data-reply]', (e, f) => {
      e.preventDefault();
      const text = f.elements.text.value.trim();
      if (!text) { $('[data-err]', f).textContent = 'Write a reply first.'; f.elements.text.focus(); return; }
      const t = threads().find((x) => x.id === selected);
      delete drafts[t.id];
      t.messages.push({ from: me, text, at: new Date().toISOString(), me: true });
      t.at = new Date().toISOString();
      const close = e.submitter?.hasAttribute('data-send-close');
      if (close) t.status = statuses[statuses.length - 1];
      else if (o.afterReplyStatus) t.status = o.afterReplyStatus;
      t.firstResponseAt ||= t.at;
      store.dispatch(o.replyEvent || 'inbox:reply', { id: t.id, closed: close, log: `Replied to ${t.from}${close ? ' and closed the conversation' : ''}` });
      if (close) store.dispatch('inbox:closed', { id: t.id });
      if (o.autoReply) {
        const ar = o.autoReply(t, text, ctx);
        if (ar) setTimeout(() => { t.messages.push({ from: t.from, text: ar, at: new Date().toISOString() }); store.dispatch('inbox:incoming', { id: t.id }); }, 900);
      }
      ctx.toast(close ? 'Reply sent and conversation closed' : 'Reply sent');
    }),
    on(el, 'input', '#ib-reply', (e) => { if (selected) drafts[selected] = e.target.value; }),
    on(el, 'click', '[data-new]', () => o.compose(ctx)),
    store.subscribe(draw),
    () => mq.removeEventListener('change', applyLayout),
  ];
  if (!selected && threads()[0] && mq.matches) selected = threads()[0].id;
  draw();
  return () => offs.forEach((f) => f());
}
