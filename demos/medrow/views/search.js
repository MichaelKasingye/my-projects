// Find a doctor (custom): filters, a list with live next slots, and a schematic map kept in sync with the list.
import { html, setHTML, icon, on, $, debounce } from '../../../assets/js/core/utils.js';
import { SPECIALTIES, MEMBER_PLAN, HOME } from '../seed.js';
import { inNetwork, distanceKm, openSlots, shortSlot } from '../store.js';

const WITHIN = { '3': 'Next 3 days', week: 'This week', any: 'Any time' };

export function filterDoctors(s) {
  const f = s.search;
  const limit = f.within === '3' ? 3 : f.within === 'week' ? 8 : 99;
  const q = (f.q || '').toLowerCase();
  return s.doctors
    .map((d) => ({ d, open: openSlots(d).filter((x) => (new Date(x.start) - Date.now()) / 864e5 <= limit) }))
    .filter(({ d, open }) => (!f.specialty || d.specialty === f.specialty) && (!f.network || inNetwork(d))
      && (!f.language || d.languages.includes(f.language)) && (!q || `${d.name} ${d.practice}`.toLowerCase().includes(q)) && open.length)
    .sort((a, b) => new Date(a.open[0].start) - new Date(b.open[0].start) || distanceKm(a.d) - distanceKm(b.d));
}

function mapSVG(rows, selected) {
  return html`<svg viewBox="0 0 640 480" class="mr-map" role="img" aria-label="Map of ${rows.length} doctors around ${HOME.label}; the list has the same doctors in the same order">
    <rect width="640" height="480" fill="var(--mr-land)"/>
    <path d="M0 170 C120 150 180 260 300 250 S470 150 640 190 L640 232 C500 200 430 300 300 292 S110 196 0 214 Z" fill="var(--mr-water)"/>
    <rect x="60" y="40" width="110" height="70" fill="var(--mr-park)"/><rect x="480" y="380" width="120" height="70" fill="var(--mr-park)"/>
    <g stroke="var(--mr-road)" stroke-width="7" fill="none" stroke-linecap="round">
      <path d="M40 330 L600 360"/><path d="M90 20 L210 470"/><path d="M380 10 L430 470"/><path d="M20 90 L620 60"/><path d="M500 20 L560 470"/></g>
    <g class="mr-home" transform="translate(${HOME.x} ${HOME.y})"><rect x="-7" y="-7" width="14" height="14" fill="var(--brand-text)"/><text x="12" y="5">You</text></g>
    ${rows.map(({ d }, i) => html`<g class="mr-pin" data-pin="${d.id}" data-selected="${d.id === selected}" transform="translate(${d.x} ${d.y})">
      <circle r="${d.id === selected ? 15 : 12}"/><text y="4.5" text-anchor="middle">${i + 1}</text></g>`)}
  </svg>`;
}

