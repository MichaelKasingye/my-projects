// Sorrel: scripted symptom questions, care levels and a member's past assessments. Fictional, not clinical guidance.
import { day } from '../../assets/js/core/seed.js';

export const LEVELS = {
  emergency: { label: 'Emergency', action: 'Call local emergency services or go to the emergency department now.', tone: 'danger', rank: 5 },
  'gp-today': { label: 'See a GP today', action: 'Book an urgent same-day appointment, or use an out-of-hours service this evening.', tone: 'warn', rank: 4 },
  'gp-2d': { label: 'See a GP within 2 days', action: 'Book a routine appointment in the next two days. Come back here if things get worse.', tone: 'info', rank: 3 },
  pharmacy: { label: 'Ask a pharmacist', action: 'A pharmacist can advise on over-the-counter treatment today; no appointment needed.', tone: 'ok', rank: 2 },
  'self-care': { label: 'Self-care at home', action: 'Rest, fluids and simple pain relief if you can take it. Reassess in 48 hours.', tone: 'ok', rank: 1 },
};

export const SYMPTOMS = [
  { id: 'headache', label: 'Headache' }, { id: 'sore-throat', label: 'Sore throat' }, { id: 'cough', label: 'Cough' },
  { id: 'stomach', label: 'Stomach pain' }, { id: 'rash', label: 'Rash' }, { id: 'back', label: 'Back pain' },
];

const yesNo = ['Yes', 'No'];
const DURATION = { key: 'duration', q: 'How long have you had it?', options: ['Less than 24 hours', '1–3 days', '4–7 days', 'More than a week'] };
const SEVERITY = { key: 'severity', q: 'How bad is it right now?', type: 'scale', hint: '0 is none, 10 is the worst you can imagine' };

export const QUESTIONS = {
  headache: [
    DURATION,
    { key: 'fever', q: 'Do you have a temperature of 38 °C or more, or feel hot and shivery?', options: yesNo },
    { key: 'sudden', q: 'Did it come on suddenly, reaching its worst within a minute or so?', options: yesNo, flag: 'Yes', hint: 'Sometimes called a thunderclap headache' },
    { key: 'neck', q: 'Do you have a stiff neck, or a rash that does not fade when you press a glass on it?', options: yesNo, flag: 'Yes' },
    { key: 'light', q: 'Does light hurt your eyes, or have you been sick?', options: yesNo },
    SEVERITY,
  ],
  rash: [
    DURATION,
    { key: 'fever', q: 'Do you have a temperature of 38 °C or more, or feel hot and shivery?', options: yesNo },
    { key: 'glass', q: 'Press a clear glass on the rash. Does it stay visible through the glass?', options: yesNo, flag: 'Yes', hint: 'A rash that does not fade under pressure can be a sign of sepsis' },
    { key: 'swelling', q: 'Is your face, lips or tongue swelling, or is breathing difficult?', options: yesNo, flag: 'Yes' },
    SEVERITY,
  ],
  stomach: [
    DURATION,
    { key: 'fever', q: 'Do you have a temperature of 38 °C or more?', options: yesNo },
    { key: 'sudden', q: 'Is the pain severe and did it start suddenly, or are you vomiting blood or passing black stools?', options: yesNo, flag: 'Yes' },
    { key: 'keepdown', q: 'Have you been unable to keep fluids down for more than 12 hours?', options: yesNo },
    SEVERITY,
  ],
  generic: [
    DURATION,
    { key: 'fever', q: 'Do you have a temperature of 38 °C or more?', options: yesNo },
    { key: 'breath', q: 'Are you short of breath, confused, or getting rapidly worse?', options: yesNo, flag: 'Yes' },
    SEVERITY,
  ],
};
export const questionsFor = (symptom) => QUESTIONS[symptom] || QUESTIONS.generic;

/** Profile facts that make the same answers more serious for this symptom. */
export function riskFactors(symptom, profile) {
  const out = [];
  if (profile.age >= 65) out.push(`being ${profile.age}`);
  if (profile.sex === 'Female' && ['Yes', 'Not sure'].includes(profile.pregnant)) out.push('a possible pregnancy');
  const relevant = { cough: ['Asthma', 'Heart disease', 'Weakened immune system'], 'sore-throat': ['Weakened immune system'], stomach: ['Diabetes', 'Kidney disease', 'Weakened immune system'],
    rash: ['Weakened immune system'], headache: ['High blood pressure', 'Weakened immune system'], back: ['Kidney disease'] }[symptom] || [];
  profile.conditions.filter((c) => relevant.includes(c)).forEach((c) => out.push(c.toLowerCase()));
  return out;
}

const UP = { 'self-care': 'pharmacy', pharmacy: 'gp-2d', 'gp-2d': 'gp-today', 'gp-today': 'gp-today', emergency: 'emergency' };

