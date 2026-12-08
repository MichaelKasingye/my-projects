// Dinewell seed: eight fictional restaurants in one city, each with real tables, and the reservation book for the
// coming week. Saturday is busy: for six people around 19:30 some places have a table, Verdure is full, and two have
// no table that size. The diner, Oskar, has a booking tomorrow whose reminder has gone out.
import { isoDay } from '../../assets/js/core/utils.js';

const dayFrom = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
/** Next Saturday after today (a week today if today is Saturday). */
export const saturday = () => { const d = new Date(); d.setDate(d.getDate() + (((6 - d.getDay()) + 7) % 7 || 7)); return isoDay(d); };

const tables = (id, sizes) => Object.entries(sizes).flatMap(([seats, n]) => Array.from({ length: n }, (_, i) => ({ id: `${id}-${seats}-${i + 1}`, seats: Number(seats) })));

export const RESTAURANTS = [
  { id: 'casa-lumbre', name: 'Casa Lumbre', cuisine: 'Spanish', area: 'Old Town', price: '$$', hue: 14, open: '17:30', last: '21:30', step: 30, tables: tables('casa-lumbre', { 2: 4, 4: 4, 6: 2, 8: 1 }),
    blurb: 'Wood-fired plates and sherry in a long room off the old market.', dishes: ['Charred leeks, romesco', 'Clams with white beans', 'Basque cheesecake'] },
  { id: 'kin-ramen', name: 'Kin Ramen', cuisine: 'Japanese', area: 'Docklands', price: '$', hue: 352, open: '17:30', last: '21:45', step: 15, tables: tables('kin-ramen', { 2: 6, 4: 3, 6: 1 }),
    blurb: 'Tonkotsu and shoyu ramen with a counter that looks into the kitchen.', dishes: ['Black garlic tonkotsu', 'Shoyu with smoked egg', 'Yuzu soft serve'] },
  { id: 'verdure', name: 'Verdure', cuisine: 'Vegetarian', area: 'Market Sq', price: '$$', hue: 110, open: '17:30', last: '21:30', step: 15, tables: tables('verdure', { 2: 4, 4: 4, 6: 1 }),
    blurb: 'A vegetable-led menu that changes with the market every week.', dishes: ['Roast squash, brown butter', 'Mushroom and barley risotto', 'Pear and almond tart'] },
  { id: 'salt-house', name: 'The Salt House', cuisine: 'Seafood', area: 'Harbour', price: '$$$', hue: 200, open: '18:00', last: '21:30', step: 30, tables: tables('salt-house', { 2: 3, 4: 4, 6: 1, 8: 1 }),
    blurb: 'Day-boat fish and oysters on the harbour wall.', dishes: ['Oysters, shallot vinegar', 'Whole grilled bream', 'Brown bread ice cream'] },
  { id: 'lantern-house', name: 'Lantern House', cuisine: 'Chinese', area: 'Docklands', price: '$$', hue: 40, open: '17:30', last: '21:30', step: 15, tables: tables('lantern-house', { 4: 3, 6: 2, 10: 1 }),
    blurb: 'Cantonese roast meats and dim sum, made for sharing at round tables.', dishes: ['Char siu', 'Salt and pepper squid', 'Egg custard tarts'] },
  { id: 'tandoor-row', name: 'Tandoor Row', cuisine: 'Indian', area: 'Harbour', price: '$', hue: 28, open: '17:30', last: '21:30', step: 30, tables: tables('tandoor-row', { 2: 4, 4: 4, 6: 2 }),
    blurb: 'Clay-oven breads and grills from a family kitchen.', dishes: ['Tandoori chicken', 'Dal makhani', 'Garlic naan'] },
  { id: 'osteria-nove', name: 'Osteria Nove', cuisine: 'Italian', area: 'Old Town', price: '$$', hue: 0, open: '18:00', last: '21:30', step: 30, tables: tables('osteria-nove', { 2: 5, 4: 5 }),
    blurb: 'Fresh pasta rolled each afternoon in a small Old Town room.', dishes: ['Tagliatelle al ragù', 'Cacio e pepe', 'Tiramisu'] },
  { id: 'bistro-carmine', name: 'Bistro Carmine', cuisine: 'French', area: 'Market Sq', price: '$$$', hue: 330, open: '18:00', last: '21:00', step: 30, tables: tables('bistro-carmine', { 2: 6, 4: 2 }),
    blurb: 'Classic bistro cooking with a short, careful wine list.', dishes: ['Onion soup', 'Steak frites', 'Crème caramel'] },
];

export const seed = () => {
  const sat = saturday();
  const other = (r, table, date, time, party) => ({ id: '', r, table, date, time, party, mine: false, status: 'Upcoming' });
  return {
    search: { date: dayFrom(0), party: 2, time: '19:30', area: '', cuisine: '' },
    favourites: ['salt-house', 'kin-ramen'],
    /** A copy for the Favourites catalogue; availability always reads RESTAURANTS. */
    restaurants: RESTAURANTS.map(({ tables: _t, ...r }) => r),
    reservations: [
      // Saturday, other diners
      other('casa-lumbre', 'casa-lumbre-8-1', sat, '18:00', 7), other('casa-lumbre', 'casa-lumbre-8-1', sat, '20:00', 8),
      other('casa-lumbre', 'casa-lumbre-6-1', sat, '17:30', 6), other('casa-lumbre', 'casa-lumbre-6-1', sat, '21:30', 5),
      other('casa-lumbre', 'casa-lumbre-6-2', sat, '17:30', 4), other('casa-lumbre', 'casa-lumbre-6-2', sat, '21:00', 6),
      other('kin-ramen', 'kin-ramen-6-1', sat, '18:00', 6),
      other('verdure', 'verdure-6-1', sat, '19:00', 6),
      other('salt-house', 'salt-house-6-1', sat, '19:00', 6), other('salt-house', 'salt-house-8-1', sat, '18:00', 8),
      other('lantern-house', 'lantern-house-6-1', sat, '19:15', 6), other('lantern-house', 'lantern-house-6-2', sat, '18:30', 5),
      other('osteria-nove', 'osteria-nove-4-1', sat, '19:30', 4), other('bistro-carmine', 'bistro-carmine-2-1', sat, '19:30', 2),
      // tomorrow
      other('verdure', 'verdure-2-2', dayFrom(1), '19:00', 2),
      // Oskar's own
      { id: 'B-101', r: 'verdure', table: 'verdure-2-1', date: dayFrom(1), time: '19:00', party: 2, mine: true, status: 'Upcoming', name: 'Oskar Nilsson', phone: '+46 70 555 0142', occasion: 'Anniversary', requests: 'A quiet table if possible.', reminderSent: true, confirmed: false },
      { id: 'B-098', r: 'salt-house', table: 'salt-house-4-1', date: dayFrom(-6), time: '20:00', party: 4, mine: true, status: 'Completed', name: 'Oskar Nilsson', phone: '+46 70 555 0142', occasion: '', requests: '', reminderSent: true, confirmed: true },
      { id: 'B-095', r: 'kin-ramen', table: 'kin-ramen-2-1', date: dayFrom(-12), time: '19:15', party: 2, mine: true, status: 'Cancelled', name: 'Oskar Nilsson', phone: '+46 70 555 0142', occasion: '', requests: '', reminderSent: false, confirmed: false },
    ],
    __seq: 101,
  };
};
