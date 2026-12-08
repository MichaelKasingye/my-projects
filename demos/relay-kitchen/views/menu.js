// Menu (custom): one menu with each item's state on every channel: live at that channel's price, snoozed, syncing
// or failed. Snoozing or turning an item back on pushes to every channel at once; a failed channel is called out so
// nobody keeps selling something the kitchen has run out of.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { CHANNELS, channelOf, itemOf, priceOn, money, outOfSync } from '../store.js';

const UNTIL = ['Rest of today', 'One hour', 'Until I turn it back on'];

export function render(el, ctx) {
  const { store } = ctx;

  function snoozeDialog(m) {
    const fid = 'rk-snooze';
    const fields = [{ key: 'until', label: 'Snooze until', type: 'select', required: true, options: UNTIL }];
    ctx.openDialog({
      title: `Snooze ${m.name}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <p class="t-sm" style="margin-bottom:.75rem">It is marked sold out on every channel. Orders already in the queue are not changed.</p>${renderFields(fid, fields, { until: UNTIL[0] })}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Snooze everywhere</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form'); $(`#${fid}-until`, form).focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const v = readForm(form, fields);
          if (!showErrors(form, validate(fields, v), fid)) return;
          store.dispatch('menu:snooze', { id: m.id, until: v.until });
          dlg.close(); ctx.toast(`${m.name} snoozed. Syncing to ${CHANNELS.length} channels.`);
          $(`[data-unsnooze="${m.id}"]`, el)?.focus();
        });
      },
    });
  }

  const cell = (s, m, c) => {
    const st = m.sync[c]; const ch = channelOf(s, c);
    if (st === 'pending') return html`<span class="rk-sync" data-sync="pending">Syncing</span>`;
    if (st === 'failed') return html`<span class="rk-sync" data-sync="failed">Failed${ch.status !== 'Connected' ? ': reconnect' : ''}</span><br><span class="t-xs muted">${m.snoozed ? 'still on sale' : 'still sold out'}</span>`;
    return m.snoozed ? html`<span class="rk-sync" data-sync="snoozed">Snoozed</span>` : html`<span class="rk-sync" data-sync="live">Live</span> <span class="num t-sm">${money(priceOn(s, m.id, c))}</span>`;
  };

  function draw() {
    const s = store.state;
    const focused = el.contains(document.activeElement) ? (document.activeElement.dataset.snooze || document.activeElement.dataset.unsnooze) : null;
    const bad = outOfSync(s);
    setHTML(el, html`${bad.length ? html`<div class="rk-alert" role="status" data-alert><strong>${bad.length} item${bad.length === 1 ? ' is' : 's are'} out of sync:</strong> ${bad.map((x) => `${x.m.name} on ${channelOf(s, x.c).name}`).join(', ')}. ${s.channels.some((c) => c.status !== 'Connected') ? html`<button type="button" class="link-btn" data-go-channels>Reconnect the channel</button> to retry.` : ''}</div>` : html`<p class="t-sm rk-ok" data-alert>Every channel matches this menu.</p>`}
      <div class="table-wrap"><table class="table cards rk-menu"><caption class="sr-only">Menu and its state on each channel</caption>
        <thead><tr><th scope="col">Item</th><th scope="col" class="r">Price</th>${CHANNELS.map((c) => html`<th scope="col">${channelOf(s, c).name}${channelOf(s, c).markup ? html`<span class="t-xs muted"> +${channelOf(s, c).markup}%</span>` : ''}</th>`)}<th scope="col"><span class="sr-only">Action</span></th></tr></thead>
        <tbody>${s.menu.map((m) => html`<tr data-item="${m.id}" class="${m.snoozed ? 'is-snoozed' : ''}">
          <td data-label="Item"><span class="rk-cell"><strong>${m.name}</strong><br><span class="t-xs muted">${m.category}${m.snoozed ? ` · snoozed, ${m.snoozed.until.toLowerCase()}` : ''}</span></span></td>
          <td data-label="Price" class="r num">${money(m.price)}</td>
          ${CHANNELS.map((c) => html`<td data-label="${channelOf(s, c).name}" data-ch="${c}"><span class="rk-cell">${cell(s, m, c)}</span></td>`)}
          <td data-label="Action">${m.snoozed ? html`<button type="button" class="btn btn-sm" data-unsnooze="${m.id}">Turn back on</button>` : html`<button type="button" class="btn btn-sm" data-snooze="${m.id}">Snooze</button>`}</td>
        </tr>`)}</tbody></table></div>
      <p class="t-xs muted" style="margin-top:.5rem">Channel prices include each channel's markup. Syncing is simulated; Channel C's connection expired this morning.</p>`);
    if (focused) ($(`[data-snooze="${focused}"]`, el) || $(`[data-unsnooze="${focused}"]`, el))?.focus();
  }

  const offs = [
    on(el, 'click', '[data-snooze]', (_e, b) => snoozeDialog(itemOf(store.state, b.dataset.snooze))),
    on(el, 'click', '[data-unsnooze]', (_e, b) => { const m = itemOf(store.state, b.dataset.unsnooze); store.dispatch('menu:unsnooze', { id: m.id }); ctx.toast(`${m.name} is back on. Syncing to ${CHANNELS.length} channels.`); }),
    on(el, 'click', '[data-go-channels]', () => ctx.navigate('channels')),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
