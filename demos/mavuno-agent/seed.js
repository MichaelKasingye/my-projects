// Mavuno Agent: one field agent's book in fictional villages: today's visits, enrolled farmers on input-credit packages,
// and the instalments they repay by simulated mobile money. Amounts in Kenyan shillings.
import { day } from '../../assets/js/core/seed.js';

/** Input-credit packages. price includes the 10% service fee; deposit is due at enrolment, then four monthly instalments. */
export const PACKAGES = [
  { id: 'maize-half', name: 'Maize, half acre', crop: 'Maize', acres: 0.5, items: ['5 kg hybrid maize seed', '25 kg DAP planting fertiliser', '25 kg CAN top dressing'], price: 4200 },
  { id: 'maize-1', name: 'Maize, 1 acre', crop: 'Maize', acres: 1, items: ['10 kg hybrid maize seed', '50 kg DAP planting fertiliser', '50 kg CAN top dressing'], price: 7800 },
  { id: 'beans-1', name: 'Beans, 1 acre', crop: 'Beans', acres: 1, items: ['15 kg bean seed', '50 kg NPK planting fertiliser', '1 l foliar feed'], price: 5600 },
  { id: 'maize-2', name: 'Maize, 2 acres', crop: 'Maize', acres: 2, items: ['20 kg hybrid maize seed', '100 kg DAP planting fertiliser', '100 kg CAN top dressing', '1 tarpaulin for drying'], price: 15200 },
];
export const VILLAGES = ['Shinyalu', 'Ileho', 'Murhanda', 'Khayega', 'Lirhembe'];
export const GROUPS = ['Shinyalu Women Farmers', 'Ileho Youth Group', 'Murhanda Self-Help', 'Khayega Upendo', 'No group'];

const F = (id, name, phone, village, group, acres, bags, pkg, enrolled, paid, status = 'Active') => ({ id, name, phone, village, group, acres, bags, pkg, enrolled, paid, status });

export function seed() {
  const farmers = [
    F('MV-2301', 'Mary Akinyi', '0712 448 210', 'Shinyalu', 'Shinyalu Women Farmers', 1, 14, 'maize-1', day(-92), 4), // deposit + 3 instalments
    F('MV-2302', 'Peter Wekesa', '0723 905 118', 'Ileho', 'Ileho Youth Group', 2, 26, 'maize-2', day(-88), 3),
    F('MV-2303', 'Rose Nanjala', '0701 336 472', 'Murhanda', 'Murhanda Self-Help', 0.5, 6, 'maize-half', day(-61), 3),
    F('MV-2304', 'John Shikuku', '0734 210 655', 'Khayega', 'Khayega Upendo', 1, 9, 'beans-1', day(-42), 1), // instalment 1 overdue
    F('MV-2305', 'Agnes Muhonja', '0745 772 031', 'Lirhembe', 'No group', 1, 12, 'maize-1', day(-34), 2),
    F('MV-2306', 'Daniel Ambani', '0710 908 334', 'Shinyalu', 'Shinyalu Women Farmers', 0.5, 5, 'maize-half', day(-33), 1),
    F('MV-2307', 'Lilian Atieno', '0722 651 980', 'Ileho', 'Ileho Youth Group', 1, 11, 'maize-1', day(-3), 1, 'Awaiting delivery'),
    F('MV-2308', 'Moses Lumbasi', '0798 113 640', 'Murhanda', 'Murhanda Self-Help', 1, 10, 'beans-1', day(-2), 1, 'Awaiting delivery'),
  ];
  return {
    agent: { name: 'Brian Otieno', area: 'Kakamega, Shinyalu ward' },
    farmers,
    instalments: [], // built in the store's seed wrapper from each farmer's package
    visits: [
      { id: 'VS-1', kind: 'Enrolment', time: day(0, 9, 30), who: 'Wanjiku Mwangi', village: 'Shinyalu', note: 'New farmer. Referred by Mary Akinyi. 1 acre, maize.', phone: '0717 204 663', status: 'Planned' },
      { id: 'VS-2', kind: 'Delivery', time: day(0, 11, 0), who: 'Lilian Atieno', farmer: 'MV-2307', village: 'Ileho', note: 'Maize, 1 acre package', status: 'Planned' },
      { id: 'VS-3', kind: 'Repayment follow-up', time: day(0, 13, 30), who: 'John Shikuku', farmer: 'MV-2304', village: 'Khayega', note: 'First instalment 12 days late', status: 'Planned' },
      { id: 'VS-4', kind: 'Delivery', time: day(0, 15, 0), who: 'Moses Lumbasi', farmer: 'MV-2308', village: 'Murhanda', note: 'Beans, 1 acre package', status: 'Planned' },
    ],
    draft: null,
    __seq: 2308,
  };
}
