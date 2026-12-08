// Bazaarline module configs: Overview (analytics) with sales, buy-box share, margin and account health, and Listings
// (records-workspace) with quality scores and the attributes a listing is missing.
import { html } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { lineChart, barChart } from '../../../assets/js/core/chart.js';
import { HEALTH, ATTRS, money, pct, lowest, wins, dailyUnits, share, weekSales, weightedMargin, needsReorder, margin } from '../store.js';

export const overview = (ctx) => ({
  kpis: (s) => {
    const won = s.listings.filter((l) => wins(l));
    return [
      { label: 'Buy-box share', value: pct(share(s)), note: `${won.length} of ${s.listings.length} listings won · last week ${s.shareHistory[s.shareHistory.length - 1]}%`, delta: `${share(s) * 100 >= s.shareHistory[s.shareHistory.length - 1] ? '+' : ''}${(share(s) * 100 - s.shareHistory[s.shareHistory.length - 1]).toFixed(0)} pts`, deltaDir: share(s) * 100 >= s.shareHistory[s.shareHistory.length - 1] ? 'up' : 'down' },
      { label: 'Sales this week', value: `$${Math.round(weekSales(s)).toLocaleString('en-US')}`, note: 'at today’s prices and sales rate' },
      { label: 'Margin', value: pct(weightedMargin(s), 1), note: 'after cost and the 15% fee, sales-weighted', tone: weightedMargin(s) < 0.22 ? 'warn' : '' },
      { label: 'Listings to reorder', value: String(s.listings.filter(needsReorder).length), note: 'cover under lead time plus 7 days' },
    ];
  },
  charts: (s) => {
    const weeks = [...s.shareHistory, Math.round(share(s) * 100)];
    const labels = weeks.map((_, i) => (i === weeks.length - 1 ? 'This week' : `W-${weeks.length - 1 - i}`));
    const by = s.listings.map((l) => ({ label: l.id, value: Math.round(dailyUnits(l) * 7 * l.price), cls: wins(l) ? 'bar' : 'bar-2' }));
    return [
      { title: 'Buy-box share, %', note: '8 weeks', svg: lineChart({ series: [{ values: weeks, label: 'Share' }], labels, min: 30, max: 90, width: 460, height: 220, title: `Buy-box share by week: ${weeks.map((w, i) => `${labels[i]} ${w}%`).join('; ')}` }) },
      { title: 'Sales this week by listing, $', note: 'orange: buy box won · dark: lost', svg: barChart({ values: by, width: 460, height: 220, title: `Sales this week by listing: ${s.listings.map((l, i) => `${l.name} $${by[i].value}${wins(l) ? '' : ' (lost)'}`).join('; ')}` }) },
    ];
  },
  below: () => html`<section class="panel" aria-labelledby="bz-health-h"><div class="panel-head"><h2 class="h4" id="bz-health-h">Account health</h2><span class="t-xs muted">last 30 days</span></div>
    <div class="bz-health">${HEALTH.map((h) => html`<div data-health="${h.key}"><span class="label">${h.label}</span><strong class="num">${h.value.toFixed(1)}%</strong>
      <span class="bz-meter" role="img" aria-label="${h.value}% against a ${h.target}% limit"><i style="width:${Math.min(100, (h.value / h.target) * 100)}%"></i></span><span class="t-xs muted">limit ${h.target}%</span></div>`)}</div></section>`,
  ctx,
});

function attrsDialog(l, ctx) {
  const fid = 'bz-attrs';
  const fields = l.missing.map((m) => ({ key: m.replace(/\s+/g, '_'), label: m, required: true, maxLength: 40, placeholder: ATTRS[m] }));
  ctx.openDialog({
    title: `Missing attributes: ${l.name}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">Buyers filter on these. Each one raises the quality score.</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, fields, {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Save attributes</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form'); form.querySelector('input')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, fields);
        if (!showErrors(form, validate(fields, v), fid)) return;
        const values = Object.fromEntries(l.missing.map((m) => [m, String(v[m.replace(/\s+/g, '_')]).trim()]));
        ctx.store.dispatch('listing:attrs', { id: l.id, values });
        dlg.close(); ctx.toast(`${l.name} updated`);
      });
    },
  });
}

export const listings = (ctx) => ({
  collection: 'listings',
  label: 'listing',
  labelPlural: 'listings',
  titleField: 'name',
  search: ['name', 'listing', 'id'],
  searchPlaceholder: 'Name or listing number',
  columns: [
    { key: 'name', label: 'Listing', render: (l) => html`<strong>${l.name}</strong><br><span class="t-xs muted num">${l.id} · ${l.listing}</span>` },
    { key: 'quality', label: 'Quality', align: 'r', render: (l) => html`<span class="num bz-q" data-q="${l.quality >= 90 ? 'good' : l.quality >= 80 ? 'ok' : 'low'}">${l.quality}</span>` },
    { key: 'missing', label: 'Missing', render: (l) => (l.missing.length ? l.missing.join(', ') : html`<span class="muted">—</span>`), sortValue: (l) => l.missing.length },
    { key: 'price', label: 'Price', align: 'r', render: (l) => html`<span class="num">${money(l.price)}</span>` },
    { key: 'buybox', label: 'Buy box', render: (l) => html`<span class="chip" data-tone="${wins(l) ? 'ok' : 'danger'}">${wins(l) ? 'Won' : 'Lost'}</span>`, sortValue: (l) => (wins(l) ? 1 : 0) },
  ],
  defaultSort: { key: 'quality', dir: 'asc' },
  detail: {
    title: (l) => l.name,
    fields: [
      { label: 'Listing', render: (l) => `${l.listing} (${l.id})` },
      { label: 'Quality', render: (l) => `${l.quality} of 100` },
      { label: 'Missing', render: (l) => (l.missing.length ? l.missing.join(', ') : 'Nothing') },
      { label: 'Attributes', render: (l) => (l.attrs ? Object.entries(l.attrs).map(([k, v]) => `${k}: ${v}`).join('; ') : '—') },
      { label: 'Price', render: (l) => `${money(l.price)}; lowest rival ${money(lowest(l))}; margin ${pct(margin(l), 1)}` },
    ],
    actions: [
      { label: 'Add missing attributes', primary: true, when: (l) => l.missing.length > 0, run: (l, c) => { attrsDialog(l, c); return true; } },
      { label: 'Open in Pricing', run: (l, c) => { c.navigate('pricing', l.id); return true; } },
    ],
  },
});
