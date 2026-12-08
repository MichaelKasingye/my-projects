// Porchlight shared pieces: the schematic street map, a floor plan sketch drawn from the home's rooms, and the viewing
// request dialog used from the map, the listing and Saved homes.
import { html, fmt, isoDay } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { STREETS, PARK, SCHOOL, AGENT, listingOf, savedOf } from '../store.js';

export function streetMap() {
  return html`<g class="pc-map" aria-hidden="true">
    <rect class="pc-land" x="0" y="0" width="800" height="480"/>
    <path class="pc-river" d="M0,450 C180,430 300,470 480,446 C620,428 700,462 800,440 L800,480 L0,480 Z"/>
    <rect class="pc-park" x="${PARK.x}" y="${PARK.y}" width="${PARK.w}" height="${PARK.h}" rx="6"/>
    <text class="pc-place" x="${PARK.x + PARK.w / 2}" y="${PARK.y + PARK.h / 2 + 4}" text-anchor="middle">${PARK.name}</text>
    <rect class="pc-school" x="${SCHOOL.x}" y="${SCHOOL.y}" width="${SCHOOL.w}" height="${SCHOOL.h}" rx="4"/>
    <text class="pc-place" x="${SCHOOL.x + SCHOOL.w / 2}" y="${SCHOOL.y + SCHOOL.h / 2 + 4}" text-anchor="middle">School</text>
    ${STREETS.map((s) => (s.y !== undefined
      ? html`<line class="pc-street" x1="20" x2="780" y1="${s.y}" y2="${s.y}"/><text class="pc-sname" x="26" y="${s.y - 5}">${s.name}</text>`
      : html`<line class="pc-street" x1="${s.x}" x2="${s.x}" y1="30" y2="430"/><text class="pc-sname" x="${s.x + 5}" y="44">${s.name}</text>`))}
    <text class="pc-place" x="760" y="470" text-anchor="end">Halbrook river</text>
  </g>`;
}

/** A schematic floor plan: living and kitchen across the front, bedrooms and a bathroom behind. Not to scale. */
export function floorPlan(l) {
  const W = 300; const H = 180;
  const beds = Array.from({ length: l.beds }, (_, i) => `Bed ${i + 1}`);
  const back = [...beds, ...Array.from({ length: Math.ceil(l.baths) }, (_, i) => (i === 0 ? 'Bath' : 'Bath 2'))].slice(0, 6);
  const bw = W / back.length;
  return html`<svg class="pc-plan" viewBox="-4 -4 ${W + 8} ${H + 8}" role="img" aria-label="Floor plan sketch of ${l.address}: living room, kitchen, ${l.beds} ${l.beds === 1 ? 'bedroom' : 'bedrooms'}, ${l.baths} ${l.baths === 1 ? 'bathroom' : 'bathrooms'}. Not to scale.">
    <rect class="pc-wall" x="0" y="0" width="${W}" height="${H}"/>
    <line class="pc-part" x1="0" x2="${W}" y1="${H * 0.55}" y2="${H * 0.55}"/>
    <line class="pc-part" x1="${W * 0.6}" x2="${W * 0.6}" y1="${H * 0.55}" y2="${H}"/>
    <text class="pc-room" x="${W * 0.3}" y="${H * 0.8}" text-anchor="middle">Living</text>
    <text class="pc-room" x="${W * 0.8}" y="${H * 0.8}" text-anchor="middle">Kitchen</text>
    ${back.map((r, i) => html`${i ? html`<line class="pc-part" x1="${i * bw}" x2="${i * bw}" y1="0" y2="${H * 0.55}"/>` : ''}<text class="pc-room" x="${i * bw + bw / 2}" y="${H * 0.3}" text-anchor="middle">${r}</text>`)}
    <rect class="pc-door" x="${W * 0.25}" y="${H - 3}" width="26" height="6"/>
  </svg>`;
}

const SLOTS = ['10:00', '11:30', '14:00', '16:30'];
export function viewingDialog(id, ctx) {
  const l = listingOf(id);
  const fid = 'pc-view';
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
  const f = [
    { key: 'date', label: 'Day', type: 'select', required: true, options: [{ value: '', label: 'Choose a day' }, ...days.map((d) => ({ value: isoDay(d), label: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }) }))] },
    { key: 'time', label: 'Time', type: 'select', required: true, options: [{ value: '', label: 'Choose a time' }, ...SLOTS] },
    { key: 'note', label: `Message to ${AGENT.name}`, type: 'textarea', maxLength: 240, placeholder: 'Anything to know before you visit' },
  ];
  const had = savedOf(ctx.store.state, id)?.viewing;
  ctx.openDialog({
    title: `Request a viewing: ${l.address}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${AGENT.name} at ${AGENT.office} confirms the time. ${had ? `This replaces your request for ${fmt.dateShort(`${had.date}T12:00`)} at ${had.time}.` : 'The home is added to your saved homes.'}</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, had ? { date: had.date, time: had.time } : {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Request viewing</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('select')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        if (!showErrors(form, validate(f, v), fid)) return;
        ctx.store.dispatch('viewing:book', { id, date: v.date, time: v.time, note: v.note.trim() });
        dlg.close();
        ctx.toast(`Viewing requested for ${fmt.dateShort(`${v.date}T12:00`)} at ${v.time}`);
      });
    },
  });
}

/** Remove a saved home; when a viewing is requested, confirm first because the request is withdrawn too (Batch 3 review). */
export async function unsave(id, ctx) {
  const l = listingOf(id); const v = savedOf(ctx.store.state, id)?.viewing;
  if (v && !(await ctx.confirmDialog(`Remove ${l.address}?`, `Your viewing request for ${fmt.date(`${v.date}T12:00`)} at ${v.time} is withdrawn as well.`, 'Remove and withdraw'))) return false;
  ctx.store.dispatch('home:unsave', { id });
  ctx.toast(`${l.address} removed from saved homes${v ? '; viewing request withdrawn' : ''}`);
  return true;
}