function baseTriage(symptom, a) {
  const qs = questionsFor(symptom);
  if (qs.some((q) => q.flag && a[q.key] === q.flag)) {
    const causes = { headache: [['Meningitis or bleeding on the brain must be ruled out', 'uncommon, but urgent']], rash: [['Sepsis or a severe allergic reaction must be ruled out', 'uncommon, but urgent']],
      stomach: [['Appendicitis, a bleed or a blockage must be ruled out', 'uncommon, but urgent']] }[symptom] || [['A condition that needs urgent assessment', 'uncommon, but urgent']];
    return { level: 'emergency', why: 'You reported a warning sign that needs urgent assessment.', causes };
  }
  const sev = Number(a.severity || 0);
  const long = ['4–7 days', 'More than a week'].includes(a.duration);
  if (sev >= 8) return { level: 'gp-today', why: `Pain or discomfort of ${sev} out of 10 should be assessed by a doctor today.`, causes: [['A cause that needs examination', 'the score matters more than the symptom here']] };
  if (symptom === 'headache') {
    if (a.fever === 'Yes') {
      return { level: 'gp-today', why: `Headache with a temperature${a.light === 'Yes' ? ', light sensitivity or vomiting' : ''} should be checked by a doctor today.`,
        causes: [['Viral infection such as flu', 'common: about 6 in 10 people with these answers'], ['Sinusitis', 'fairly common: about 2 in 10'], ['Migraine with a coincidental fever', 'less common: about 1 in 10']] };
    }
    if (long || sev >= 7) return { level: 'gp-2d', why: 'Headaches that last several days or are severe are worth a routine check.', causes: [['Tension-type headache', 'common'], ['Migraine', 'fairly common'], ['Medication-overuse headache', 'less common']] };
    return { level: 'pharmacy', why: 'Short headaches without warning signs can usually be managed with advice from a pharmacist.', causes: [['Tension-type headache', 'common'], ['Dehydration or missed meals', 'common'], ['Migraine', 'fairly common']] };
  }
  if (symptom === 'rash' && a.fever === 'Yes') return { level: 'gp-today', why: 'A rash with a temperature should be seen by a doctor today, even if it fades under a glass.', causes: [['Viral rash such as chickenpox', 'common'], ['Skin infection', 'fairly common'], ['Drug reaction', 'less common']] };
  if (symptom === 'stomach' && (a.keepdown === 'Yes' || (a.fever === 'Yes' && a.duration !== 'More than a week'))) {
    return { level: 'gp-today', why: a.keepdown === 'Yes' ? 'Not keeping fluids down risks dehydration and should be checked today.' : 'Stomach pain with a temperature should be checked today.',
      causes: [['Gastroenteritis', 'common'], ['Urinary infection', 'fairly common'], ['Appendicitis', 'less common, but needs ruling out']] };
  }
  if (a.fever === 'Yes' && long) return { level: 'gp-today', why: 'A temperature that has lasted several days should be checked today.', causes: [['Bacterial infection', 'fairly common'], ['Viral infection', 'common']] };
  if (long || sev >= 7) return { level: 'gp-2d', why: 'Symptoms that last or are severe are worth a routine check.', causes: [['Viral infection', 'common'], ['Inflammation', 'fairly common']] };
  return { level: sev >= 4 ? 'pharmacy' : 'self-care', why: 'No warning signs in your answers.', causes: [['Minor viral illness', 'common'], ['Strain or irritation', 'common']] };
}

/** Scripted triage rules (simulated, not clinical guidance). Returns {level, causes, why, risks}. */
export function triage(symptom, a, profile) {
  const r = baseTriage(symptom, a);
  const risks = riskFactors(symptom, profile);
  if (risks.length && r.level !== 'emergency') {
    const up = UP[r.level];
    if (up !== r.level) return { ...r, level: up, risks, why: `${r.why} Because of ${risks.join(' and ')} in your profile, we suggest one step sooner.` };
    return { ...r, risks, why: `${r.why} ${risks[0][0].toUpperCase()}${risks[0].slice(1)} makes this more important.` };
  }
  return { ...r, risks };
}

const past = (id, offset, symptom, level, shared, answers, minutes) => ({ id, at: day(offset, 9 + (Math.abs(offset) % 9), 12), symptom, level, shared, answers, minutes });

export function seed() {
  return {
    profile: { age: 31, sex: 'Female', pregnant: 'No', conditions: ['Asthma'], medicines: ['Salbutamol inhaler', 'Cetirizine 10 mg'], smoker: 'No' },
    session: null,
    assessments: [
      past('SR-0412', -25, 'headache', 'gp-2d', true, { duration: '4–7 days', fever: 'No', severity: '6' }, 3.9),
      past('SR-0388', -40, 'sore-throat', 'pharmacy', false, { duration: '1–3 days', fever: 'No', severity: '4' }, 2.6),
      past('SR-0301', -95, 'back', 'self-care', false, { duration: 'Less than 24 hours', fever: 'No', severity: '3' }, 2.1),
      past('SR-0254', -110, 'cough', 'emergency', true, { duration: '1–3 days', fever: 'Yes', breath: 'Yes' }, 1.2),
    ],
    __seq: 500,
    activity: [],
  };
}
