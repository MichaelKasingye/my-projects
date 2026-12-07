// Get a quote (custom wrapper around the assistant module): five scripted questions, with the price building up beside the chat.
import { mount as assistant } from '../../../assets/js/modules/assistant.js';
import { html, setHTML, fmt, $ } from '../../../assets/js/core/utils.js';
import { QUESTIONS, price } from '../store.js';

const q = (key) => QUESTIONS.find((x) => x.key === key);
const current = (c) => c.store.state.quote.stage;
const ask = (c) => {
  const st = current(c);
  if (st === 'done') return summary(c);
  const question = st === 'start' ? QUESTIONS[0] : q(st);
  return { text: question.ask, chips: question.options || [] };
};
function summary(c) {
  const p = price(c.store.state.quote.answers);
  return { text: `Your price is ${fmt.money(p.total, 'USD', 2)} a month, billed monthly, cancel any time. Everything you told me is in the panel. Save this quote to compare it with your current policy?`,
    chips: ['Save this quote', 'Start over'] };
}
function answer(c, key, value) {
  c.store.dispatch('quote:answer', { key, value });
  return ask(c);
}
const optionFor = (t, c) => {
  const st = current(c) === 'start' ? 'home' : current(c);
  const opts = q(st)?.options || [];
  const said = t.trim().toLowerCase();
  // exact chip text, else the option's first word as a whole word ("an apartment", "yes", "$500")
  return opts.find((o) => o.toLowerCase() === said) || opts.find((o) => {
    const word = o.toLowerCase().split(/[\s,]+(?=[a-z])/)[0].replace(/,$/, '');
    return new RegExp(`(^|[^\\w$,])${word.replace(/[$,.]/g, '\\$&')}(?![\\w,])`).test(said);
  });
};

const script = [
  { match: /start over|restart|new quote/i, reply: (_t, c) => { c.store.dispatch('quote:restart'); return { text: `Starting again. ${QUESTIONS[0].ask}`, chips: QUESTIONS[0].options }; } },
  { match: (t, c) => current(c) === 'done' && /save/i.test(t), reply: (_t, c) => {
    c.store.dispatch('quote:save');
    const saved = c.store.state.quotes[0];
    return { text: `Saved as ${saved.id}. You will find it on My policy next to your current cover. Nothing has been bought.`, chips: ['Start over'] };
  } },
  { match: (t, c) => current(c) === 'zip', reply: (t, c) => {
    const zip = (t.match(/\b\d{5}\b/) || [])[0];
    if (!zip) return { text: 'I need the 5-digit ZIP code, for example 10027.', chips: [] };
    return answer(c, 'zip', zip);
  } },
  { match: (t, c) => current(c) !== 'done' && Boolean(optionFor(t, c)), reply: (t, c) => answer(c, current(c) === 'start' ? 'home' : current(c), optionFor(t, c)) },
  { match: () => true, reply: (_t, c) => {
    const a = ask(c);
    return { ...a, text: current(c) === 'done' ? a.text : `I did not catch that. ${a.text}` };
  } },
];

export function render(el, ctx) {
  setHTML(el, html`<div class="ps-quote"><div data-chat></div>
    <aside class="ps-summary panel" aria-labelledby="ps-sum-h" data-summary></aside></div>`);
  const off = assistant($('[data-chat]', el), {
    ctx, collection: 'quoteChat', title: 'Parasol quotes', botName: 'Parasol', maxWidth: '100%',
    intro: [`Hi ${ctx.store.state.policy.holder.split(' ')[0]}. I can price renters cover in five questions, and you can see the price change as you answer.`, QUESTIONS[0].ask],
    suggestions: QUESTIONS[0].options,
    placeholder: 'Type an answer',
    script,
    messageAction: 'quote:message',
  });

  const side = $('[data-summary]', el);
  function draw() {
    const { answers, stage } = ctx.store.state.quote;
    const p = price(answers);
    const n = Object.keys(answers).length;
    setHTML(side, html`<div class="panel-head"><h2 class="h4" id="ps-sum-h">Your quote so far</h2><span class="t-xs muted">${n} of ${QUESTIONS.length}</span></div>
      <div class="panel-body">
        <div class="meter" role="progressbar" aria-label="Questions answered" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}"><span style="width:${(n / QUESTIONS.length) * 100}%"></span></div>
        <p class="ps-price" data-price><span class="num">${fmt.money(p.total, 'USD', 2)}</span><span class="t-sm muted"> / month</span></p>
        ${p.lines.length ? html`<ul class="ps-lines">${p.lines.map((l) => html`<li><span>${l.label}</span><span class="num">${l.amount >= 0 ? '+' : '−'}${fmt.money(Math.abs(l.amount), 'USD', 2)}</span></li>`)}</ul>`
          : html`<p class="t-sm muted">Answer the first question to see a price.</p>`}
        ${stage === 'done' ? html`<p class="t-xs muted" style="margin-top:.75rem">Prices in this demo come from a fixed table, not real underwriting.</p>` : ''}
      </div>`);
  }
  const unsub = ctx.store.subscribe(draw);
  draw();
  return () => { off(); unsub(); };
}
