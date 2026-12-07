// Solstice Site: one fictional practice's early design for Canal Wharf, a 96 x 72 m site between Harbour Road (north)
// and the canal (south). A working massing of four blocks round a courtyard, and saved options A, B and D. Deterministic.
// Block B is the canal block on the south side: raising it buys canal-view floor area but shades the courtyard.
import { day } from '../../assets/js/core/seed.js';

export const PROJECT = { name: 'Canal Wharf', client: 'Kanalhus Developments', brief: 'About 14,000 m² of homes around a shared courtyard', practice: 'Sørensen Lund Architects' };

const block = (id, name, x, y, w, d, storeys) => ({ id, type: 'block', name, x, y, w, d, storeys });
export const BASE = () => [
  block('A', 'Block A, road bar', 6, 4, 84, 12, 7),
  block('B', 'Block B, canal block', 24, 56, 48, 12, 5),
  block('C', 'Block C, west wing', 6, 16, 12, 40, 5),
  block('D', 'Block D, east wing', 78, 16, 12, 36, 4),
];

export function seed() {
  const optA = BASE();
  const optB = BASE().map((b) => (b.id === 'A' ? { ...b, storeys: 9 } : b.id === 'D' ? { ...b, storeys: 6 } : b));
  const optD = [
    block('A', 'Block A, road bar', 6, 4, 84, 12, 6),
    block('C', 'Block C, west wing', 6, 16, 12, 40, 5),
    block('T', 'Tower T, canal corner', 68, 48, 20, 20, 12),
  ];
  return {
    massings: [{ id: 'M1', name: 'Canal Wharf, working massing', steps: BASE() }],
    options: [
      { id: 'OPT-A', name: 'Option A', title: 'Perimeter block, 7-5-5-4 storeys', blocks: optA, status: 'Shortlisted', savedAt: day(-9, 11), by: 'Hanne Sørensen', note: 'Baseline from the feasibility study. Gaps at the south corners let sun into the courtyard.' },
      { id: 'OPT-B', name: 'Option B', title: 'Taller road bar and east wing, 9-5-5-6', blocks: optB, status: 'Draft', savedAt: day(-6, 15), by: 'Hanne Sørensen', note: 'More floor area where the views are worst; the road bar shields the courtyard from traffic noise.' },
      { id: 'OPT-D', name: 'Option D', title: 'Canal tower, 12 storeys', blocks: optD, status: 'Rejected', savedAt: day(-3, 10), by: 'Mikkel Lund', note: 'Planning officer flagged the tower height at pre-application.' },
    ],
    lastRun: null,
  };
}
