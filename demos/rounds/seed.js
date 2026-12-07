// Rounds: a fictional verified clinician directory, professional feed, secure threads and referrals.
import { hoursAgo, minutesAgo } from '../../assets/js/core/seed.js';

export const ME = 'Dr. Kwame Asante';

const doc = (id, name, specialty, hospital, city, languages, reply, accepts = true) => ({ id, name, specialty, hospital, city, languages, reply, accepts, verified: true });

export function seed() {
  return {
    clinicians: [
      doc('solberg', 'Dr. Ingrid Solberg', 'Cardiology', "St. Brigid's", 'Tallinn', 'English, Norwegian', '35 min'),
      doc('mendes', 'Dr. Rafael Mendes', 'Cardiology', 'Harbour General', 'Porto', 'Portuguese, English', '2 h'),
      doc('lin', 'Dr. Mei Lin', 'Cardiology', 'Eastfield Medical', 'Penang', 'English, Mandarin', '1 h'),
      doc('demir', 'Dr. Yusuf Demir', 'Cardiology', 'Valley Clinic', 'Izmir', 'Turkish, English', '4 h', false),
      doc('okeke', 'Dr. Chidi Okeke', 'Nephrology', "St. Brigid's", 'Tallinn', 'English, Igbo', '50 min'),
      doc('varga', 'Dr. Lili Varga', 'Endocrinology', 'Harbour General', 'Porto', 'English, Hungarian', '3 h'),
      doc('tanaka', 'Dr. Ren Tanaka', 'Gastroenterology', 'Eastfield Medical', 'Penang', 'English, Japanese', '1 h'),
      doc('novak', 'Dr. Petra Novak', 'Neurology', "St. Brigid's", 'Tallinn', 'English, Czech', '2 h'),
      doc('bakare', 'Dr. Tunde Bakare', 'Respiratory medicine', 'Valley Clinic', 'Izmir', 'English, Yoruba', '45 min'),
      doc('costa', 'Dr. Lucía Costa', 'Rheumatology', 'Harbour General', 'Porto', 'Spanish, Portuguese, English', '1 day'),
      doc('sato', 'Dr. Emi Sato', 'Haematology', 'Eastfield Medical', 'Penang', 'English, Japanese', '2 h'),
      doc('dlamini', 'Dr. Sipho Dlamini', 'Infectious diseases', "St. Brigid's", 'Tallinn', 'English, isiZulu', '30 min'),
      doc('weiss', 'Sr. Hanna Weiss', 'Heart failure nursing', "St. Brigid's", 'Tallinn', 'English, German', '20 min'),
      doc('mehta', 'Dr. Arjun Mehta', 'Geriatrics', 'Valley Clinic', 'Izmir', 'English, Hindi', '3 h'),
    ],
    posts: [
      { id: 'p1', author: 'Dr. Petra Novak', at: hoursAgo(2), tag: 'Case discussion', title: 'Recurrent syncope in a 24-year-old runner',
        text: 'Normal ECG and echo, two episodes after exertion. Tilt test next week. Anyone using implantable loop recorders this early? Patient details are in our record, not here.', reactions: 14, comments: [
          { author: 'Dr. Ingrid Solberg', text: 'Exercise test first; we would hold the loop recorder unless it reproduces.', at: hoursAgo(1) }] },
      { id: 'p2', author: 'Dr. Chidi Okeke', at: hoursAgo(6), tag: 'Guideline update', title: 'SGLT2 inhibitors in CKD: our local pathway is live',
        text: 'eGFR thresholds and the sick-day rules leaflet are on the renal intranet page. Ask us before stopping in AKI.', reactions: 31, comments: [] },
      { id: 'p3', author: 'Sr. Hanna Weiss', at: hoursAgo(20), tag: 'Service', title: 'Heart failure nurse clinic now takes direct referrals',
        text: 'Tuesday and Thursday mornings at St. Brigid’s. Diuretic titration and daily weights coaching.', reactions: 9, comments: [] },
      { id: 'p4', author: 'Dr. Sipho Dlamini', at: hoursAgo(30), tag: 'Alert', title: 'Measles exposure, ED waiting area, Saturday 14:00–18:00',
        text: 'Contacts are being traced. Check immunity in exposed pregnant staff and patients.', reactions: 22, comments: [] },
    ],
    threads: [
      { id: 't1', subject: 'Re: query hyperkalaemia, bed 12', from: 'Dr. Chidi Okeke', status: 'Open', at: minutesAgo(40), unread: true, tag: 'Advice',
        messages: [{ from: ME, me: true, text: 'K 6.1 on repeat, on ramipril and spironolactone. ECG unchanged. Hold both?', at: hoursAgo(2) },
          { from: 'Dr. Chidi Okeke', text: 'Yes, hold both, repeat in 6 h, low-K diet. Call me if above 6.5 or ECG changes.', at: minutesAgo(40) }] },
      { id: 't2', subject: 'Clinic letter for Mr. D. (initials only)', from: 'Dr. Lili Varga', status: 'Waiting', at: hoursAgo(26), tag: 'Referral',
        messages: [{ from: 'Dr. Lili Varga', text: 'Seen in endocrine clinic. Letter uploaded to the record; HbA1c target 58.', at: hoursAgo(26) }] },
    ],
    referrals: [
      { id: 'RF-4410', to: 'lin', patient: 'M, 67', urgency: 'Routine', question: 'Palpitations, 24 h tape shows runs of SVT. Ablation candidate?', status: 'Accepted', at: hoursAgo(72), threadId: '' },
      { id: 'RF-4398', to: 'demir', patient: 'F, 52', urgency: 'Soon (2 weeks)', question: 'Exertional chest tightness, borderline exercise test.', status: 'Redirected', at: hoursAgo(120), threadId: '', note: 'Not taking referrals this month; suggested Dr. Mendes.' },
    ],
    __seq: 4500,
    activity: [],
  };
}
