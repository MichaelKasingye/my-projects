// Desktop side panel next to the phone: the agent's book at a glance and how the credit limit is worked out.
import { html, setHTML } from '../../../assets/js/core/utils.js';
import { kes, PRICE_PER_BAG } from '../store.js';

export function aside(el, ctx) {
  const draw = () => {
    const s = ctx.store.state;
    const active = s.farmers.filter((f) => f.status !== 'Repaid').length;
    const lent = s.farmers.reduce((a, f) => a + (f.pkg ? 1 : 0), 0);
    const late = s.instalments.filter((i) => i.status === 'Overdue');
    setHTML(el, html`<section class="ma-aside" aria-labelledby="ma-aside-h">
      <h2 class="ma-aside-h" id="ma-aside-h">${s.agent.name}'s book</h2>
      <p class="t-sm">${s.agent.area}</p>
      <dl class="kv" style="margin-top:.75rem"><dt>Farmers</dt><dd class="num">${lent} (${active} repaying)</dd>
        <dt>Overdue</dt><dd class="num">${late.length ? `${late.length}, ${kes(late.reduce((a, i) => a + i.amount, 0))}` : 'None'}</dd></dl>
      <h2 class="ma-aside-h">How the limit is set</h2>
      <p class="t-sm">28% of last harvest at ${kes(PRICE_PER_BAG)} a bag, plus half of other monthly income. +10% for a farmer group, +15% after a package repaid in full. Never more than KES 8,000 an acre.</p>
    </section>`);
  };
  ctx.store.subscribe(draw);
  draw();
}
