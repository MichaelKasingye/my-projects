// Floor (custom): the table map. Each table shows covers, where it is in the meal and how long it has been seated; a
// free table opens the seat dialog (covers can't exceed seats), an occupied one opens its check.
import { html, setHTML, on, $ } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { TABLES, tableStatus, tableOf, isKitchen, minsSince } from '../store.js';

const LEGEND = [['free', 'Free'], ['ordering', 'Ordering'], ['kitchen', 'In kitchen'], ['ready', 'Food ready'], ['between', 'Between courses'], ['served', 'Served']];

export function render(el, ctx) {
  const { store } = ctx;

  function seatDialog(t) {
    const fid = 'bp-seat';
    const fields = [{ key: 'covers', label: 'Covers', type: 'number', required: true, min: 1, max: 12, hint: `${t.name} seats ${t.seats}.` }];
    ctx.openDialog({
      title: `Seat ${t.name}`,
      body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>${renderFields(fid, fields, { covers: Math.min(2, t.seats) })}</form>`,
      actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Seat and open check</button>`,
      onMount: (dlg) => {
        const form = dlg.querySelector('form'); $(`#${fid}-covers`, form).select();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const v = readForm(form, fields);
          const errs = { ...validate(fields, v) };
          if (!errs.covers && v.covers > t.seats) errs.covers = `${t.name} seats ${t.seats}. Push tables together on the floor plan first, or seat a larger table.`;
          if (!showErrors(form, errs, fid)) return;
          store.dispatch('table:seat', { table: t.id, covers: v.covers, server: ctx.product.demo.demoUser.name });
          dlg.close(); ctx.toast(`${t.name} seated, ${v.covers} cover${v.covers === 1 ? '' : 's'}`);
          ctx.navigate('order', t.id);
        });
      },
    });
  }

  function draw() {
    const s = store.state;
    const focused = el.contains(document.activeElement) ? document.activeElement.dataset.table : null;
    const open = TABLES.map((t) => tableStatus(s, t.id)).filter((x) => x.c);
    const covers = open.reduce((a, x) => a + x.c.covers, 0);
    setHTML(el, html`<p class="t-sm" style="margin-bottom:.75rem" data-floor-summary><strong>${open.length} of ${TABLES.length} tables</strong> occupied · ${covers} covers in · ${open.filter((x) => x.key === 'ready').length} with food at the pass</p>
      <ul class="bp-legend" aria-label="Table status key">${LEGEND.map(([k, l]) => html`<li><span class="bp-swatch" data-status="${k}" aria-hidden="true"></span>${l}</li>`)}</ul>
      <div class="bp-floor" role="group" aria-label="Floor plan">
        ${TABLES.map((t) => { const st = tableStatus(s, t.id); return html`<button type="button" class="bp-table ${t.bar ? 'is-bar' : ''}" data-table="${t.id}" data-status="${st.key}" style="grid-column:${t.col};grid-row:${t.row}"
          aria-label="${t.name}, ${t.seats} seats, ${st.label}${st.c ? `, ${st.c.covers} covers, seated ${Math.round(minsSince(st.c.seatedAt))} minutes` : ''}">
          <span class="bp-tname">${t.name}</span>
          <span class="bp-tmeta">${st.c ? `${st.c.covers}/${t.seats} · ${Math.round(minsSince(st.c.seatedAt))} min` : `${t.seats} seat${t.seats === 1 ? "" : "s"}`}</span>
          <span class="bp-tstatus">${st.label}</span>
        </button>`; })}
        <div class="bp-barline" style="grid-column:1 / 4;grid-row:4" aria-hidden="true">Bar</div>
      </div>`);
    if (focused) $(`[data-table="${focused}"]`, el)?.focus();
  }

  const offs = [
    on(el, 'click', '[data-table]', (_e, b) => {
      const t = tableOf(b.dataset.table); const st = tableStatus(store.state, t.id);
      if (st.c) { ctx.navigate('order', t.id); store.dispatch('table:open', { table: t.id }); return; }
      if (isKitchen(ctx)) { ctx.toast('Servers seat tables. Switch persona to Server.'); return; }
      seatDialog(t);
    }),
    store.subscribe(draw),
  ];
  const tick = setInterval(draw, 30000);
  draw();
  return () => { clearInterval(tick); offs.forEach((f) => f()); };
}
