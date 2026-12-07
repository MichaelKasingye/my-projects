// My policy (custom): the policy at a glance, each coverage line with what is left this year and a one-sentence explanation,
// claims on the policy and any saved quotes.
import { html, setHTML, icon, fmt, on } from '../../../assets/js/core/utils.js';
import { COVERAGES, ACCOUNT, price } from '../store.js';

const TONE = { Paid: 'ok', Declined: 'danger', 'In review': 'warn', 'Waiting on you': 'warn' };

export function render(el, ctx) {
  const open = new Set();
  function draw() {
    const s = ctx.store.state;
    const p = s.policy;
    setHTML(el, html`<div class="ps-policy">
      <section class="panel ps-card" aria-labelledby="ps-pol-h">
        <div class="panel-body">
          <p class="eyebrow">${p.type} policy · <span class="num">${p.id}</span></p>
          <h2 class="h3" id="ps-pol-h">${p.address}</h2>
          <dl class="ps-facts">
            <div><dt>Price</dt><dd class="num">${fmt.money(p.monthly, 'USD', 2)} / month</dd></div>
            <div><dt>Paid until</dt><dd>${fmt.date(p.paidTo)}</dd></div>
            <div><dt>Renews</dt><dd>${fmt.date(p.renews)}</dd></div>
            <div><dt>Payouts go to</dt><dd>Account ending ${ACCOUNT}</dd></div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="ps-cov-h">
        <h2 class="h4 ps-h" id="ps-cov-h">What you are covered for</h2>
        <ul class="ps-covers" data-covers>${COVERAGES.map((c) => {
          const used = p.used[c.key] || 0;
          const left = c.limit - used;
          return html`<li data-cover="${c.key}">
            <div class="ps-cover-top"><strong>${c.item}</strong><span class="num">${fmt.money(left)} left of ${fmt.money(c.limit)}</span></div>
            <div class="meter" role="img" aria-label="${fmt.money(used)} used of ${fmt.money(c.limit)}"><span style="width:${Math.min(100, (used / c.limit) * 100)}%"></span></div>
            <div class="ps-cover-foot"><span class="t-xs muted">${c.deductible ? `Deductible ${fmt.money(c.deductible)}` : 'No deductible'}${used ? ` · ${fmt.money(used)} paid this year` : ''}</span>
              <button type="button" class="link-btn t-sm" data-explain="${c.key}" aria-expanded="${open.has(c.key)}" aria-controls="ps-ex-${c.key}">${open.has(c.key) ? 'Hide' : 'What this means'}</button></div>
            <p class="t-sm ps-explain" id="ps-ex-${c.key}" ${open.has(c.key) ? '' : html`hidden`}>${c.explain}</p>
          </li>`;
        })}</ul>
      </section>

      <div class="ps-side">
      <section aria-labelledby="ps-cl-h">
        <div class="flex justify-between items-center gap-2"><h2 class="h4 ps-h" id="ps-cl-h">Claims this year</h2><a class="btn btn-sm" href="#/claim">${icon('messages-square', 'icon-sm')} Start a claim</a></div>
        <ul class="ps-claims" data-policy-claims>${s.claims.map((c) => html`<li>
          <div><a href="#/claims/${c.id}"><strong>${c.type}</strong></a><p class="t-xs muted">${c.item} · ${fmt.date(c.reported)}</p></div>
          <div class="ps-claim-r"><span class="chip" data-tone="${TONE[c.status]}">${c.status}</span><span class="num t-sm">${c.payout ? fmt.money(c.payout) : '—'}</span></div></li>`)}</ul>
      </section>

      ${s.quotes.length ? html`<section aria-labelledby="ps-q-h" data-saved-quotes>
        <h2 class="h4 ps-h" id="ps-q-h">Saved quotes</h2>
        <ul class="ps-claims">${s.quotes.map((q) => html`<li><div><strong class="num">${q.id}</strong>
          <p class="t-xs muted">${[q.answers.home, q.answers.belongings, q.answers.deductible && `${q.answers.deductible} deductible`].filter(Boolean).join(' · ')}</p></div>
          <div class="ps-claim-r"><span class="num">${fmt.money(price(q.answers).total, 'USD', 2)} / mo</span>
          <span class="t-xs muted">${q.monthly < p.monthly ? `${fmt.money(p.monthly - q.monthly, 'USD', 2)} less than now` : `${fmt.money(q.monthly - p.monthly, 'USD', 2)} more than now`}</span></div></li>`)}</ul>
      </section>` : ''}
      </div>
    </div>`);
  }
  const offs = [
    on(el, 'click', '[data-explain]', (_e, b) => {
      const k = b.dataset.explain;
      if (open.has(k)) open.delete(k); else { open.add(k); ctx.store.dispatch('policy:explain', { key: k }); }
      draw();
      el.querySelector(`[data-explain="${k}"]`).focus();
    }),
    ctx.store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
