// assistant: simulated AI chat with deterministic scripted replies, clearly labelled.
import { html, setHTML, $, on, icon, fmt } from '../core/utils.js';

/**
 * o.collection: state array for messages {id, from: 'me'|'bot', text, at, chips?}
 * o.intro: string[] first bot messages; o.script: [{match: RegExp|fn, reply: string|fn}]; o.suggestions: string[]
 * A reply fn may return {text, chips?, run?: (ctx) => void}.
 */
export function respond(script, text, ctx, fallback) {
  for (const rule of script) {
    const hit = rule.match instanceof RegExp ? rule.match.test(text) : rule.match(text, ctx);
    if (hit) {
      const r = typeof rule.reply === 'function' ? rule.reply(text, ctx) : rule.reply;
      return typeof r === 'string' ? { text: r, chips: rule.chips } : r;
    }
  }
  return { text: fallback || 'I can only follow the scripted demo here. Try one of the suggestions below.' };
}

export function mount(el, o) {
  const { ctx } = o;
  const store = ctx.store;
  const key = o.collection || 'chat';
  if (!Array.isArray(store.state[key]) || !store.state[key].length) {
    store.state[key] = (o.intro || []).map((t, i) => ({ id: `m${i}`, from: 'bot', text: t, at: new Date().toISOString(), chips: i === o.intro.length - 1 ? o.suggestions : undefined }));
  }
  let busy = false;

  setHTML(el, html`
    <div class="panel" style="display:flex;flex-direction:column;max-width:${o.maxWidth || '46rem'};${o.fill ? 'min-height:60vh' : ''}">
      <div class="panel-head"><strong class="t-sm">${o.title || 'Assistant'}</strong><span class="sim-label">${icon('info', 'icon-sm')} Simulated AI output</span></div>
      ${o.disclaimer ? html`<p class="disclaimer" style="margin:.75rem var(--cell-x) 0">${o.disclaimer}</p>` : ''}
      <div class="chat panel-body" data-log aria-live="polite" style="flex:1;overflow:auto;max-height:28rem"></div>
      <form class="flex gap-2" data-form style="padding:var(--cell-x);border-top:1px solid var(--brand-border)">
        <label class="sr-only" for="asst-input">Message</label>
        <input class="input" id="asst-input" data-input autocomplete="off" placeholder="${o.placeholder || 'Type a message'}" maxlength="400">
        <button class="btn btn-primary" type="submit">${icon('send', 'icon-sm')}<span class="sr-only">Send</span></button>
      </form>
    </div>`);

  function draw() {
    const msgs = store.state[key];
    const last = msgs[msgs.length - 1];
    setHTML($('[data-log]', el), html`${msgs.map((m) => html`<div class="bubble ${m.from === 'me' ? 'me' : ''}" data-msg="${m.from}">
      ${m.text.split('\n').map((line, i) => html`${i ? html`<br>` : ''}${line}`)}
      <div class="t-xs" style="opacity:${m.from === 'me' ? 1 : 0.7};margin-top:.25rem">${m.from === 'me' ? 'You' : (o.botName || 'Assistant')} · ${fmt.time(m.at)}</div></div>`)}
      ${busy ? html`<div class="bubble t-xs muted" data-typing>Composing a scripted reply…</div>` : ''}
      ${last && last.from === 'bot' && last.chips?.length && !busy ? html`<div class="chips-row" aria-label="Suggested replies">${last.chips.map((c) => html`<button type="button" class="btn btn-sm" data-chip="${c}">${c}</button>`)}</div>` : ''}`);
    const log = $('[data-log]', el);
    log.scrollTop = log.scrollHeight;
  }

  function send(text) {
    if (!text.trim() || busy) return;
    store.state[key].push({ id: `m${Date.now()}`, from: 'me', text: text.trim(), at: new Date().toISOString() });
    busy = true;
    draw();
    setTimeout(() => {
      const r = respond(o.script || [], text, ctx, o.fallback);
      busy = false;
      store.state[key].push({ id: `m${Date.now()}b`, from: 'bot', text: r.text, at: new Date().toISOString(), chips: r.chips || o.suggestions });
      if (r.run) r.run(ctx);
      store.dispatch(o.messageAction || 'assistant:message', { text });
    }, o.delay ?? 450);
  }

  const offs = [
    on(el, 'submit', '[data-form]', (e) => { e.preventDefault(); const i = $('[data-input]', el); send(i.value); i.value = ''; i.focus(); }),
    on(el, 'click', '[data-chip]', (e, b) => send(b.dataset.chip)),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
