// Phone menu (custom): a basic phone with a keypad. Dial *384# to open a USSD-style session: numbered menus, one reply at
// a time, and END screens that close the session. The session lives in this view; what it does goes to the store.
import { html, setHTML, icon, on, $ } from '../../../assets/js/core/utils.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { CROPS, MARKETS, INPUTS, SHORT_CODE, PIN, cropOf, inputOf, kes, change, available, quote, owed } from '../store.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
const SUB = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz', 0: '+' };
const ADVICE = {
  1: { title: 'Maize planting', text: 'Plant at the onset of rains, 75 cm between rows and 25 cm between holes, one seed per hole. Apply DAP in the hole, mixed with soil.' },
  2: { title: 'Fall armyworm', text: 'Check 20 plants in a W walk twice a week. If 5 or more have fresh damage, spray in the early morning into the funnel. Ask your agrovet for an approved product.' },
  3: { title: 'Top dressing', text: 'Top-dress with CAN when maize is knee high, about 6 weeks after planting, on moist soil. One bottle top per plant, 5 cm from the stem.' },
};

export function render(el, ctx) {
  const { store } = ctx;
  let screen = 'idle'; // idle | ussd | end
  let dial = '';
  let node = { id: 'root' };
  let note = '';
  let pinTries = 0;
  let endText = '';

  /** Text and reply handler for the current node. handler(reply) returns the next node, or {end: text}. */
  function view(n) {
    const s = store.state;
    switch (n.id) {
      case 'root': return { text: 'Kilimo Line\n1. Market prices\n2. Input loans\n3. Crop advice\n4. My account', on: (r) => ({ 1: { id: 'crop' }, 2: { id: 'loans' }, 3: { id: 'advice' }, 4: { id: 'account' } }[r]) };
      case 'crop': return { text: `Market prices\n${CROPS.map((c, i) => `${i + 1}. ${c.name}`).join('\n')}\n0. Back`, on: (r) => (r === '0' ? { id: 'root' } : CROPS[r - 1] && { id: 'market', crop: CROPS[r - 1].id }) };
      case 'market': return { text: `${cropOf(n.crop).name}: choose market\n${MARKETS.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n0. Back`, on: (r) => (r === '0' ? { id: 'crop' } : MARKETS[r - 1] && { id: 'price', crop: n.crop, market: MARKETS[r - 1] }) };
      case 'price': {
        const p = s.prices.find((x) => x.crop === n.crop && x.market === n.market);
        const others = s.prices.filter((x) => x.crop === n.crop && x.market !== n.market).map((x) => `${x.market} ${x.price.toLocaleString('en-US')}`).join(', ');
        return { text: `${cropOf(n.crop).name} at ${n.market}\n${kes(p.price)} per ${cropOf(n.crop).unit}\n${change(p) >= 0 ? 'Up' : 'Down'} ${Math.abs(change(p))}% on last week\n${others}\n1. Send by SMS\n0. Main menu`,
          on: (r) => (r === '0' ? { id: 'root' } : r === '1' ? (store.dispatch('price:sms', { id: p.id }), { end: 'Price sent by SMS. Thank you for using Kilimo Line.' }) : null) };
      }
      case 'loans': return { text: `Input loans\nAvailable: ${kes(available(s))}\n1. Fertiliser\n2. Seed\n3. My loans\n0. Back`, on: (r) => ({ 0: { id: 'root' }, 1: { id: 'item', kind: 'Fertiliser' }, 2: { id: 'item', kind: 'Seed' }, 3: { id: 'myloans' } }[r]) };
      case 'item': {
        const list = INPUTS.filter((i) => i.kind === n.kind);
        return { text: `${n.kind} on credit\n${list.map((i, k) => `${k + 1}. ${i.short} ${kes(i.price)}`).join('\n')}\n0. Back`, on: (r) => (r === '0' ? { id: 'loans' } : list[r - 1] && { id: 'qty', item: list[r - 1].id }) };
      }
      case 'qty': {
        const it = inputOf(n.item);
        const max = Math.min(4, Math.floor(available(s) / (it.price * 1.05)));
        if (max < 1) return { text: `${it.short} at ${kes(it.price)}\nYour available limit is ${kes(available(s))}. Repay an open loan first.\n0. Back`, on: (r) => (r === '0' ? { id: 'loans' } : null) };
        return { text: `${it.short} at ${kes(it.price)}\nHow many? 1 to ${max}\n(your limit allows ${max})\n0. Back`, on: (r) => {
          if (r === '0') return { id: 'item', kind: it.kind };
          const q = Number(r);
          if (Number.isInteger(q) && q >= 1 && q <= 4 && q > max) return { ...n, err: `Over your limit. Most you can take is ${max}.` };
          return Number.isInteger(q) && q >= 1 && q <= max ? { id: 'confirm', item: n.item, qty: q } : null;
        } };
      }
      case 'confirm': {
        const q = quote(n.item, n.qty);
        const due = new Date(Date.now() + 90 * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        return { text: `${n.qty} x ${inputOf(n.item).short}\nLoan ${kes(q.amount)}\nFee 5% ${kes(q.fee)}\nRepay ${kes(q.total)} by ${due}\n1. Accept\n2. Cancel`, on: (r) => (r === '1' ? { id: 'pin', item: n.item, qty: n.qty } : r === '2' ? { end: 'Request cancelled. Nothing was borrowed.' } : null) };
      }
      case 'pin': return { text: 'Enter your 4-digit PIN to accept', secret: true, on: (r) => {
        if (r === PIN) {
          store.dispatch('loan:apply', { item: n.item, qty: n.qty });
          return { end: `Request ${store.state.loans[0].id} received. We will send an SMS when it is approved.` };
        }
        pinTries += 1;
        if (pinTries >= 3) return { end: 'Wrong PIN 3 times. Dial again to retry.' };
        return { ...n, err: `Wrong PIN. ${3 - pinTries} ${3 - pinTries === 1 ? 'try' : 'tries'} left.` };
      } };
      case 'myloans': {
        const mine = s.loans.filter((l) => l.farmer === s.me.name);
        return { text: `My loans\n${mine.slice(0, 4).map((l) => `${l.id} ${inputOf(l.item).short}: ${l.status}`).join('\n') || 'No loans yet'}\nOwed ${kes(owed(s, s.me.name))}\n0. Back`, on: (r) => (r === '0' ? { id: 'loans' } : null) };
      }
      case 'advice': return { text: `Crop advice\n${Object.entries(ADVICE).map(([k, a]) => `${k}. ${a.title}`).join('\n')}\n0. Back`, on: (r) => (r === '0' ? { id: 'root' } : ADVICE[r] && { id: 'tip', k: r }) };
      case 'tip': return { text: `${ADVICE[n.k].title}\n${ADVICE[n.k].text}\n0. Main menu`, on: (r) => (r === '0' ? { id: 'root' } : null) };
      case 'account': return { text: `${s.me.name}\n${s.me.phone}\nLimit ${kes(s.me.limit)}\nOwed ${kes(owed(s, s.me.name))}\n0. Back`, on: (r) => (r === '0' ? { id: 'root' } : null) };
      default: return { text: '', on: () => null };
    }
  }

  function draw() {
    const v = screen === 'ussd' ? view(node) : null;
    setHTML(el, html`<div class="kl-wrap">
      <div class="kl-phone" data-phone>
        <div class="kl-screen" data-screen aria-live="polite">
          ${screen === 'idle' ? html`<p class="kl-carrier">Mtandao · 9:41</p>
              <label class="sr-only" for="kl-dial">Number to dial</label>
              <input class="kl-dial num" id="kl-dial" inputmode="tel" autocomplete="off" maxlength="16" value="${dial}" placeholder="Dial ${SHORT_CODE}">
              ${note ? html`<p class="kl-note" data-note>${note}</p>` : ''}`
          : screen === 'end' ? html`<p class="kl-msg" data-ussd>${endText}</p><p class="kl-hint">Session ended</p>`
          : html`<form data-reply novalidate><p class="kl-msg" data-ussd id="kl-msg">${node.err ? html`<strong>${node.err}</strong>\n` : ''}${v.text}</p>
              <label class="sr-only" for="kl-reply">Reply</label>
              <input class="kl-reply num" id="kl-reply" type="${v.secret ? 'password' : 'text'}" inputmode="numeric" autocomplete="off" maxlength="${v.secret ? 4 : 2}" aria-describedby="kl-msg"></form>`}
        </div>
        <div class="kl-soft">
          ${screen === 'ussd' ? html`<button type="button" class="kl-softkey" data-cancel>Cancel</button><button type="button" class="kl-softkey" data-send>Send</button>`
          : screen === 'end' ? html`<span></span><button type="button" class="kl-softkey" data-ok>OK</button>`
          : html`<button type="button" class="kl-softkey" data-clear ${dial ? '' : html`disabled`}>Clear</button><button type="button" class="kl-softkey kl-call" data-call aria-label="Call">${icon('phone', 'icon-sm')} Call</button>`}
        </div>
        <div class="kl-keypad" role="group" aria-label="Keypad">${KEYS.map((k) => html`<button type="button" class="kl-key" data-key="${k}" aria-label="${{ '*': 'Star', '#': 'Hash' }[k] || k}"><span class="kl-k">${k}</span><span class="kl-sub" aria-hidden="true">${SUB[k] || ''}</span></button>`)}</div>
      </div>
      <div class="kl-under">
        <p class="t-sm">Dial <strong class="num">${SHORT_CODE}</strong> and reply with the number of an option. Demo PIN <strong class="num">${PIN}</strong>.</p>
        ${simLabel()}
      </div>
    </div>`);
  }

  const input = () => $('#kl-reply', el) || $('#kl-dial', el);
  const focusInput = () => requestAnimationFrame(() => input()?.focus());

  function call() {
    dial = ($('#kl-dial', el)?.value || dial).replace(/\s/g, '');
    if (dial !== SHORT_CODE) { note = dial ? `${dial} is not a Kilimo Line code. Dial ${SHORT_CODE}.` : `Dial ${SHORT_CODE} first.`; draw(); focusInput(); return; }
    note = ''; screen = 'ussd'; node = { id: 'root' }; pinTries = 0;
    store.dispatch('ussd:dial');
    draw(); focusInput();
  }

  function send() {
    const r = ($('#kl-reply', el)?.value || '').trim();
    if (!r) { focusInput(); return; }
    const next = view(node).on(r);
    if (!next) node = { ...node, err: 'Invalid choice.' };
    else if (next.end) { screen = 'end'; endText = next.end; }
    else {
      node = { ...next };
      if (!next.err) delete node.err;
      if (node.id === 'price') store.dispatch('ussd:price', { crop: node.crop, market: node.market });
    }
    draw();
    if (screen === 'end') $('[data-ok]', el)?.focus(); else focusInput();
  }

  function hangUp() { screen = 'idle'; dial = ''; node = { id: 'root' }; draw(); focusInput(); }

  const offs = [
    on(el, 'click', '[data-key]', (_e, b) => {
      if (screen === 'end') return;
      const f = input();
      if (screen === 'idle') { dial = (f?.value || dial) + b.dataset.key; note = ''; draw(); focusInput(); return; }
      if (f && f.value.length < f.maxLength) f.value += b.dataset.key;
      f?.focus();
    }),
    on(el, 'input', '#kl-dial', (_e, f) => { dial = f.value; const c = $('[data-clear]', el); if (c) c.disabled = !dial; }),
    on(el, 'keydown', '#kl-dial', (e) => { if (e.key === 'Enter') { e.preventDefault(); call(); } }),
    on(el, 'click', '[data-call]', call),
    on(el, 'click', '[data-clear]', () => { dial = dial.slice(0, -1); note = ''; draw(); focusInput(); }),
    on(el, 'submit', '[data-reply]', (e) => { e.preventDefault(); send(); }),
    on(el, 'click', '[data-send]', send),
    on(el, 'click', '[data-cancel]', hangUp),
    on(el, 'click', '[data-ok]', hangUp),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
