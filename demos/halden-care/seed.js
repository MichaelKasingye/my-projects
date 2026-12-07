// Halden Care: deterministic fictional patient record for Amara Okafor. Dates are relative to today.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

export const CLINICIANS = [
  { id: 'whitfield', name: 'Dr. Lena Whitfield', role: 'GP' },
  { id: 'asante', name: 'Kofi Asante', role: 'Practice nurse' },
  { id: 'iyer', name: 'Dr. Ravi Iyer', role: 'Cardiology' },
];

/** status of a lab value against its reference range */
export function rangeStatus(r) {
  if (r.high !== null && r.value > r.high) return 'High';
  if (r.low !== null && r.value < r.low) return 'Low';
  return 'Normal';
}

const lab = (id, test, panel, value, unit, low, high, history, daysAgo, orderedBy = 'Dr. Lena Whitfield') => {
  const r = { id, test, panel, value, unit, low, high, history, collected: day(-daysAgo, 8, 20), orderedBy, viewed: daysAgo > 3 };
  r.reference = low === null ? `< ${high}` : high === null ? `> ${low}` : `${low}–${high}`;
  r.status = rangeStatus(r);
  return r;
};

export function seed() {
  return {
    patient: { name: 'Amara Okafor', born: '14 Mar 1979', mrn: 'HC-208-4471', practice: 'Halden Riverside Practice', gp: 'Dr. Lena Whitfield', pharmacy: 'Riverside Pharmacy, Mill Lane' },
    results: [
      lab('LAB-5512', 'HbA1c', 'Diabetes monitoring', 6.1, '%', 4.0, 5.6, [6.6, 6.4, 6.3, 6.1], 2),
      lab('LAB-5513', 'Fasting glucose', 'Diabetes monitoring', 6.4, 'mmol/L', 3.9, 5.5, [7.1, 6.9, 6.6, 6.4], 2),
      lab('LAB-5514', 'LDL cholesterol', 'Lipid panel', 2.4, 'mmol/L', null, 3.0, [3.6, 3.1, 2.7, 2.4], 2),
      lab('LAB-5515', 'HDL cholesterol', 'Lipid panel', 1.3, 'mmol/L', 1.0, null, [1.1, 1.2, 1.2, 1.3], 2),
      lab('LAB-5516', 'Triglycerides', 'Lipid panel', 1.6, 'mmol/L', null, 1.7, [2.1, 1.9, 1.8, 1.6], 2),
      lab('LAB-5408', 'eGFR', 'Kidney function', 88, 'mL/min', 60, null, [91, 90, 87, 88], 34),
      lab('LAB-5409', 'Creatinine', 'Kidney function', 72, 'µmol/L', 45, 90, [70, 69, 74, 72], 34),
      lab('LAB-5410', 'Potassium', 'Kidney function', 5.3, 'mmol/L', 3.5, 5.2, [4.6, 4.8, 5.0, 5.3], 34),
      lab('LAB-5300', 'TSH', 'Thyroid', 2.1, 'mIU/L', 0.4, 4.0, [2.4, 2.2, 2.0, 2.1], 96),
      lab('LAB-5301', 'Vitamin D', 'Bone health', 41, 'nmol/L', 50, 125, [32, 35, 38, 41], 96),
      lab('LAB-5302', 'Haemoglobin', 'Full blood count', 128, 'g/L', 120, 150, [124, 126, 127, 128], 96),
    ],
    medications: [
      { id: 'RX-3101', name: 'Atorvastatin 20 mg', purpose: 'cholesterol', dose: '1 tablet at night', prescriber: 'Dr. Lena Whitfield', refillsLeft: 2, supplyDays: 5, quantity: 28, status: 'Active', lastFilled: day(-23) },
      { id: 'RX-3102', name: 'Metformin 500 mg', purpose: 'blood sugar', dose: '1 tablet twice daily with meals', prescriber: 'Dr. Lena Whitfield', refillsLeft: 4, supplyDays: 21, quantity: 56, status: 'Active', lastFilled: day(-7) },
      { id: 'RX-3103', name: 'Lisinopril 10 mg', purpose: 'blood pressure', dose: '1 tablet in the morning', prescriber: 'Dr. Ravi Iyer', refillsLeft: 1, supplyDays: 12, quantity: 28, status: 'Active', lastFilled: day(-16) },
      { id: 'RX-3104', name: 'Colecalciferol 1,000 IU', purpose: 'Vitamin D', dose: '1 capsule daily', prescriber: 'Kofi Asante', refillsLeft: 0, supplyDays: 40, quantity: 90, status: 'Active', lastFilled: day(-50) },
    ],
    refills: [
      { id: 'RF-1188', medId: 'RX-3102', medName: 'Metformin 500 mg', requestedAt: day(-8, 19, 5), status: 'Collected', pharmacy: 'Riverside Pharmacy, Mill Lane', decidedBy: 'Dr. Lena Whitfield', decidedAt: day(-8, 22, 40) },
    ],
    threads: [
      { id: 'T-4021', subject: 'Your HbA1c result', from: 'Dr. Lena Whitfield', status: 'Open', unread: true, at: hoursAgo(20), tag: 'Results',
        messages: [{ from: 'Dr. Lena Whitfield', at: hoursAgo(20), text: 'Hi Amara, your HbA1c is down to 6.1% from 6.6% a year ago. That is real progress. It is still just above range, so let us keep the metformin as it is and review in three months.' }] },
      { id: 'T-4017', subject: 'Potassium slightly high', from: 'Kofi Asante', status: 'Pending', at: day(-30, 11, 12), tag: 'Results',
        messages: [{ from: 'Kofi Asante', at: day(-30, 11, 12), text: 'Your potassium came back at 5.3, just over the range. It is often a sample-handling effect. Could you book a repeat blood test in the next two weeks?' },
          { from: 'Amara Okafor', at: day(-30, 18, 2), text: 'Will do. Is a morning slot better?', me: true }] },
      { id: 'T-3990', subject: 'Metformin ready for collection', from: 'Riverside Pharmacy', status: 'Closed', at: day(-8, 23, 0), tag: 'Pharmacy',
        messages: [{ from: 'Riverside Pharmacy', at: day(-8, 23, 0), text: 'Your Metformin 500 mg (56 tablets) is ready. Collection counter is open 8:00 to 19:00.' }] },
      { id: 'T-3951', subject: 'Flu vaccination clinic', from: 'Front desk', status: 'Closed', at: day(-41, 9, 30), tag: 'Admin',
        messages: [{ from: 'Front desk', at: day(-41, 9, 30), text: 'Saturday flu clinics run through November. You are eligible; book any 10-minute slot with the practice nurse.' }] },
    ],
    appointments: [
      { id: 'AP-7701', resource: 'whitfield', start: day(3, 10, 30), duration: 30, title: 'Diabetes review', status: 'Booked', mode: 'In person', location: 'Room 3' },
      { id: 'AP-7702', resource: 'asante', start: day(1, 8, 30), duration: 30, title: 'Repeat blood test', status: 'Booked', mode: 'In person', location: 'Treatment room' },
      { id: 'AP-7703', resource: 'iyer', start: day(9, 14, 0), duration: 30, title: 'Blood pressure follow-up', status: 'Booked', mode: 'Video', location: 'Video link sent by email' },
      { id: 'AP-7650', resource: 'whitfield', start: day(-34, 9, 0), duration: 30, title: 'Annual check', status: 'Completed', mode: 'In person', location: 'Room 3' },
      { id: 'AP-7704', resource: 'whitfield', start: day(1, 11, 0), duration: 30, title: 'Booked (another patient)', status: 'Booked', mode: 'In person', location: 'Room 3', other: true },
      { id: 'AP-7705', resource: 'whitfield', start: day(1, 14, 30), duration: 60, title: 'Booked (another patient)', status: 'Booked', mode: 'In person', location: 'Room 3', other: true },
    ],
    activity: [
      { id: 'a1', at: hoursAgo(20), text: 'Dr. Lena Whitfield wrote about your HbA1c result', kind: 'message' },
      { id: 'a2', at: day(-2, 14, 5), text: '5 new results posted: diabetes monitoring and lipid panel', kind: 'result' },
      { id: 'a3', at: day(-2, 8, 20), text: 'Blood sample taken at Halden Riverside Practice', kind: 'visit' },
      { id: 'a4', at: day(-8, 22, 40), text: 'Refill approved: Metformin 500 mg', kind: 'refill' },
    ],
  };
}
