// Corbel EHR: one small practice's day. Each visit has a chart (encounter) and a claim built from the chart's codes.
import { workday as day } from '../../assets/js/core/seed.js';

export const CLINICIANS = [
  { id: 'haddad', name: 'Dr. Samira Haddad', short: 'Haddad' },
  { id: 'reyes', name: 'Dr. Owen Reyes', short: 'Reyes' },
  { id: 'nurse', name: 'Nurse room', short: 'Nurse' },
];

// A small code book. Descriptions are written for this demo; fees are fictional.
export const CODES = [
  { code: '99213', kind: 'Procedure', desc: 'Office visit, established patient, low complexity', fee: 92 },
  { code: '99214', kind: 'Procedure', desc: 'Office visit, established patient, moderate complexity', fee: 131 },
  { code: '99203', kind: 'Procedure', desc: 'Office visit, new patient, low complexity', fee: 113 },
  { code: '99396', kind: 'Procedure', desc: 'Preventive visit, adult 40–64', fee: 168 },
  { code: '97110', kind: 'Procedure', desc: 'Therapeutic exercise, each 15 min', fee: 31 },
  { code: '36415', kind: 'Procedure', desc: 'Venous blood draw', fee: 9 },
  { code: '90471', kind: 'Procedure', desc: 'Vaccine administration, first', fee: 24 },
  { code: 'M54.50', kind: 'Diagnosis', desc: 'Low back pain, unspecified' },
  { code: 'M54.16', kind: 'Diagnosis', desc: 'Radiculopathy, lumbar region' },
  { code: 'I10', kind: 'Diagnosis', desc: 'Essential hypertension' },
  { code: 'E11.9', kind: 'Diagnosis', desc: 'Type 2 diabetes without complications' },
  { code: 'J06.9', kind: 'Diagnosis', desc: 'Upper respiratory infection, acute' },
  { code: 'Z00.00', kind: 'Diagnosis', desc: 'General adult examination' },
  { code: 'E78.5', kind: 'Diagnosis', desc: 'Hyperlipidaemia, unspecified' },
  { code: 'F41.1', kind: 'Diagnosis', desc: 'Generalised anxiety disorder' },
  { code: 'Z23', kind: 'Diagnosis', desc: 'Encounter for vaccination' },
];

const P = (id, name, age, sex, payer, allergies, problems, meds, vitals) => ({ id, name, age, sex, payer, allergies, problems, meds, vitals });

export const PATIENTS = [
  P('brennan', 'Eileen Brennan', 71, 'F', 'Medicare (sim.)', 'None known', ['Essential hypertension', 'Osteoarthritis, knees'], ['Amlodipine 5 mg daily'], { bp: '134/82', hr: 70, temp: 36.6, weight: 68 }),
  P('nakamura', 'Taro Nakamura', 44, 'M', 'Harbor Mutual (sim.)', 'Penicillin (rash)', [], [], { bp: '128/80', hr: 66, temp: 36.8, weight: 79 }),
  P('popescu', 'Andrei Popescu', 52, 'M', 'Harbor Mutual (sim.)', 'None known', ['Type 2 diabetes', 'Hyperlipidaemia'], ['Metformin 1 g twice daily', 'Atorvastatin 20 mg nightly'], { bp: '138/86', hr: 74, temp: 36.7, weight: 91 }),
  P('mwangi', 'Grace Mwangi', 58, 'F', 'Clearwell Health (sim.)', 'Latex', ['Hyperlipidaemia'], ['Rosuvastatin 10 mg daily'], { bp: '—', hr: '—', temp: '—', weight: '—' }),
  P('silva', 'Bruno Silva', 33, 'M', 'Self-pay', 'None known', ['Generalised anxiety'], ['Sertraline 50 mg daily'], { bp: '122/76', hr: 80, temp: 36.9, weight: 74 }),
  P('okonjo', 'Ifeoma Okonjo', 29, 'F', 'Clearwell Health (sim.)', 'None known', [], [], { bp: '112/70', hr: 88, temp: 38.1, weight: 61 }),
  P('lindqvist', 'Maja Lindqvist', 66, 'F', 'Medicare (sim.)', 'Sulfa drugs', ['Type 2 diabetes', 'Essential hypertension'], ['Metformin 500 mg twice daily', 'Lisinopril 10 mg daily'], { bp: '142/88', hr: 72, temp: 36.5, weight: 77 }),
  P('haas', 'Peter Haas', 47, 'M', 'Harbor Mutual (sim.)', 'None known', ['Essential hypertension'], ['Losartan 50 mg daily'], { bp: '130/84', hr: 68, temp: 36.6, weight: 88 }),
];

