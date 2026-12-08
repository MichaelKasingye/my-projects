// Snaglist module configs: Plan (inspection) pins snags on each level's drawing; Snags (records-workspace) lists them all
// with trade, age and status. Subcontractors see only their own trade's snags.
import { html, fmt } from '../../../assets/js/core/utils.js';
import { STATUSES, TONES, LEVELS, TRADES, MY_TRADE, ROOMS, isSub, locate, levelNo, tradeOf, ageDays } from '../store.js';
import { spot } from '../seed.js';
import { planDrawing, statusesFor, setStatus, assignDialog } from './shared.js';

const mine = (x, ctx) => !isSub(ctx) || x.trade === MY_TRADE;
const tradeCell = (x) => (x.trade ? html`${x.trade}<br><span class="t-xs muted">${tradeOf(x.trade).company}</span>` : html`<span class="sn-unassigned">Unassigned</span>`);

export const plan = (ctx) => ({
  collection: 'snags',
  levels: LEVELS,
  width: 800,
  height: 500,
  plan: (level) => planDrawing(level),
  ariaLabel: 'Floor plan with snag pins',
  addLabel: 'Pin a snag',
  addTitle: 'New snag',
  listTitle: isSub(ctx) ? `${MY_TRADE} snags on this level` : 'Snags on this level',
  prefix: 'S',
  label: 'snag',
  statuses: STATUSES,
  tones: TONES,
  filterFn: mine,
  fields: [
    { key: 'title', label: 'What is wrong', required: true, maxLength: 80, placeholder: 'For example, door rubs on the floor' },
    { key: 'where', label: 'Exactly where', maxLength: 60, placeholder: 'For example, bedroom 2 door' },
    { key: 'priority', label: 'Priority', type: 'select', required: true, options: ['Normal', 'High', 'Low'] },
  ],
  defaults: () => ({ priority: 'Normal' }),
  places: (level) => [...ROOMS.flatMap((r) => [['living', 'living room'], ['bed', 'bedroom'], ['bath', 'bathroom'], ['hall', 'entrance hall']].map(([k, n]) => { const [x, y] = spot(r.n, k); return { label: `Apt ${levelNo(level)}.${r.n}, ${n}`, x, y }; })),
    { label: `Level ${levelNo(level)} corridor`, x: spot('corr', '', 0)[0], y: 250 }, { label: 'Stair core', x: 720, y: 120 }],
  placeLabel: 'Flat and room',
  placeError: (x, y, level) => (locate(level, x, y) === 'Outside the building line' ? 'That spot is outside the building line. Pin snags inside a flat, the corridor or the stair core.' : ''),
  build: (rec, c) => ({ ...rec, location: locate(rec.level, rec.x, rec.y), trade: isSub(c) ? MY_TRADE : '', by: isSub(c) ? tradeOf(MY_TRADE).contact : 'Olusegun Bello', fixedAt: '', verifiedAt: '' }),
  log: (rec) => `${rec.title} pinned in ${rec.location}`,
  toast: (rec) => `Snag pinned in ${rec.location}${rec.trade ? '' : '. Assign it to a trade.'}`,
  pinLabel: (p, i) => `Pin ${i + 1}: ${p.title}, ${p.location}, ${p.status}${p.trade ? `, ${p.trade}` : ', unassigned'}`,
  detailFields: [
    { key: 'location', label: 'Location', render: (p) => html`${p.location}${p.where ? html`<br><span class="t-xs muted">${p.where}</span>` : ''}` },
    { key: 'trade', label: 'Trade', render: tradeCell },
    { key: 'priority', label: 'Priority' },
    { key: 'at', label: 'Raised', render: (p) => `${fmt.dateShort(p.at)} by ${p.by}` },
    { key: 'rejected', label: 'Last fix rejected', render: (p) => p.rejected || '—' },
  ],
  statusesFor,
  setStatus,
  actions: [
    { label: 'Assign trade', primary: true, when: (p, c) => !isSub(c) && !p.trade, run: assignDialog },
    { label: 'Reassign', when: (p, c) => !isSub(c) && p.trade && p.status === 'Open', run: assignDialog },
  ],
  ctx,
});

export const snags = (ctx) => ({
  collection: 'snags',
  label: 'snag',
  labelPlural: 'snags',
  titleField: 'id',
  filterFn: mine,
  search: ['id', 'title', 'location', 'where', 'trade'],
  searchPlaceholder: 'Ref, defect, flat or trade',
  caption: 'Snags with location, trade and status',
  columns: [
    { key: 'id', label: 'Ref', render: (x) => html`<span class="num"><strong>${x.id}</strong></span>` },
    { key: 'title', label: 'Defect', render: (x) => html`<div>${x.title}${x.where ? html`<br><span class="t-xs muted">${x.where}</span>` : ''}</div>`, sortable: false },
    { key: 'location', label: 'Location', sortValue: (x) => `${x.level}${x.location}` },
    { key: 'trade', label: 'Trade', render: tradeCell, sortValue: (x) => x.trade || 'zz' },
    { key: 'priority', label: 'Priority', render: (x) => html`<span class="sn-pri" data-p="${x.priority}">${x.priority}</span>`, sortValue: (x) => ['High', 'Normal', 'Low'].indexOf(x.priority) },
    { key: 'age', label: 'Age', align: 'r', render: (x) => html`<span class="num">${x.status === 'Verified' ? '—' : `${ageDays(x)} d`}</span>`, sortValue: (x) => (x.status === 'Verified' ? -1 : ageDays(x)) },
    { key: 'status', label: 'Status' },
  ],
  status: { key: 'status', tones: TONES },
  filters: [{ key: 'level', label: 'Level', options: LEVELS }, { key: 'trade', label: 'Trade', options: TRADES.map((t) => t.name) }, { key: 'status', label: 'Status', options: STATUSES }],
  defaultSort: { key: 'age', dir: 'desc' },
  detail: {
    title: (x) => `${x.id} · ${x.title}`,
    fields: [
      { label: 'Location', render: (x) => html`${x.location}${x.where ? `, ${x.where}` : ''} · <a href="#/plan/${x.id}">Show on plan</a>` },
      { label: 'Trade', render: tradeCell },
      { label: 'Priority', render: (x) => x.priority },
      { label: 'Raised', render: (x) => `${fmt.dateShort(x.at)} by ${x.by}` },
      { label: 'Fixed', render: (x) => (x.fixedAt ? fmt.dateShort(x.fixedAt) : '—') },
      { label: 'Verified', render: (x) => (x.verifiedAt ? fmt.dateShort(x.verifiedAt) : '—') },
      { label: 'Last fix rejected', render: (x) => x.rejected || '—' },
    ],
    actions: [
      { label: 'Assign trade', primary: true, when: (x, c) => !isSub(c) && !x.trade, run: (x, c) => { assignDialog(x, c); } },
      { label: 'Mark fixed', primary: true, when: (x, c) => statusesFor(x, c).includes('Fixed'), run: (x, c) => setStatus(x, 'Fixed', c) },
      { label: 'Verify', primary: true, when: (x, c) => statusesFor(x, c).includes('Verified'), run: (x, c) => setStatus(x, 'Verified', c) },
      { label: 'Reject fix', when: (x, c) => x.status === 'Fixed' && statusesFor(x, c).includes('Open'), run: (x, c) => { setStatus(x, 'Open', c); } },
      { label: 'Reopen', when: (x, c) => x.status === 'Verified' && statusesFor(x, c).includes('Open'), run: (x, c) => { setStatus(x, 'Open', c); } },
    ],
  },
});
