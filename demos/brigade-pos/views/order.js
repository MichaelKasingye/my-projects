// Order (custom): the open check for a table. Items go on held under their course; a course is fired to the kitchen
// as one ticket per station, only after every earlier course has gone. Counted items run out (86). Ready courses are
// marked served; the check closes with a split and tip once everything is served (payment simulated).
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { simLabel } from '../../../assets/js/core/notices.js';
import { MENU, COURSES, TABLES, tableOf, openCheck, menuItem, checkTotal, money, isKitchen, fireProblem, tableStatus, minsSince } from '../store.js';

const STATE = { held: ['Held', 'muted'], fired: ['In kitchen', 'info'], ready: ['Ready', 'warn'], served: ['Served', 'ok'] };

export function render(el, ctx) {
  const { store } = ctx;
  const tableId = ctx.params?.[0];

  function closeDialog(c) {
    const fid = 'bp-close';
    const total = checkTotal(c);
    const fields = [
      { key: 'split', label: 'Split between', type: 'number', required: true, min: 1, max: c.covers, hint: `Up to ${c.covers}, one per cover.` },
      { key: 'tip', label: 'Tip', type: 'select', required: true, options: [{ value: '0', label: 'No tip' }, { value: '10', label: '10%' }, { value: '12.5', label: '12.5%' }, { value: '15', label: '15%' }, { value: '20', label: '20%' }] },
      { key: 'method', label: 'Payment', type: 'select', required: true, options: ['Card', 'Cash'] },
    ];
    const summary = (v) => { const tip = Math.round(total * (Number(v.tip) || 0)) / 100; const n = Math.max(1, Math.min(c.covers, Number(v.split) || 1)); return `${money(total)} + ${money(tip)} tip = ${money(total + tip)}${n > 1 ? `, ${money((total + tip) / n)} each` : ''}`; };
    ctx.openDialog({
      title: `Close ${tableOf(c.table).name}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
        <div style="display:grid;gap:.9rem">${renderFields(fid, fields, { split: 1, tip: '12.5', method: 'Card' })}</div>
        <p class="bp-close-sum" data-close-sum aria-live="polite">${summary({ split: 1, tip: '12.5' })}</p>${simLabel()}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Take payment</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form'); $(`#${fid}-split`, form).focus();
        const upd = () => { $('[data-close-sum]', form).textContent = summary(readForm(form, fields)); };
        form.addEventListener('input', upd); form.addEventListener('change', upd);
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const v = readForm(form, fields);
          const errs = { ...validate(fields, v) };
          if (!showErrors(form, errs, fid)) return;
          store.dispatch('check:close', { check: c.id, split: v.split, tipPct: Number(v.tip), method: v.method });
          dlg.close(); ctx.toast(`${tableOf(c.table).name} closed: ${summary(v)}. Simulated, no real payment.`);
          ctx.navigate('floor');
        });
      },
    });
  }

  function pick() {
    const s = store.state;
    const open = TABLES.map((t) => tableStatus(s, t.id)).filter((x) => x.c);
    setHTML(el, html`<section class="panel"><div class="panel-head"><h2 class="h4">Open checks</h2></div><div class="panel-body">
      ${tableId ? html`<p class="t-sm" style="margin-bottom:.75rem">${tableOf(tableId)?.name || tableId} has no open check. Seat it from the floor.</p>` : ''}
      <ul class="bp-picks">${open.map((x) => html`<li><button type="button" class="btn" data-open-table="${x.c.table}">${tableOf(x.c.table).name} · ${x.c.covers} covers · ${x.label}</button></li>`)}</ul>
      <p style="margin-top:1rem"><button type="button" class="btn btn-primary" data-go-floor>Go to the floor</button></p></div></section>`);
  }

  function draw() {
    const s = store.state;
    const c = tableId && openCheck(s, tableId);
    if (!c) { pick(); return; }
    const t = tableOf(c.table);
    const total = checkTotal(c);
    const unserved = c.lines.filter((l) => l.state !== 'served').length;
    setHTML(el, html`<div class="bp-order">
      <section class="panel bp-menu" aria-labelledby="bp-menu-h"><div class="panel-head"><h2 class="h4" id="bp-menu-h">Menu</h2>${isKitchen(ctx) ? html`<span class="t-xs muted">Read only for the kitchen</span>` : ''}</div>
        <div class="panel-body">${Object.entries(COURSES).map(([n, name]) => html`<h3 class="bp-course-h">${name}</h3>
          <ul class="bp-items">${MENU.filter((m) => m.course === Number(n)).map((m) => { const left = s.left[m.id]; return html`<li><button type="button" class="bp-item" data-item="${m.id}" ${left === 0 ? html`disabled` : ''}>
            <span class="bp-item-name">${m.name}</span><span class="num">${money(m.price)}</span>
            <span class="t-xs ${left === 0 ? 'bp-86' : 'muted'}">${left === 0 ? '86: sold out' : left !== undefined ? `${left} left` : m.station}</span></button></li>`; })}</ul>`)}</div></section>
      <section class="panel bp-check" aria-labelledby="bp-check-h">
        <div class="panel-head"><div><h2 class="h4" id="bp-check-h">${t.name} · ${c.covers} cover${c.covers === 1 ? '' : 's'}</h2><p class="t-xs muted">${c.id} · ${c.server} · seated ${Math.round(minsSince(c.seatedAt))} min</p></div></div>
        <div class="panel-body">
          ${c.lines.length ? '' : html`<p class="t-sm muted">Tap menu items to add them. They are held until you fire the course.</p>`}
          ${Object.entries(COURSES).map(([n, name]) => { const course = Number(n); const ls = c.lines.filter((l) => l.course === course); if (!ls.length) return ''; const held = ls.some((l) => l.state === 'held'); const ready = ls.some((l) => l.state === 'ready'); return html`<section class="bp-cgroup" data-course="${course}" aria-label="${name}">
            <div class="bp-cgroup-h"><h3 class="bp-course-h">${name}</h3><span class="t-xs muted">${held ? 'held' : ready ? 'ready at the pass' : ls.every((l) => l.state === 'served') ? 'served' : 'in the kitchen'}</span></div>
            <ul class="bp-lines">${ls.map((l) => html`<li data-line="${l.id}"><span>${menuItem(l.item).name}</span><span class="chip" data-tone="${STATE[l.state][1]}">${STATE[l.state][0]}</span><span class="num">${money(menuItem(l.item).price)}</span>
              ${l.state === 'held' ? html`<button type="button" class="btn btn-ghost btn-sm" data-void="${l.id}" aria-label="Void ${menuItem(l.item).name}">Void</button>` : html`<span></span>`}</li>`)}</ul>
            <div class="bp-cgroup-a">${held ? html`<button type="button" class="btn btn-primary btn-sm" data-fire="${course}">Fire ${name.toLowerCase()}</button>` : ''}${ready ? html`<button type="button" class="btn btn-sm" data-served="${course}">Mark ${name.toLowerCase()} served</button>` : ''}</div>
          </section>`; })}
          <p class="bp-total"><span>Total</span><strong class="num" data-total>${money(total)}</strong></p>
          <button type="button" class="btn ${unserved || !c.lines.length ? '' : 'btn-primary'}" data-close-check style="width:100%;margin-top:.5rem">Close check</button>
        </div>
      </section></div>`);
  }

  const guardKitchen = () => { if (isKitchen(ctx)) { ctx.toast('Servers take orders. Switch persona to Server.'); return true; } return false; };
  const cur = () => openCheck(store.state, tableId);
  const offs = [
    on(el, 'click', '[data-open-table]', (_e, b) => ctx.navigate('order', b.dataset.openTable)),
    on(el, 'click', '[data-go-floor]', () => ctx.navigate('floor')),
    on(el, 'click', '[data-item]', (_e, b) => {
      if (guardKitchen()) return;
      const m = menuItem(b.dataset.item); const left = store.state.left[m.id];
      if (left === 0) { ctx.toast(`${m.name} is 86 tonight.`); return; }
      store.dispatch('line:add', { check: cur().id, item: m.id });
      ctx.toast(`${m.name} added to ${COURSES[m.course].toLowerCase()}${left === 1 ? '. That was the last one: 86.' : ''}`);
      $(`[data-item="${m.id}"]:not([disabled])`, el)?.focus();
    }),
    on(el, 'click', '[data-void]', (_e, b) => { if (guardKitchen()) return; store.dispatch('line:void', { check: cur().id, line: b.dataset.void }); ctx.toast('Item voided'); $('[data-void], [data-item]', el)?.focus(); }),
    on(el, 'click', '[data-fire]', (_e, b) => {
      if (guardKitchen()) return;
      const course = Number(b.dataset.fire); const p = fireProblem(cur(), course);
      if (p) { ctx.toast(p, { tone: 'danger' }); return; }
      store.dispatch('course:fire', { check: cur().id, course });
      const nos = store.state.tickets.filter((x) => x.check === cur().id && x.course === course && !x.bumpedAt).map((x) => `#${x.no} ${x.station.toLowerCase()}`);
      ctx.toast(`${COURSES[course]} fired: ${nos.join(', ')}`);
      $(`[data-course="${course}"] button, [data-close-check]`, el)?.focus();
    }),
    on(el, 'click', '[data-served]', (_e, b) => { store.dispatch('course:served', { check: cur().id, course: Number(b.dataset.served) }); ctx.toast(`${COURSES[b.dataset.served]} served`); $('[data-close-check]', el)?.focus(); }),
    on(el, 'click', '[data-close-check]', () => {
      if (guardKitchen()) return;
      const c = cur();
      if (!c.lines.length) { ctx.toast('Nothing on this check. Add items first.'); return; }
      const held = c.lines.filter((l) => l.state === 'held').length;
      const out = c.lines.filter((l) => l.state === 'fired' || l.state === 'ready').length;
      if (held) { ctx.toast(`${held} item${held === 1 ? ' is' : 's are'} still held. Fire or void ${held === 1 ? 'it' : 'them'} first.`, { tone: 'danger' }); return; }
      if (out) { ctx.toast(`${out} item${out === 1 ? ' has' : 's have'} not been served yet.`, { tone: 'danger' }); return; }
      closeDialog(c);
    }),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
