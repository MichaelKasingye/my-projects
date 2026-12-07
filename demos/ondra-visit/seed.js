// Ondra Visit: fictional clinicians, a live virtual-care queue and past visit summaries. Times relative to now.
import { day, minutesAgo } from '../../assets/js/core/seed.js';

export const PATIENT = 'Lucas Ferreira';
export const MINUTES_PER_PATIENT = 4; // two clinicians on shift, about eight minutes a consult

export const CLINICIANS = [
  { id: 'iyer', name: 'Dr. Anika Iyer', role: 'General practitioner' },
  { id: 'brandt', name: 'Dr. Jonas Brandt', role: 'General practitioner' },
  { id: 'mbeki', name: 'Rosa Mbeki', role: 'Nurse practitioner' },
];

export const REASONS = [
  { id: 'sore-throat', label: 'Sore throat', hint: 'Pain when swallowing, hoarse voice' },
  { id: 'cough', label: 'Cough or cold', hint: 'Blocked nose, chesty or dry cough' },
  { id: 'rash', label: 'Skin rash', hint: 'Itchy, new or spreading rash' },
  { id: 'earache', label: 'Earache', hint: 'Pain, pressure or muffled hearing' },
  { id: 'urinary', label: 'Urinary symptoms', hint: 'Burning, needing to go often' },
  { id: 'eye', label: 'Red or sore eye', hint: 'Sticky, itchy or watery eye' },
  { id: 'repeat-rx', label: 'Repeat prescription', hint: 'A medicine you already take' },
  { id: 'other', label: 'Something else', hint: 'Describe it in the last question' },
];

// Scripted, fictional visit summaries by reason (demo content, not clinical guidance).
export const SUMMARIES = {
  'sore-throat': { assessment: 'Sore throat, most likely viral. No signs that need antibiotics today.', advice: 'Rest, fluids and regular paracetamol or ibuprofen if you can take them. Salt-water gargles may ease the pain.', followUp: 'Book again if it is not improving after 7 days, or sooner if swallowing liquids becomes hard.' },
  cough: { assessment: 'Upper respiratory infection, most likely viral.', advice: 'Fluids, rest and honey in warm water for the cough. Keep away from smoke.', followUp: 'Book again if the cough lasts beyond 3 weeks or you become short of breath.' },
  rash: { assessment: 'Contact dermatitis is the most likely cause from the photo and history.', advice: 'Avoid the new soap, use a fragrance-free moisturiser twice daily.', followUp: 'Send a new photo in 5 days through My visits.' },
  earache: { assessment: 'Outer ear irritation; the eardrum could not be examined remotely.', advice: 'Keep the ear dry and avoid cotton buds.', followUp: 'In-person check if pain lasts beyond 3 days or there is discharge.' },
  urinary: { assessment: 'Symptoms fit an uncomplicated urinary infection.', advice: 'Drink plenty of water. A urine test has been requested at your nearest clinic.', followUp: 'Results in 48 hours under My visits.' },
  eye: { assessment: 'Conjunctivitis, most likely viral.', advice: 'Clean the eye with cooled boiled water, do not share towels.', followUp: 'Book again if your vision changes or the eye becomes painful.' },
  'repeat-rx': { assessment: 'Repeat of an existing medicine reviewed.', advice: 'Continue as before. The pharmacy has been sent the request (simulated).', followUp: 'Medication review due in 6 months.' },
  other: { assessment: 'Discussed your concern; no urgent signs found.', advice: 'Advice given during the consult.', followUp: 'Book again if anything changes.' },
};

const v = (id, patient, reason, offset, h, m, clinicianId, minutes, extra = {}) => ({
  id, patient, reason, start: day(offset, h, m), clinicianId, minutes, status: 'Completed', ...SUMMARIES[REASONS.find((r) => r.label === reason)?.id || 'other'], ...extra,
});

export function seed() {
  return {
    queue: [
      { id: 'q1', patient: 'Mira Haddad', reason: 'Skin rash', joinedAt: minutesAgo(11), severity: 4 },
      { id: 'q2', patient: 'Stefan Novak', reason: 'Earache', joinedAt: minutesAgo(9), severity: 6 },
      { id: 'q3', patient: 'Kofi Mensah', reason: 'Cough or cold', joinedAt: minutesAgo(6), severity: 3 },
      { id: 'q4', patient: 'Aiko Ito', reason: 'Red or sore eye', joinedAt: minutesAgo(3), severity: 2 },
    ],
    current: null,
    visits: [
      v('OV-3108', PATIENT, 'Repeat prescription', -49, 18, 20, 'mbeki', 6, { assessment: 'Repeat of salbutamol inhaler reviewed.', advice: 'Continue as before; check inhaler technique video sent by email (simulated).' }),
      v('OV-2874', PATIENT, 'Something else', -122, 9, 40, 'brandt', 11, { assessment: 'Sprained left ankle, no signs of fracture on the video exam.', advice: 'Rest, ice for 20 minutes several times a day, compression and elevation.', followUp: 'In-person check if you cannot put weight on it after 5 days.' }),
      v('OV-3311', 'Hana Petrov', 'Cough or cold', 0, 8, 10, 'iyer', 7),
      v('OV-3312', 'Mateo Rossi', 'Urinary symptoms', 0, 8, 25, 'brandt', 9),
      v('OV-3313', 'Leila Nasser', 'Sore throat', 0, 8, 40, 'iyer', 8),
    ],
    served: 0,
    activity: [],
  };
}
