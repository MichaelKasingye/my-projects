// Trades (custom): open, fixed-awaiting-check and verified snags per subcontractor, the oldest open snag, and each trade's
// open list, which the site manager sends to the trade. A subcontractor sees only their own list and marks snags fixed.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { TRADES, MY_TRADE, isSub, visible, ageDays, daysToHandover } from '../store.js';
import { setStatus, statusesFor } from './shared.js';

export function render(el, ctx) {
  const { store } = ctx;
  let open = isSub(ctx) ? MY_TRADE : (ctx.params?.[0] || null);

  function draw() {
    const s = store.state;
    const snags = visible(s, ctx);
    const unassigned = snags.filter((x) => !x.trade && x.status === 'Open');
    const rows = TRADES.filter((t) => !isSub(ctx) || t.name === MY_TRADE).map((t) => {
      const mine = snags.filter((x) => x.trade === t.name);
      const o = mine.filter((x) => x.status === 'Open');
      return { ...t, open: o, fixed: mine.filter((x) => x.status === 'Fixed'), verified: mine.filter((x) => x.status === 'Verified'), total: mine.length, oldest: Math.max(0, ...o.map(ageDays)) };
    }).sort((a, b) => b.open.length - a.open.length || b.oldest - a.oldest);
    const t = rows.find((r) => r.name === open);
    setHTML(el, html`<div class="sn-trades">
      <p class="sn-countdown"><strong class="num">${daysToHandover()} days</strong> to handover. ${isSub(ctx) ? `Snags for ${MY_TRADE}, ${rows[0].company}.` : html`${rows.reduce((a, r) => a + r.open.length, 0)} open snags across ${rows.filter((r) => r.open.length).length} trades${unassigned.length ? html`, and <a href="#/snags">${unassigned.length} unassigned</a>` : ''}.`}</p>
      <div class="sn-trade-grid">
        <div class="table-wrap"><table class="table" data-trades><caption class="sr-only">Snags by trade</caption>
          <thead><tr><th scope="col">Trade</th><th scope="col" class="r">Open</th><th scope="col" class="r">Fixed, to check</th><th scope="col" class="r">Verified</th><th scope="col" class="r">Oldest open</th><th scope="col">Progress</th></tr></thead>
          <tbody>${rows.map((r) => html`<tr data-trade="${r.name}" data-open="${r.name === open}">
            <th scope="row"><button type="button" class="link-btn" data-pick="${r.name}" aria-expanded="${r.name === open}" aria-controls="sn-list">${r.name}</button><br><span class="t-xs muted">${r.company}</span></th>
            <td class="r num" data-count-open><strong>${r.open.length}</strong></td><td class="r num">${r.fixed.length}</td><td class="r num">${r.verified.length}</td>
            <td class="r num ${r.oldest >= 10 ? 'sn-late' : ''}">${r.open.length ? `${r.oldest} d` : '—'}</td>
            <td><span class="sn-bar" role="img" aria-label="${r.verified.length} of ${r.total} verified, ${r.fixed.length} fixed"><i class="v" style="width:${r.total ? (r.verified.length / r.total) * 100 : 0}%"></i><i class="f" style="width:${r.total ? (r.fixed.length / r.total) * 100 : 0}%"></i></span></td></tr>`)}</tbody></table></div>
        <section class="panel" id="sn-list" aria-labelledby="sn-list-h" data-list>
          ${t ? html`<div class="panel-head"><h2 class="h4" id="sn-list-h">${t.name}: open list</h2><span class="t-xs muted">${t.contact}</span></div>
            ${t.open.length ? html`<ol class="sn-open">${t.open.sort((a, b) => ageDays(b) - ageDays(a)).map((x) => html`<li data-snag="${x.id}">
              <div><a class="num" href="#/plan/${x.id}"><strong>${x.id}</strong></a> ${x.title}<br><span class="t-xs muted">${x.location}${x.where ? `, ${x.where}` : ''} · ${ageDays(x)} d · ${x.priority} priority</span>${x.rejected ? html`<br><span class="t-xs sn-late">Fix rejected: ${x.rejected}</span>` : ''}</div>
              ${statusesFor(x, ctx).includes('Fixed') && isSub(ctx) ? html`<button type="button" class="btn btn-sm btn-primary" data-fixed="${x.id}">Mark fixed</button>` : html`<span class="chip" data-tone="danger">Open</span>`}</li>`)}</ol>`
              : html`<div class="panel-body t-sm muted">Nothing open for ${t.name}.</div>`}
            ${!isSub(ctx) ? html`<div class="panel-body sn-send"><button type="button" class="btn" data-send="${t.name}" ${t.open.length ? '' : html`disabled`}>Send open list to ${t.company}</button>
              <span class="t-xs muted" data-sent>${s.sent[t.name] ? `Last sent ${fmt.ago(s.sent[t.name])}` : 'Not sent yet'}</span></div>` : ''}`
          : html`<div class="panel-body t-sm muted" id="sn-list-h">Choose a trade to see its open list.</div>`}
        </section>
      </div></div>`);
  }
  const offs = [
    on(el, 'click', '[data-pick]', (_e, b) => { open = open === b.dataset.pick && !isSub(ctx) ? null : b.dataset.pick; draw(); $(`[data-pick="${b.dataset.pick}"]`, el)?.focus(); }),
    on(el, 'click', '[data-fixed]', (_e, b) => setStatus(store.state.snags.find((x) => x.id === b.dataset.fixed), 'Fixed', ctx)),
    on(el, 'click', '[data-send]', (_e, b) => {
      const n = store.state.snags.filter((x) => x.trade === b.dataset.send && x.status === 'Open').length;
      store.dispatch('trade:send', { trade: b.dataset.send, count: n });
      ctx.toast(`Open list sent to ${b.dataset.send}, ${n} ${n === 1 ? 'snag' : 'snags'}`);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
