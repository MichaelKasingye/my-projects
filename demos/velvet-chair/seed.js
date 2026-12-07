// Velvet Chair: fictional salons, stylists, services and bookings. Prices in EUR. Dates relative to today.
import { day } from '../../assets/js/core/seed.js';

export const HOURS = [9, 19];

const svc = (id, salonId, name, category, minutes, price) => ({ id, salonId, name, category, minutes, price });
const bk = (id, stylistId, offset, h, m, duration, title, client, price, status = 'Booked', salonId = 'atelier-nouveau') =>
  ({ id, salonId, resource: stylistId, start: day(offset, h, m), duration, title, client, price, status });

export function seed() {
  return {
    salons: [
      { id: 'atelier-nouveau', name: 'Atelier Nouveau', area: 'Kanalviertel', priceLevel: '€€€', rating: 4.8, reviews: 312, tone: '#9E3D5C', focus: 'Colour specialists', address: 'Kanalstraße 14' },
      { id: 'linden-and-loom', name: 'Linden & Loom', area: 'Altstadt', priceLevel: '€€', rating: 4.6, reviews: 188, tone: '#6B705C', focus: 'Natural texture and curls', address: 'Lindenhof 3' },
      { id: 'blade-room', name: 'The Blade Room', area: 'Hafen', priceLevel: '€€', rating: 4.7, reviews: 421, tone: '#2F3E46', focus: 'Barbering and fades', address: 'Kaimauer 22' },
      { id: 'studio-mira', name: 'Studio Mira', area: 'Nordpark', priceLevel: '€€€', rating: 4.9, reviews: 97, tone: '#8A5A44', focus: 'Bridal and occasion hair', address: 'Parkallee 8' },
      { id: 'kamm-co', name: 'Kamm & Co', area: 'Altstadt', priceLevel: '€', rating: 4.3, reviews: 640, tone: '#5C4B73', focus: 'Quick cuts, no fuss', address: 'Marktgasse 41' },
      { id: 'verde-lounge', name: 'Verde Lounge', area: 'Kanalviertel', priceLevel: '€€', rating: 4.5, reviews: 154, tone: '#3D6B5A', focus: 'Plant-based colour', address: 'Brückenweg 9' },
    ],
    stylists: [
      { id: 'noor', salonId: 'atelier-nouveau', name: 'Noor Haddad', role: 'Senior colourist', years: 11 },
      { id: 'elodie', salonId: 'atelier-nouveau', name: 'Elodie Lambert', role: 'Colour and cut', years: 7 },
      { id: 'sami', salonId: 'atelier-nouveau', name: 'Sami Yilmaz', role: 'Cutting specialist', years: 9 },
      { id: 'ines', salonId: 'atelier-nouveau', name: 'Ines Duarte', role: 'Junior stylist', years: 2 },
      { id: 'jonah', salonId: 'linden-and-loom', name: 'Jonah Whitfield', role: 'Curl specialist', years: 6 },
      { id: 'mei', salonId: 'linden-and-loom', name: 'Mei Lin', role: 'Stylist', years: 4 },
      { id: 'kofi', salonId: 'blade-room', name: 'Kofi Mensah', role: 'Master barber', years: 12 },
      { id: 'lars', salonId: 'blade-room', name: 'Lars Bakker', role: 'Barber', years: 3 },
      { id: 'chiara', salonId: 'studio-mira', name: 'Chiara Conti', role: 'Occasion stylist', years: 10 },
      { id: 'pavel', salonId: 'kamm-co', name: 'Pavel Horak', role: 'Stylist', years: 5 },
      { id: 'yara', salonId: 'verde-lounge', name: 'Yara Nasser', role: 'Colourist', years: 8 },
    ],
    services: [
      svc('an-cut', 'atelier-nouveau', 'Cut and finish', 'Cut', 60, 68),
      svc('an-balayage', 'atelier-nouveau', 'Balayage', 'Colour', 150, 165),
      svc('an-gloss', 'atelier-nouveau', 'Colour gloss', 'Colour', 60, 55),
      svc('an-roots', 'atelier-nouveau', 'Root colour', 'Colour', 90, 82),
      svc('an-blowdry', 'atelier-nouveau', 'Blow-dry', 'Styling', 30, 35),
      svc('an-bond', 'atelier-nouveau', 'Bond repair treatment', 'Treatment', 30, 39),
      svc('ll-curl', 'linden-and-loom', 'Curl cut', 'Cut', 90, 74),
      svc('ll-def', 'linden-and-loom', 'Curl definition styling', 'Styling', 60, 48),
      svc('br-fade', 'blade-room', 'Skin fade', 'Cut', 30, 32),
      svc('br-beard', 'blade-room', 'Beard sculpt', 'Grooming', 30, 22),
      svc('sm-updo', 'studio-mira', 'Occasion updo', 'Styling', 90, 120),
      svc('kc-cut', 'kamm-co', 'Wash and cut', 'Cut', 30, 29),
      svc('vl-colour', 'verde-lounge', 'Plant-based full colour', 'Colour', 120, 110),
    ],
    products: [
      { id: 'p-mask', name: 'Bond repair mask, 200 ml', price: 28 },
      { id: 'p-heat', name: 'Heat protect spray, 150 ml', price: 19 },
      { id: 'p-gloss', name: 'Colour-safe shampoo, 250 ml', price: 22 },
    ],
    bookings: [
      bk('VC-5101', 'noor', 1, 9, 30, 60, 'Cut and finish', 'R. Patel', 68),
      bk('VC-5102', 'noor', 1, 11, 0, 90, 'Root colour', 'M. Garcia', 82),
      bk('VC-5103', 'noor', 1, 17, 0, 60, 'Colour gloss', 'H. Mori', 55),
      bk('VC-5104', 'elodie', 1, 10, 0, 150, 'Balayage', 'A. Kim', 165),
      bk('VC-5105', 'elodie', 1, 14, 30, 60, 'Cut and finish', 'S. Novak', 68),
      bk('VC-5106', 'sami', 1, 9, 0, 60, 'Cut and finish', 'J. Byrne', 68),
      bk('VC-5107', 'sami', 1, 13, 0, 30, 'Blow-dry', 'L. Osei', 35),
      bk('VC-5108', 'ines', 1, 15, 0, 30, 'Blow-dry', 'P. Rossi', 35),
      bk('VC-5109', 'noor', 2, 10, 0, 150, 'Balayage', 'T. Asante', 165),
      bk('VC-5110', 'sami', 0, 16, 0, 60, 'Cut and finish', 'Leonie Brandt', 68),
      bk('VC-4980', 'noor', -42, 14, 0, 150, 'Balayage', 'Leonie Brandt', 165, 'Paid'),
      bk('VC-4801', 'jonah', -97, 11, 0, 90, 'Curl cut', 'Leonie Brandt', 74, 'Paid', 'linden-and-loom'),
    ],
    draft: { salonId: 'atelier-nouveau', serviceId: '', stylistId: '', dayOffset: 1, time: '' },
    receipts: [],
    __seq: 5200, // new booking references continue after the seeded VC-51xx
    activity: [],
  };
}
