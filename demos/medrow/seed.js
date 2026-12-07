// Medrow: fictional doctors on a schematic city map, accepted insurance plans and a week of real slots.
import { rng, day, hoursAgo } from '../../assets/js/core/seed.js';

export const MEMBER_PLAN = 'Northline Silver';
export const PLANS = ['Northline Silver', 'Northline Gold', 'Civica Basic', 'Harbourcare Plus'];
export const SPECIALTIES = ['Dermatology', 'Cardiology', 'General practice', 'Paediatrics', 'ENT', 'Orthopaedics'];
export const HOME = { x: 300, y: 250, label: 'Riverside' };

/** Days from today to the next Thursday (never today). */
export const thursdayOffset = () => ((4 - new Date().getDay() + 7) % 7) || 7;

const doc = (id, name, specialty, x, y, plans, languages, rating, reviews, practice, times, extra = {}) =>
  ({ id, name, specialty, x, y, plans, languages, rating, reviews, practice, times, ...extra });

export const DOCTORS = [
  doc('varga', 'Dr. Elena Varga', 'Dermatology', 352, 214, ['Northline Silver', 'Northline Gold', 'Civica Basic'], ['English', 'Hungarian'], 4.8, 212, 'Riverside Skin Clinic, Wharf Lane 4', ['09:40', '11:20', '14:00', '15:40'],
    { about: 'Adult dermatology: eczema, acne, mole checks and skin cancer screening. Same-week appointments are kept free for new patients.' }),
  doc('ruiz', 'Dr. Tomás Ruiz', 'Dermatology', 196, 132, ['Northline Silver', 'Harbourcare Plus'], ['English', 'Spanish'], 4.6, 148, 'Old Mill Medical, Mill Street 18', ['08:40', '10:00', '14:20', '16:00'],
    { about: 'General and paediatric dermatology, with a weekly psoriasis clinic.' }),
  doc('mori', 'Dr. Aiko Mori', 'Dermatology', 470, 330, ['Northline Silver', 'Northline Gold'], ['English', 'Japanese'], 4.9, 96, 'Southbank Health, Quay Road 2', ['08:00', '12:40', '15:00'],
    { about: 'Skin of colour, hair loss and laser treatment consultations.' }),
  doc('osei', 'Dr. Samuel Osei', 'Dermatology', 120, 390, ['Civica Basic'], ['English', 'Twi'], 4.5, 77, 'Westgate Practice, Field Row 11', ['11:10', '13:30'],
    { about: 'Mole mapping and minor skin surgery.' }),
  doc('lindqvist', 'Dr. Ingrid Lindqvist', 'Cardiology', 420, 120, ['Northline Silver', 'Northline Gold', 'Harbourcare Plus'], ['English', 'Swedish'], 4.7, 133, 'Heartline Centre, Bridge Street 9', ['09:00', '10:30', '14:30'],
    { about: 'Palpitations, blood pressure and heart rhythm monitoring.' }),
  doc('mehta', 'Dr. Arjun Mehta', 'Cardiology', 240, 300, ['Civica Basic', 'Northline Gold'], ['English', 'Hindi'], 4.4, 88, 'Riverside Medical, Canal Walk 7', ['08:20', '13:00', '16:20'],
    { about: 'Preventive cardiology and cholesterol clinics.' }),
  doc('okafor', 'Dr. Amara Okafor', 'General practice', 330, 290, ['Northline Silver', 'Civica Basic', 'Harbourcare Plus'], ['English', 'Igbo'], 4.8, 301, 'Riverside Medical, Canal Walk 7', ['08:10', '08:50', '10:10', '12:30', '15:10'],
    { about: 'Family medicine, women’s health and long-term conditions.' }),
  doc('navarro', 'Dr. Diego Navarro', 'General practice', 520, 200, ['Northline Gold'], ['English', 'Portuguese'], 4.3, 64, 'Eastside Family Practice, Hill Road 30', ['09:20', '11:40', '17:00'],
    { about: 'Men’s health and sports injuries.' }),
  doc('dlamini', 'Dr. Zanele Dlamini', 'Paediatrics', 160, 220, ['Northline Silver', 'Northline Gold'], ['English', 'isiZulu'], 4.9, 189, 'Little Steps Clinic, Mill Street 3', ['08:30', '09:50', '13:20', '15:30'],
    { about: 'Newborn checks to teenagers, asthma and allergy clinics.' }),
  doc('watanabe', 'Dr. Kenji Watanabe', 'ENT', 400, 400, ['Northline Silver', 'Harbourcare Plus'], ['English', 'Japanese'], 4.6, 71, 'Southbank Health, Quay Road 2', ['10:40', '14:10'],
    { about: 'Ear, nose and throat: hearing, sinus and tonsil problems.' }),
  doc('costa', 'Dr. Rafael Costa', 'Orthopaedics', 560, 330, ['Civica Basic', 'Northline Silver'], ['English', 'Portuguese'], 4.5, 102, 'Harbour Orthopaedics, Dock 5', ['08:00', '11:00', '15:20'],
    { about: 'Knee and shoulder problems, sports injuries.' }),
];

