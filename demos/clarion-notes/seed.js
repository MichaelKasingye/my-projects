// Clarion Notes: a fictional family-medicine clinic day, one full consult transcript and a scripted draft note.
import { day } from '../../assets/js/core/seed.js';

export const CLINICIAN = 'Dr. Nadia Petrov';

// Consult transcript for the 10:30 encounter (fictional patient Folake Adeyemi, 34).
export const TRANSCRIPT = [
  ['c', '00:04', 'Morning, Folake. What brings you in today?'],
  ['p', '00:09', 'Headaches. Most days for about three weeks now.'],
  ['c', '00:15', 'Where do you feel them?'],
  ['p', '00:18', 'Like a tight band round my forehead, both sides. Worse by the end of the afternoon.'],
  ['c', '00:27', 'Any throbbing, sickness, or trouble with light?'],
  ['p', '00:31', 'No throbbing. No sickness. Bright screens bother me a bit late in the day.'],
  ['c', '00:39', 'Anything that makes them start? Work, sleep?'],
  ['p', '00:43', 'We have a deadline at work. I am on the laptop ten hours a day and sleeping maybe five or six hours.'],
  ['c', '00:55', 'What have you taken for them?'],
  ['p', '00:58', 'Ibuprofen, 400, most days. Sometimes twice a day.'],
  ['c', '01:06', 'Any allergies to medicines?'],
  ['p', '01:08', 'Penicillin. I get a rash.'],
  ['c', '01:13', 'Any weakness, numbness, problems with speech or vision, or the worst headache of your life?'],
  ['p', '01:20', 'No, nothing like that.'],
  ['c', '01:24', 'I am going to check your blood pressure and look in your eyes.'],
  ['c', '02:40', 'Blood pressure is 124 over 78. Fundi look normal. Neck is a bit tight on both sides, no stiffness when you bend forward.'],
  ['c', '02:58', 'This looks like tension-type headache. Using ibuprofen most days can keep headaches going, so I would like you to cut that down.'],
  ['p', '03:10', 'Okay. To how much?'],
  ['c', '03:13', 'No more than two days a week. Regular breaks from the screen, and aim for seven hours of sleep. Keep a headache diary for four weeks.'],
  ['c', '03:26', 'Come back in four weeks with the diary, or sooner if you get any of the warning signs we talked about.'],
  ['p', '03:34', 'Thank you, that makes sense.'],
].map(([s, t, text], i) => ({ id: `L${i + 1}`, speaker: s === 'c' ? 'Clinician' : 'Patient', t, text }));

// Scripted draft (simulated AI output): every sentence carries the transcript lines it came from.
export const DRAFT = [
  { key: 'S', title: 'Subjective', sentences: [
    ['Bilateral frontal band-like headaches on most days for 3 weeks, worse in the late afternoon.', ['L2', 'L4']],
    ['No throbbing or nausea; mild photosensitivity to screens late in the day.', ['L6']],
    ['Work deadline, about 10 h/day on a laptop, sleeping 5–6 h.', ['L8']],
    ['Taking ibuprofen 400 mg most days, sometimes twice daily.', ['L10']],
    ['Denies focal weakness, numbness, speech or visual change, or thunderclap onset.', ['L13', 'L14']],
  ] },
  { key: 'O', title: 'Objective', sentences: [
    ['BP 124/78.', ['L16']],
    ['Fundoscopy normal. Bilateral pericranial and neck muscle tightness; no meningism.', ['L16']],
  ] },
  { key: 'A', title: 'Assessment', sentences: [
    ['Tension-type headache, frequent episodic.', ['L17']],
    ['Risk of medication-overuse headache from near-daily ibuprofen.', ['L10', 'L17']],
  ] },
  { key: 'P', title: 'Plan', sentences: [
    ['Limit ibuprofen to no more than 2 days per week.', ['L19']],
    ['Screen breaks, sleep target 7 h; headache diary for 4 weeks.', ['L19']],
    ['Review in 4 weeks with diary, sooner if red-flag symptoms develop.', ['L20']],
  ] },
];

export const CODES = [
  { code: 'G44.2', label: 'Tension-type headache', ev: ['L17'] },
  { code: 'Z91.14', label: 'Risk of medication overuse (ibuprofen)', ev: ['L10'] },
];

const enc = (id, h, m, patient, age, reason, status, docMinutes = null, extra = {}) =>
  ({ id, start: day(0, h, m), patient, age, reason, status, docMinutes, clinician: CLINICIAN, ...extra });

export function seed() {
  return {
    encounters: [
      enc('E-0910', 9, 10, 'Joaquín Alvarez', 58, 'Knee pain', 'Signed', 1.4),
      enc('E-0950', 9, 50, 'Rui Chen', 63, 'Diabetes review', 'Signed', 2.1),
      enc('E-1030', 10, 30, 'Folake Adeyemi', 34, 'Headaches', 'Transcribed', null, { hasTranscript: true }),
      enc('E-1115', 11, 15, 'Oskar Lindqvist', 41, 'Cough', 'Recording'),
      enc('E-1400', 14, 0, 'Maya Goldberg', 27, 'Contraception review', 'Scheduled'),
      enc('E-1440', 14, 40, 'Samir Haddad', 71, 'Blood pressure follow-up', 'Scheduled'),
    ],
    activeId: 'E-1030',
    notes: {},
    // weekly average documentation minutes per visit (last 8 weeks; Clarion switched on in week 4)
    weekly: [8.9, 9.4, 8.6, 4.1, 2.6, 2.0, 1.7, 1.6],
    afterHours: [6.1, 6.8, 5.9, 3.0, 1.8, 1.2, 0.9, 0.9],
    activity: [],
  };
}