const NOTES = {
  brennan: { s: 'Blood pressure follow-up. Home readings 130s/80s. No dizziness.', o: 'BP 134/82, HR 70. Heart and lungs normal.', a: 'Hypertension, controlled.', p: 'Continue amlodipine. Review in 6 months.' },
  nakamura: { s: 'New patient, wants a check-up and to establish care. Occasional reflux.', o: 'BP 128/80. BMI 25.4. Abdomen soft, non-tender.', a: 'Healthy adult; mild reflux.', p: 'Lifestyle advice for reflux. Fasting lipids and HbA1c ordered.' },
  popescu: { s: 'Low back pain for 9 days after lifting boxes. No leg pain, numbness or bladder symptoms.', o: 'Paraspinal tenderness L4–L5. Straight leg raise negative both sides. Power and reflexes normal.', a: 'Mechanical low back pain, no red flags.', p: 'Stay active, heat, paracetamol. Home exercise sheet given. Return if leg symptoms or not improving in 3 weeks.' },
  mwangi: { s: '', o: '', a: '', p: '' },
  silva: { s: 'Anxiety review. Sleeping better on sertraline, no side effects.', o: 'Relaxed, good eye contact. GAD-7 score 6, was 14.', a: 'Generalised anxiety, improving.', p: 'Continue sertraline 50 mg. Review in 3 months.' },
  okonjo: { s: 'Sore throat, cough and fever for 2 days.', o: 'T 38.1. Throat red, no exudate. Chest clear.', a: 'Viral upper respiratory infection.', p: 'Fluids, paracetamol. Return if breathless or not better in 7 days.' },
  lindqvist: { s: 'Diabetes and blood pressure review.', o: 'BP 142/88. Feet: sensation intact.', a: 'Type 2 diabetes; hypertension above target.', p: 'Increase lisinopril to 20 mg. HbA1c today.' },
  haas: { s: '', o: '', a: '', p: '' },
};

// [id, clinician, hour, minute, minutes, patient, visit type, visit status, chart status, codes]
const VISITS = [
  ['1008', 'haddad', 8, 30, 30, 'brennan', 'Follow-up', 'Checked out', 'Signed', ['99213', 'I10']],
  ['1009', 'haddad', 9, 10, 40, 'nakamura', 'New patient', 'Checked out', 'Signed', ['99203', 'Z00.00', '36415']],
  ['1020', 'haddad', 10, 20, 30, 'popescu', 'Back pain', 'In room', 'Open', ['99213']],
  ['1100', 'haddad', 11, 0, 60, 'mwangi', 'Annual exam', 'Arrived', 'Intake pending', []],
  ['1330', 'haddad', 13, 30, 30, 'silva', 'Medication review', 'Booked', 'Not started', []],
  ['0900', 'reyes', 9, 0, 30, 'okonjo', 'Same-day', 'Checked out', 'Open', ['99213', 'J06.9']],
  ['0940', 'reyes', 9, 40, 30, 'lindqvist', 'Chronic care', 'Checked out', 'Signed', ['99214', 'E11.9', 'I10', '36415']],
  ['1400', 'reyes', 14, 0, 30, 'haas', 'Follow-up', 'Booked', 'Not started', []],
  ['0915', 'nurse', 9, 15, 15, 'lindqvist', 'Bloods', 'Checked out', 'Signed', ['36415', 'E11.9']],
  ['1500', 'nurse', 15, 0, 15, 'brennan', 'Flu vaccine', 'Booked', 'Not started', []],
];

const PAYERS = ['Harbor Mutual (sim.)', 'Medicare (sim.)', 'Clearwell Health (sim.)'];

