// Desktop side panel next to the phone: the menu tree, so a viewer knows what each number does, and the farmer's account.
import { html, setHTML } from '../../../assets/js/core/utils.js';
import { kes, owed, available, SHORT_CODE } from '../store.js';

export function aside(el, ctx) {
  const draw = () => {
    const s = ctx.store.state;
    setHTML(el, html`<section class="kl-aside" aria-labelledby="kl-aside-h">
      <h2 class="kl-aside-h" id="kl-aside-h">The ${SHORT_CODE} menu</h2>
      <ol class="kl-tree"><li>Market prices <span>crop, then market</span></li><li>Input loans <span>fertiliser or seed, quantity, PIN</span></li><li>Crop advice <span>three short guides</span></li><li>My account</li></ol>
      <p class="t-sm muted">Works on any phone, with no data and no airtime. Each screen holds about 160 characters.</p>
      <h2 class="kl-aside-h">${s.me.name}</h2>
      <dl class="kv"><dt>Number</dt><dd class="num">${s.me.phone}</dd><dt>Limit</dt><dd class="num">${kes(s.me.limit)}</dd><dt>Owed</dt><dd class="num">${kes(owed(s, s.me.name))}</dd><dt>Available</dt><dd class="num">${kes(available(s))}</dd></dl>
    </section>`);
  };
  ctx.store.subscribe(draw);
  draw();
}