/** A week of slots, deterministic per doctor; about a third already taken. */
function slots(d, seedNo) {
  const r = rng(seedNo);
  const out = [];
  const thu = thursdayOffset();
  for (let off = 1; off <= 8; off += 1) {
    const dow = new Date(day(off)).getDay();
    if (dow === 0 || dow === 6) continue;
    d.times.forEach((t) => {
      const [h, m] = t.split(':').map(Number);
      let taken = r.chance(0.35);
      if (off === thu && ((d.id === 'varga' && (t === '09:40' || t === '11:20')) || (d.id === 'ruiz' && t === '14:20'))) taken = false;
      if (off === thu && d.id === 'varga' && t === '14:00') taken = true;
      out.push({ id: `${d.id}-${off}-${t.replace(':', '')}`, start: day(off, h, m), taken });
    });
  }
  return out;
}

export function seed() {
  return {
    doctors: DOCTORS.map((d, i) => ({ ...d, slots: slots(d, 31 + i * 7) })),
    search: { specialty: '', network: false, within: 'week', language: '', q: '' },
    selected: '',
    bookings: [
      { id: 'MR-2208', doctorId: 'okafor', doctorName: 'Dr. Amara Okafor', specialty: 'General practice', start: day(-21, 10, 10), reason: 'Annual check-up', status: 'Attended', practice: 'Riverside Medical, Canal Walk 7', cost: 0, slotId: '' },
      { id: 'MR-2291', doctorId: 'dlamini', doctorName: 'Dr. Zanele Dlamini', specialty: 'Paediatrics', start: day(12, 9, 50), reason: 'Asthma review (Arun, 6)', status: 'Confirmed', practice: 'Little Steps Clinic, Mill Street 3', cost: 0, slotId: '' },
    ],
    alerts: [
      { id: 'al-1', author: 'Medrow alerts', at: hoursAgo(3), tag: 'Earlier slot', title: 'Dr. Amara Okafor: tomorrow 08:50 is free',
        text: 'A patient cancelled. You asked to hear about earlier general practice slots.', reactions: 0, comments: [], doctorId: 'okafor' },
      { id: 'al-2', author: 'Medrow alerts', at: hoursAgo(26), tag: 'Reminder', title: 'Asthma review in 12 days',
        text: 'Bring the inhaler and spacer. Arrive 10 minutes early to check in.', reactions: 1, reacted: true, comments: [], doctorId: 'dlamini' },
      { id: 'al-3', author: 'Medrow alerts', at: hoursAgo(70), tag: 'Plan update', title: 'Northline Silver now covers Southbank Health',
        text: 'Dr. Aiko Mori and Dr. Kenji Watanabe are now in your network.', reactions: 0, comments: [] },
    ],
    activity: [],
  };
}