export function seed() {
  const appointments = []; const encounters = []; const claims = [];
  VISITS.forEach(([n, res, h, m, mins, pid, type, status, chart, codes]) => {
    appointments.push({ id: `A-${n}`, resource: res, start: day(0, h, m), duration: mins, title: type, patientId: pid, patient: PATIENTS.find((p) => p.id === pid).name, status, chart });
    encounters.push({ id: `E-${n}`, apptId: `A-${n}`, patientId: pid, clinician: res, type, start: day(0, h, m), note: { ...NOTES[pid] }, codes: [...codes], status: chart === 'Signed' ? 'Signed' : 'Open', signedAt: chart === 'Signed' ? day(0, h + 1, m) : null });
    if (codes.length) claims.push({ id: `CL-${n}`, encounterId: `E-${n}`, patient: PATIENTS.find((p) => p.id === pid).name, date: day(0, h, m), codes: [...codes], amount: 0, payer: PATIENTS.find((p) => p.id === pid).payer, status: '' });
  });
  // earlier this week: submitted and paid claims, one denial to work
  const past = [
    ['0871', 'Peter Haas', -1, ['99213', 'I10'], 'Submitted'], ['0868', 'Maja Lindqvist', -1, ['99214', 'E11.9'], 'Paid'],
    ['0855', 'Bruno Silva', -2, ['99213', 'F41.1'], 'Paid'], ['0850', 'Eileen Brennan', -2, ['90471', 'Z00.00'], 'Denied'],
    ['0832', 'Taro Nakamura', -3, ['36415', 'E78.5'], 'Paid'], ['0827', 'Grace Mwangi', -4, ['99213', 'E78.5'], 'Paid'],
  ];
  past.forEach(([n, who, d, codes, status], i) => claims.push({ id: `CL-${n}`, encounterId: '', patient: who, date: day(d, 10 + i, 0), codes, amount: 0, payer: PAYERS[i % 3], status, note: status === 'Denied' ? 'Payer: diagnosis does not support vaccine code' : '' }));

  const intake = [
    { id: 'IN-311', patientId: 'mwangi', patient: 'Grace Mwangi', apptId: 'A-1100', visit: 'Annual exam, 11:00', submitted: day(0, 7, 42), status: 'Awaiting review', reason: 'Annual check. Would like cholesterol rechecked.', changes: 'New: occasional palpitations when tired', insurance: 'Clearwell Health (sim.), card on file', consent: 'Signed' },
    { id: 'IN-312', patientId: 'silva', patient: 'Bruno Silva', apptId: 'A-1330', visit: 'Medication review, 13:30', submitted: day(0, 8, 5), status: 'Awaiting review', reason: 'Sertraline review.', changes: 'None', insurance: 'Self-pay', consent: 'Signed' },
    { id: 'IN-313', patientId: 'haas', patient: 'Peter Haas', apptId: 'A-1400', visit: 'Follow-up, 14:00', submitted: day(0, 8, 31), status: 'Awaiting review', reason: 'Blood pressure follow-up; home readings attached.', changes: 'Stopped ibuprofen', insurance: 'Harbor Mutual (sim.), card expired', consent: 'Missing' },
    { id: 'IN-309', patientId: 'popescu', patient: 'Andrei Popescu', apptId: 'A-1020', visit: 'Back pain, 10:20', submitted: day(0, 6, 58), status: 'Reviewed', reason: 'Back pain after lifting.', changes: 'None', insurance: 'Harbor Mutual (sim.), card on file', consent: 'Signed' },
  ];

  claims.forEach((c) => {
    const enc = encounters.find((e) => e.id === c.encounterId);
    if (enc) syncClaim(c, enc); else c.amount = c.codes.reduce((a, x) => a + (codeInfo(x)?.fee || 0), 0);
  });

  return {
    patients: PATIENTS.map((p) => ({ ...p, problems: [...p.problems], meds: [...p.meds], vitals: { ...p.vitals } })),
    appointments, encounters, claims, intake,
    // amount billed on each of the four days before today; today is computed live
    weekRevenue: [1184, 1322, 963, 1408],
    firstPass: { clean: 212, total: 228 },
    __seq: 1200,
    activity: [],
  };
}

export const codeInfo = (code) => CODES.find((c) => c.code === code);

/** What a claim still needs before it can go out. Empty array means nothing is missing. */
export function claimGaps(codes) {
  const kinds = codes.map((c) => codeInfo(c)?.kind);
  const gaps = [];
  if (!kinds.includes('Procedure')) gaps.push('a procedure code');
  if (!kinds.includes('Diagnosis')) gaps.push('a diagnosis code');
  return gaps;
}

/** Recompute amount and status from the codes and the chart. Submitted, paid and denied claims are left alone. */
export function syncClaim(claim, enc) {
  claim.codes = [...enc.codes];
  claim.amount = claim.codes.reduce((a, c) => a + (codeInfo(c)?.fee || 0), 0);
  if (['Submitted', 'Paid', 'Denied'].includes(claim.status)) return claim;
  claim.status = claimGaps(claim.codes).length ? 'Needs code' : enc.status === 'Signed' ? 'Ready' : 'Awaiting signature';
  return claim;
}