export function render(el, ctx) {
  const { store } = ctx;

  function draw() {
    const s = store.state;
    const f = s.search;
    const rows = filterDoctors(s);
    const langs = [...new Set(s.doctors.flatMap((d) => d.languages))].sort();
    const focusKey = document.activeElement?.dataset?.f;
    setHTML(el, html`<div class="mr-split">
      <section class="mr-list" aria-labelledby="mr-res-h">
        <form class="mr-filters" data-filters role="search" aria-label="Doctor search">
          <div class="field"><label class="label" for="mr-spec">Specialty</label>
            <select class="select" id="mr-spec" data-f="specialty"><option value="">Any specialty</option>${SPECIALTIES.map((x) => html`<option ${f.specialty === x ? html`selected` : ''}>${x}</option>`)}</select></div>
          <div class="field"><label class="label" for="mr-within">Available</label>
            <select class="select" id="mr-within" data-f="within">${Object.entries(WITHIN).map(([k, v]) => html`<option value="${k}" ${f.within === k ? html`selected` : ''}>${v}</option>`)}</select></div>
          <div class="field"><label class="label" for="mr-lang">Language</label>
            <select class="select" id="mr-lang" data-f="language"><option value="">Any</option>${langs.map((x) => html`<option ${f.language === x ? html`selected` : ''}>${x}</option>`)}</select></div>
          <div class="field"><label class="label" for="mr-q">Name or practice</label>
            <input class="input" id="mr-q" type="search" data-f="q" value="${f.q}" placeholder="e.g. Varga"></div>
          <label class="check mr-net"><input type="checkbox" data-f="network" ${f.network ? html`checked` : ''}> Only doctors who take my plan (${MEMBER_PLAN})</label>
        </form>
        <h2 class="mr-count" id="mr-res-h" aria-live="polite" data-count><strong>${rows.length}</strong> ${rows.length === 1 ? 'doctor' : 'doctors'} with open slots${f.specialty ? html` · ${f.specialty}` : ''}</h2>
        ${rows.length ? html`<ol class="mr-results" data-results>${rows.map(({ d, open }, i) => html`<li class="mr-doc" data-doc="${d.id}" data-selected="${d.id === s.selected}">
          <span class="mr-no" aria-hidden="true">${i + 1}</span>
          <div class="mr-doc-main">
            <h3><a href="#/doctor/${d.id}" data-open="${d.id}">${d.name}</a></h3>
            <p class="t-sm muted">${d.specialty} · ${d.practice}</p>
            <p class="t-sm"><span class="num">${distanceKm(d)} km</span> · ${d.rating} (${d.reviews}) · ${d.languages.join(', ')}
              · ${inNetwork(d) ? html`<span class="chip" data-tone="ok">In network</span>` : html`<span class="chip" data-tone="warn">Out of network</span>`}</p>
            <div class="mr-slots" aria-label="Next open slots with ${d.name}">${open.slice(0, 4).map((x) => html`<a class="mr-slot" href="#/doctor/${d.id}?slot=${x.id}" data-slot-link="${x.id}">${shortSlot(x.start)}</a>`)}
              ${open.length > 4 ? html`<span class="t-xs muted">+${open.length - 4} more</span>` : ''}</div>
          </div></li>`)}</ol>`
        : html`<div class="empty"><strong>No doctors match</strong>Widen the time window or <button type="button" class="link-btn" data-clear>clear the filters</button>.</div>`}
      </section>
      <div class="mr-mapwrap" data-map>${mapSVG(rows, s.selected)}
        <p class="t-xs muted mr-maplegend">Schematic map · numbers match the list · distances from ${HOME.label}</p></div>
    </div>`);
    if (focusKey) el.querySelector(`[data-f="${focusKey}"]`)?.focus();
  }

  const set = (patch) => store.dispatch('search:set', patch);
  const offs = [
    on(el, 'change', 'select[data-f]', (e, i) => set({ [i.dataset.f]: i.value })),
    on(el, 'change', 'input[type="checkbox"][data-f]', (e, i) => set({ [i.dataset.f]: i.checked })),
    on(el, 'input', 'input[type="search"][data-f]', debounce((e) => {
      const i = e.target; const pos = i.selectionStart; set({ q: i.value });
      const n = $('[data-f="q"]', el); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
    }, 200)),
    on(el, 'submit', '[data-filters]', (e) => e.preventDefault()),
    on(el, 'click', '[data-clear]', () => set({ specialty: '', network: false, within: 'any', language: '', q: '' })),
    on(el, 'click', '[data-open], [data-slot-link]', (e, a) => { const id = a.closest('[data-doc]').dataset.doc; store.dispatch('doctor:open', { id }); }),
    on(el, 'click', '[data-pin]', (e, g) => {
      store.dispatch('doctor:open', { id: g.dataset.pin });
      el.querySelector(`[data-doc="${g.dataset.pin}"] a`)?.focus();
    }),
    on(el, 'mouseover', '[data-doc]', (e, li) => {
      el.querySelectorAll('[data-pin]').forEach((p) => p.classList.toggle('is-hover', p.dataset.pin === li.dataset.doc));
    }),
    store.subscribe((st, ev) => { if (ev !== 'doctor:open') draw(); }),
  ];
  draw();
  return () => offs.forEach((f) => f());
}
