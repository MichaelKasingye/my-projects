// Comp sets (custom): saved sets for client pitches. The chosen set shows its comps, size-weighted averages of rent,
// net effective rent, term and concessions, the spread against each comp's submarket, and a CSV export.
import { html, setHTML, on, $, fmt } from '../../../assets/js/core/utils.js';
import { setOf, compsOf, averages, ner, psf, sfm, marketOf } from '../store.js';
import { newSet } from './config.js';

const csvCell = (v) => { const t = String(v); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

export function render(el, ctx) {
  const { store } = ctx;
  let open = ctx.params?.[0] || store.state.active || store.state.sets[0]?.id;

  function draw() {
    const s = store.state;
    const set = setOf(s, open) || s.sets[0];
    if (!set) { setHTML(el, html`<div class="empty"><strong>No comp sets yet</strong>Open a comp and choose Add to comp set, or <button type="button" class="link-btn" data-new-set>start an empty set</button>.</div>`); return; }
    open = set.id;
    const cs = compsOf(s, set); const av = cs.length ? averages(cs) : null;
    const subs = [...new Set(cs.map((c) => c.submarket))];
    setHTML(el, html`<div class="qc-sets">
      <nav class="panel qc-setlist" aria-label="Comp sets"><div class="panel-head"><strong class="t-sm">Comp sets <span class="muted">${s.sets.length}</span></strong><button type="button" class="btn btn-sm" data-new-set>New set</button></div>
        <ul>${s.sets.map((x) => html`<li><button type="button" class="nav-link" data-set="${x.id}" aria-current="${x.id === set.id ? 'true' : 'false'}"><span>${x.name}<br><span class="t-xs muted">${x.comps.length} comps${x.id === s.active ? ' · active' : ''}</span></span></button></li>`)}</ul></nav>
      <section class="panel" aria-labelledby="qc-set-h" data-set-detail>
        <div class="panel-head"><div><h2 class="h4" id="qc-set-h" tabindex="-1">${set.name}</h2><span class="t-xs muted">${set.client || 'No client named'} · created ${fmt.dateShort(set.created)}</span></div>
          <div class="flex flex-wrap gap-2">${set.id !== s.active ? html`<button type="button" class="btn btn-sm" data-activate>Add comps to this set</button>` : html`<span class="chip" data-tone="brand">Active</span>`}
            <button type="button" class="btn btn-sm btn-primary" data-export ${cs.length ? '' : html`disabled`}>Export CSV</button></div></div>
        ${av ? html`<div class="kpis qc-avg" data-averages>
            <div class="kpi" data-kpi="Average rent"><span class="label">Average rent</span><span class="kpi-value num">${psf(av.rent)}</span><div class="t-xs muted">size-weighted, ${sfm(av.sf)} total</div></div>
            <div class="kpi" data-kpi="Net effective"><span class="label">Net effective</span><span class="kpi-value num">${psf(av.ner)}</span><div class="t-xs muted">after free rent and improvements</div></div>
            <div class="kpi"><span class="label">Term</span><span class="kpi-value num">${Math.round(av.term)} mo</span><div class="t-xs muted">${av.free.toFixed(1)} months free</div></div>
            <div class="kpi"><span class="label">Improvements</span><span class="kpi-value num">$${Math.round(av.ti)}</span><div class="t-xs muted">per sf</div></div>
          </div>
          <p class="t-sm qc-vs">${subs.map((n, i) => { const m = marketOf(n); const a = averages(cs.filter((c) => c.submarket === n)); return html`${i ? html`<br>` : ''}${n}: set ${psf(a.rent)} against ${psf(m.rent)} asking, <strong>${Math.abs(((a.rent - m.rent) / m.rent) * 100).toFixed(1)}% ${a.rent >= m.rent ? 'above' : 'below'}</strong>. <a href="#/market/${encodeURIComponent(n)}">Market</a>`; })}</p>
          <div class="table-wrap"><table class="table cards" data-set-comps><caption class="sr-only">Comps in ${set.name}</caption>
            <thead><tr><th scope="col">Comp</th><th scope="col" class="r">Size</th><th scope="col" class="r">Rent</th><th scope="col" class="r">NER</th><th scope="col" class="r">Term</th><th scope="col">Signed</th><th scope="col"><span class="sr-only">Remove</span></th></tr></thead>
            <tbody>${cs.map((c) => html`<tr data-comp="${c.id}"><th scope="row" data-label="Comp">${c.address}<br><span class="t-xs muted">${c.id} · ${c.submarket} · ${c.tenant}</span></th>
              <td class="r num" data-label="Size">${sfm(c.sf)}</td><td class="r num" data-label="Rent">${psf(c.rent)}</td><td class="r num" data-label="NER">${psf(ner(c))}</td><td class="r num" data-label="Term">${c.term} mo, ${c.free} free</td>
              <td class="num" data-label="Signed">${fmt.dateShort(c.signed)}</td><td class="r" data-label="Remove"><button type="button" class="btn btn-sm btn-quiet" data-remove="${c.id}" aria-label="Remove ${c.id} from the set">Remove</button></td></tr>`)}</tbody></table></div>`
          : html`<div class="panel-body t-sm muted">No comps in this set yet. <a href="#/comps">Find comps</a>.</div>`}
        ${cs.some((c) => c.status === 'Unverified') ? html`<p class="t-sm qc-warn" style="margin:1rem">This set includes unverified comps. Ask an analyst to verify them before the pitch.</p>` : ''}
      </section></div>`);
  }

  function exportCsv() {
    const s = store.state; const set = setOf(s, open); const cs = compsOf(s, set);
    const rows = [['Comp', 'Address', 'Submarket', 'Tenant', 'Size sf', 'Rent $/sf/yr', 'Net effective $/sf/yr', 'Term months', 'Free months', 'Improvements $/sf', 'Signed', 'Status'],
      ...cs.map((c) => [c.id, c.address, c.submarket, c.tenant, c.sf, c.rent.toFixed(2), ner(c).toFixed(2), c.term, c.free, c.ti, c.signed.slice(0, 10), c.status])];
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${set.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-comps.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    store.dispatch('set:export', { log: `Exported "${set.name}" (${cs.length} comps) as CSV` });
    ctx.toast(`${set.name} exported`);
  }

  const offs = [
    on(el, 'click', '[data-set]', (_e, b) => { open = b.dataset.set; draw(); $(`[data-set="${open}"]`, el)?.focus(); }),
    on(el, 'click', '[data-activate]', () => { store.dispatch('set:activate', { id: open }); ctx.toast('New comps go to this set'); $('[data-export]', el)?.focus(); }),
    on(el, 'click', '[data-new-set]', () => newSet(null, ctx, () => { open = store.state.active; draw(); $(`[data-set="${open}"]`, el)?.focus(); })),
    on(el, 'click', '[data-remove]', (_e, b) => {
      const next = b.closest('tr').nextElementSibling?.dataset.comp || b.closest('tr').previousElementSibling?.dataset.comp;
      store.dispatch('set:remove', { set: open, id: b.dataset.remove }); ctx.toast(`${b.dataset.remove} removed`);
      ($(next ? `[data-remove="${next}"]` : '#qc-set-h', el))?.focus();
    }),
    on(el, 'click', '[data-export]', exportCsv),
    store.subscribe(draw),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
