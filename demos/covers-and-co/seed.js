// Covers & Co seed: tonight's book at a fictional restaurant (Linden Room), with the service clock fixed at 19:45 so
// the demo reads the same at any hour. Guests carry their visit history, preferences and notes. Achebe (20:00, two,
// anniversary) like booths and quiet corners and avoid the window; B2 suits them. M5 is held for Castellano at 20:30
// and B3 for Sousa at 21:00.
import { isoDay } from '../../assets/js/core/utils.js';

export const VENUE = 'Linden Room';
export const NOW = '19:45';
export const SECTIONS = ['Window', 'Main', 'Booths', 'Counter'];
export const TABLES = [
  { id: 'W1', seats: 2, section: 'Window', features: ['window'], col: 1, row: 1 },
  { id: 'W2', seats: 2, section: 'Window', features: ['window'], col: 2, row: 1 },
  { id: 'W3', seats: 2, section: 'Window', features: ['window'], col: 3, row: 1 },
  { id: 'M1', seats: 4, section: 'Main', features: [], col: 1, row: 2 },
  { id: 'M2', seats: 4, section: 'Main', features: [], col: 2, row: 2 },
  { id: 'M3', seats: 4, section: 'Main', features: ['near kitchen'], col: 3, row: 2 },
  { id: 'M4', seats: 4, section: 'Main', features: [], col: 1, row: 3 },
  { id: 'M5', seats: 6, section: 'Main', features: [], col: 2, row: 3 },
  { id: 'B1', seats: 4, section: 'Booths', features: ['booth'], col: 4, row: 1 },
  { id: 'B2', seats: 4, section: 'Booths', features: ['booth', 'quiet'], col: 4, row: 2 },
  { id: 'B3', seats: 4, section: 'Booths', features: ['booth'], col: 4, row: 3 },
  { id: 'C1', seats: 2, section: 'Counter', features: ['counter'], col: 3, row: 3 },
  { id: 'C2', seats: 2, section: 'Counter', features: ['counter'], col: 3, row: 4 },
];

const ago = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return isoDay(d); };
/** n past visits spread back from `from` days ago, every `gap` days, with spends around `avg`. */
const visits = (n, from, gap, avg, covers) => Array.from({ length: n }, (_, i) => ({ date: ago(from + i * gap), covers, table: '', spend: Math.round(avg * (0.85 + ((i * 37) % 30) / 100)) }));

export const seed = () => withTonight({
  now: NOW,
  guests: [
    { id: 'G-1', name: 'Ngozi Achebe', tags: ['Regular'], allergies: 'Tree nuts', likes: ['booth', 'quiet'], dislikes: ['window'], phone: '+44 7700 900412', history: visits(11, 21, 30, 128, 2),
      notes: [{ at: ago(365), by: 'Camille Durand', text: 'Anniversary every December. They asked for the corner booth last year.' }, { at: ago(21), by: 'Rafael Osei', text: 'Order the lamb, no nut crumb. Prefer still water.' }] },
    { id: 'G-2', name: 'Erik Halvorsen', tags: [], allergies: 'Shellfish', likes: ['window'], dislikes: [], phone: '+44 7700 900118', history: visits(3, 40, 60, 135, 2), notes: [{ at: ago(40), by: 'Camille Durand', text: 'Asked for a window table.' }] },
    { id: 'G-3', name: 'Samira Ibrahim', tags: [], allergies: '', likes: [], dislikes: ['near kitchen'], phone: '+44 7700 900233', history: [], notes: [] },
    { id: 'G-4', name: 'Lucia Castellano', tags: ['Regular'], allergies: '', likes: [], dislikes: [], phone: '+44 7700 900571', history: visits(6, 14, 28, 185, 6), notes: [{ at: ago(14), by: 'Rafael Osei', text: 'High chair for the youngest. Kids eat first.' }] },
    { id: 'G-5', name: 'Tomasz Wróbel', tags: [], allergies: '', likes: [], dislikes: [], phone: '+44 7700 900644', history: [], notes: [] },
    { id: 'G-6', name: 'Mei Lin Chua', tags: ['VIP', 'Regular'], allergies: 'Gluten', likes: ['booth'], dislikes: [], phone: '+44 7700 900309', history: visits(8, 10, 21, 190, 4), notes: [{ at: ago(10), by: 'Camille Durand', text: 'Wine club member. Offer the cellar list.' }] },
    { id: 'G-7', name: 'Daniel Okonkwo', tags: [], allergies: '', likes: [], dislikes: [], phone: '+44 7700 900775', history: [], notes: [] },
    { id: 'G-8', name: 'Freya Lindgren', tags: [], allergies: 'Dairy', likes: ['window'], dislikes: [], phone: '+44 7700 900826', history: [], notes: [] },
    { id: 'G-9', name: 'Ravi Menon', tags: [], allergies: '', likes: [], dislikes: [], phone: '+44 7700 900957', history: [], notes: [] },
    { id: 'G-10', name: 'Ana Sousa', tags: ['Regular'], allergies: '', likes: ['booth'], dislikes: [], phone: '+44 7700 900160', history: visits(5, 18, 25, 175, 4), notes: [] },
    { id: 'G-11', name: 'Hae-won Kim', tags: [], allergies: '', likes: [], dislikes: [], phone: '+44 7700 900287', history: [], notes: [] },
  ],
  reservations: [
    { id: 'R-1', time: '17:30', guest: 'G-11', covers: 2, status: 'Finished', table: 'W1', occasion: '', note: '', seatedAt: '17:35', spend: 138 },
    { id: 'R-2', time: '18:00', guest: 'G-8', covers: 2, status: 'Seated', table: 'W2', occasion: '', note: '', seatedAt: '18:05' },
    { id: 'R-3', time: '18:30', guest: 'G-7', covers: 4, status: 'Seated', table: 'M1', occasion: '', note: '', seatedAt: '18:35' },
    { id: 'R-4', time: '18:45', guest: 'G-6', covers: 4, status: 'Seated', table: 'B1', occasion: '', note: 'Cellar list', seatedAt: '18:50' },
    { id: 'R-5', time: '19:00', guest: 'G-2', covers: 2, status: 'Booked', table: '', occasion: '', note: 'Window, no shellfish' },
    { id: 'R-6', time: '19:30', guest: 'G-3', covers: 4, status: 'Arrived', table: '', occasion: 'Birthday', note: '' },
    { id: 'R-7', time: '20:00', guest: 'G-1', covers: 2, status: 'Booked', table: '', occasion: 'Anniversary', note: 'Regulars' },
    { id: 'R-8', time: '20:30', guest: 'G-4', covers: 6, status: 'Booked', table: 'M5', occasion: '', note: 'High chair' },
    { id: 'R-9', time: '20:45', guest: 'G-5', covers: 2, status: 'Booked', table: '', occasion: '', note: '' },
    { id: 'R-10', time: '21:00', guest: 'G-10', covers: 4, status: 'Booked', table: 'B3', occasion: '', note: '' },
    { id: 'R-11', time: '21:15', guest: 'G-9', covers: 3, status: 'Booked', table: '', occasion: '', note: '' },
  ],
  __seq: 11,
});

/** Parties already seated or finished tonight have tonight's visit on their history (spend once the bill is in). */
function withTonight(s) {
  s.reservations.filter((r) => r.status === 'Seated' || r.status === 'Finished').forEach((r) => {
    s.guests.find((g) => g.id === r.guest).history.unshift({ date: isoDay(new Date()), covers: r.covers, table: r.table, spend: r.spend ?? null, res: r.id });
  });
  return s;
}
