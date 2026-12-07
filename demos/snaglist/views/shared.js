// Snaglist shared pieces: the floor plan drawing, the trade assignment dialog, and the status rules each persona follows.
import { html } from '../../../assets/js/core/utils.js';
import { renderFields, readForm, validate, showErrors } from '../../../assets/js/core/form-validation.js';
import { ROOMS, TRADES, MY_TRADE, isSub, levelNo, tradeOf } from '../store.js';

/** One level's plan in an 800 x 500 drawing: walls, flats with numbers, partitions, corridor, stair and lift core. */
export function planDrawing(level) {
  const n = levelNo(level);
  return html`<g class="sn-plan" aria-hidden="true">
    <rect class="sn-floor" x="40" y="40" width="720" height="420"/>
    <rect class="sn-corridor" x="40" y="220" width="640" height="60"/>
    <text class="sn-label sn-muted" x="360" y="255" text-anchor="middle">Corridor</text>
    ${ROOMS.map((r) => {
      const north = r.y < 220;
      const px = r.x + r.w * 0.55;
      return html`<g>
        <rect class="sn-wall" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>
        <line class="sn-part" x1="${px}" y1="${r.y}" x2="${px}" y2="${r.y + r.h}"/>
        <rect class="sn-bath" x="${px}" y="${north ? r.y + r.h - 70 : r.y}" width="${r.x + r.w - px}" height="70"/>
        <rect class="sn-door" x="${r.x + 18}" y="${north ? r.y + r.h - 3 : r.y - 3}" width="34" height="6"/>
        <text class="sn-label" x="${r.x + 14}" y="${north ? r.y + 26 : r.y + r.h - 14}">${n}.${r.n}</text>
        <text class="sn-label sn-muted sn-small" x="${(r.x + px) / 2}" y="${r.y + r.h / 2}" text-anchor="middle">Living</text>
        <text class="sn-label sn-muted sn-small" x="${(px + r.x + r.w) / 2}" y="${north ? r.y + 50 : r.y + r.h - 40}" text-anchor="middle">Bedroom</text>
        <text class="sn-label sn-muted sn-small" x="${(px + r.x + r.w) / 2}" y="${north ? r.y + r.h - 30 : r.y + 40}" text-anchor="middle">Bath</text></g>`;
    })}
    <rect class="sn-wall" x="680" y="40" width="80" height="420"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => html`<line class="sn-part" x1="690" x2="750" y1="${90 + i * 18}" y2="${90 + i * 18}"/>`)}
    <rect class="sn-wall" x="690" y="330" width="60" height="60"/>
    <text class="sn-label sn-muted sn-small" x="720" y="72" text-anchor="middle">Stair</text>
    <text class="sn-label sn-muted sn-small" x="720" y="365" text-anchor="middle">Lift</text>
    <rect class="sn-outline" x="40" y="40" width="720" height="420"/>
    <text class="sn-label" x="40" y="26">${level} · general arrangement</text>
  </g>`;
}

/** Which statuses this user may set on a snag. Subcontractors mark their own open snags fixed; the site manager verifies or rejects. */
export function statusesFor(x, ctx) {
  if (isSub(ctx)) return x.trade === MY_TRADE && x.status === 'Open' ? ['Fixed'] : [];
  if (x.status === 'Open') return x.trade ? ['Fixed'] : [];
  if (x.status === 'Fixed') return ['Open', 'Verified'];
  return ['Open'];
}

/** Change status; a site manager sending a snag back to Open must give the trade a reason. */
export function setStatus(x, status, ctx) {
  if (!statusesFor(x, ctx).includes(status)) return;
  if (status !== 'Open') {
    ctx.store.dispatch('snag:status', { id: x.id, status });
    ctx.toast(`${x.id} marked ${status.toLowerCase()}`);
    return;
  }
  const fid = 'sn-reject';
  const f = [{ key: 'reason', label: 'What is still wrong', type: 'textarea', required: true, maxLength: 200, hint: `${x.trade ? tradeOf(x.trade).company : 'The trade'} sees this with the snag.` }];
  ctx.openDialog({
    title: `Reject the fix on ${x.id}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${x.title}, ${x.location}</p><div style="display:grid;gap:.9rem">${renderFields(fid, f, {})}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Reopen snag</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('textarea')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        if (!showErrors(form, validate(f, v), fid)) return;
        ctx.store.dispatch('snag:status', { id: x.id, status: 'Open', reason: v.reason.trim() });
        dlg.close();
        ctx.toast(`${x.id} reopened`);
      });
    },
  });
}

/** Assign or reassign the trade responsible for a snag. Site manager only. */
export function assignDialog(x, ctx) {
  const fid = 'sn-assign';
  const f = [{ key: 'trade', label: 'Trade', type: 'select', required: true, options: [{ value: '', label: 'Choose a trade' }, ...TRADES.map((t) => ({ value: t.name, label: `${t.name}, ${t.company}` }))] }];
  ctx.openDialog({
    title: `${x.trade ? 'Reassign' : 'Assign'} ${x.id}`,
    body: html`<form id="${fid}" novalidate><div class="disclaimer" data-error-summary tabindex="-1" hidden style="margin-bottom:1rem"></div>
      <p class="t-sm" style="margin-bottom:1rem">${x.title}, ${x.location}${x.where ? `, ${x.where}` : ''}</p>
      <div style="display:grid;gap:.9rem">${renderFields(fid, f, { trade: x.trade })}</div></form>`,
    actions: html`<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="${fid}">Assign</button>`,
    onMount: (dlg) => {
      const form = dlg.querySelector('form');
      form.querySelector('select')?.focus();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = readForm(form, f);
        if (!showErrors(form, validate(f, v), fid)) return;
        if (v.trade !== x.trade) ctx.store.dispatch('snag:assign', { id: x.id, trade: v.trade });
        dlg.close();
        ctx.toast(`${x.id} assigned to ${v.trade}`);
      });
    },
  });
}
