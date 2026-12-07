// feed: activity feed with reactions and comments, plus an optional composer.
import { html, setHTML, $, on, icon, fmt, initials } from '../core/utils.js';

/** o.collection items: {id, author, at, title?, text, reactions: number, reacted?: bool, comments: [{author, text, at}], tag?} */
export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const me = ctx.product.demo.demoUser.name;
  const list = () => (store.state[o.collection] || []).filter((p) => !o.filterFn || o.filterFn(p, ctx));

  function draw() {
    const items = list();
    setHTML(el, html`
      ${o.compose ? html`<form class="panel" data-compose style="padding:var(--cell-x);margin-bottom:var(--gap);display:grid;gap:.5rem;max-width:44rem">
        <label class="label" for="feed-new">${o.compose.label || 'Post an update'}</label>
        <textarea class="textarea" id="feed-new" name="text" maxlength="500" placeholder="${o.compose.placeholder || ''}" style="min-height:4.5rem"></textarea>
        <span class="field-error" data-err></span>
        <div class="flex justify-end"><button class="btn btn-primary btn-sm" type="submit">${o.compose.submit || 'Post'}</button></div></form>` : ''}
      <ol style="list-style:none;margin:0;padding:0;display:grid;gap:var(--gap);max-width:44rem">
        ${items.length ? items.map((p) => html`<li class="panel" data-post="${p.id}">
          <div style="display:flex;gap:.75rem;padding:var(--cell-x)">
            <span class="avatar" aria-hidden="true">${initials(p.author)}</span>
            <div style="flex:1;min-width:0">
              <p class="t-sm"><strong>${p.author}</strong> <span class="muted">· ${fmt.ago(p.at)}</span> ${p.tag ? html`<span class="tag">${p.tag}</span>` : ''}</p>
              ${p.title ? html`<h2 class="h4" style="margin-top:.35rem">${p.title}</h2>` : ''}
              <p style="margin-top:.3rem">${p.text}</p>
              ${o.extra ? o.extra(p, ctx) : ''}
              <div class="flex gap-2" style="margin-top:.6rem">
                <button type="button" class="btn btn-sm ${p.reacted ? 'btn-primary' : ''}" data-react="${p.id}" aria-pressed="${Boolean(p.reacted)}">${icon(o.reactionIcon || 'thumbs-up', 'icon-sm')} ${o.reactionLabel || 'Like'} · ${p.reactions || 0}</button>
                <button type="button" class="btn btn-sm btn-quiet" data-toggle-c="${p.id}" aria-expanded="false">${icon('message-square', 'icon-sm')} ${(p.comments || []).length} ${(p.comments || []).length === 1 ? 'comment' : 'comments'}</button>
              </div>
              <div data-comments="${p.id}" hidden style="margin-top:.6rem;display:grid;gap:.4rem">
                ${(p.comments || []).map((c) => html`<p class="t-sm" style="padding:.4rem .6rem;background:var(--brand-tint);border-radius:var(--brand-radius)"><strong>${c.author}</strong> ${c.text}</p>`)}
                <form class="flex gap-2" data-comment="${p.id}"><label class="sr-only" for="c-${p.id}">Comment</label>
                  <input class="input" id="c-${p.id}" name="text" maxlength="280" placeholder="Write a comment"><button class="btn btn-sm" type="submit">Comment</button></form>
              </div>
            </div>
          </div></li>`) : html`<li class="empty"><strong>Nothing yet</strong>${o.emptyText || 'Updates will appear here.'}</li>`}
      </ol>`);
  }

  const offs = [
    on(el, 'click', '[data-react]', (e, b) => {
      const p = list().find((x) => x.id === b.dataset.react);
      p.reacted = !p.reacted;
      p.reactions = (p.reactions || 0) + (p.reacted ? 1 : -1);
      store.dispatch(o.reactEvent || 'feed:react', { id: p.id, log: p.reacted ? `${o.reactionLabel || 'Liked'}: ${p.title || p.text.slice(0, 40)}` : undefined });
      requestAnimationFrame(() => el.querySelector(`[data-react="${CSS.escape(p.id)}"]`)?.focus());
    }),
    on(el, 'click', '[data-toggle-c]', (e, b) => {
      const box = el.querySelector(`[data-comments="${CSS.escape(b.dataset.toggleC)}"]`);
      box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden));
      if (!box.hidden) box.querySelector('input')?.focus();
    }),
    on(el, 'submit', '[data-comment]', (e, f) => {
      e.preventDefault();
      const text = f.elements.text.value.trim();
      if (!text) return;
      const p = list().find((x) => x.id === f.dataset.comment);
      (p.comments ||= []).push({ author: me, text, at: new Date().toISOString() });
      store.dispatch(o.commentEvent || 'feed:comment', { id: p.id, log: `Commented on ${p.title || p.author}` });
      requestAnimationFrame(() => { const box = el.querySelector(`[data-comments="${CSS.escape(p.id)}"]`); box.hidden = false; box.querySelector('input').focus(); });
    }),
    on(el, 'submit', '[data-compose]', (e, f) => {
      e.preventDefault();
      const text = f.elements.text.value.trim();
      if (text.length < 3) { $('[data-err]', f).textContent = 'Write at least a few words.'; f.elements.text.focus(); return; }
      store.state[o.collection].unshift({ id: `p${Date.now()}`, author: me, at: new Date().toISOString(), text, reactions: 0, comments: [], ...(o.compose.extra ? o.compose.extra(ctx) : {}) });
      store.dispatch(o.compose.event || 'feed:post', { log: o.compose.log ? o.compose.log(text) : `Posted: ${text.slice(0, 50)}` });
      ctx.toast(o.compose.toast || 'Posted');
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
