// Ridgeway Agency: a fictional independent agency's book. Renewals sit 90 days out in stages; commissions come from carrier statements.
import { day } from '../../assets/js/core/seed.js';

export const STAGES = ['Not started', 'Contacted', 'Marketing', 'Quoting', 'Bound', 'Lost'];
export const CARRIERS = [
  { id: 'harbourline', name: 'Harbourline Mutual', rate: 0.12 },
  { id: 'keystone', name: 'Keystone Casualty', rate: 0.1 },
  { id: 'bluefield', name: 'Bluefield Insurance', rate: 0.15 },
  { id: 'meridian', name: 'Meridian Specialty', rate: 0.11 },
];

const c = (id, name, kind, contact, city, since, owner, claims = 0) => ({ id, name, kind, contact, city, since, owner, claims, activity: [] });

export function seed() {
  const s = {
    clients: [
      c('castellan', 'Castellan Bakery', 'Business', 'Ines Duarte', 'Asheville, NC', day(-2900), 'Leila Nasser'),
      c('mehta', 'Mehta Household', 'Household', 'Ravi Mehta', 'Greenville, SC', day(-1500), 'Kofi Boateng', 1),
      c('northgate', 'Northgate Clinic', 'Business', 'Dr. Hana Watanabe', 'Asheville, NC', day(-700), 'Leila Nasser'),
      c('fjord', 'Fjord Freight', 'Business', 'Lars Lindqvist', 'Spartanburg, SC', day(-1100), 'Leila Nasser', 2),
      c('okafor', 'Okafor Household', 'Household', 'Amara Okafor', 'Hendersonville, NC', day(-400), 'Kofi Boateng'),
      c('pinecrest', 'Pinecrest Dental', 'Business', 'Dr. Mateo Rossi', 'Boone, NC', day(-3400), 'Leila Nasser'),
      c('rivera', 'Rivera Household', 'Household', 'Lucía Herrera', 'Asheville, NC', day(-220), 'Kofi Boateng'),
      c('summit', 'Summit Print Works', 'Business', 'Noor Haddad', 'Greenville, SC', day(-1800), 'Leila Nasser', 1),
    ],
    policies: [
      { id: 'BOP-55120', client: 'castellan', line: 'Business owners', carrier: 'harbourline', premium: 3960, expires: day(24), status: 'Renewing' },
      { id: 'HO-20981', client: 'mehta', line: 'Homeowners', carrier: 'bluefield', premium: 2140, expires: day(29), status: 'Renewing' },
      { id: 'PA-20982', client: 'mehta', line: 'Personal auto', carrier: 'bluefield', premium: 1880, expires: day(29), status: 'Renewing' },
      { id: 'PL-77310', client: 'northgate', line: 'Professional liability', carrier: 'meridian', premium: 8650, expires: day(57), status: 'Renewing' },
      { id: 'CA-31407', client: 'fjord', line: 'Commercial auto', carrier: 'keystone', premium: 22400, expires: day(64), status: 'Renewing' },
      { id: 'HO-21550', client: 'okafor', line: 'Homeowners', carrier: 'harbourline', premium: 1720, expires: day(81), status: 'Renewing' },
      { id: 'BOP-54002', client: 'pinecrest', line: 'Business owners', carrier: 'harbourline', premium: 5480, expires: day(196), status: 'Active' },
      { id: 'RE-10044', client: 'rivera', line: 'Renters', carrier: 'bluefield', premium: 240, expires: day(145), status: 'Active' },
      { id: 'GL-60218', client: 'summit', line: 'General liability', carrier: 'keystone', premium: 4120, expires: day(-12), status: 'Active' },
    ],
    renewals: [
      { id: 'R-1', policy: 'BOP-55120', stage: 'Quoting', nextStep: 'Send Harbourline and Keystone options to Ines', touched: day(-2),
        quotes: [{ carrier: 'harbourline', premium: 4180 }, { carrier: 'keystone', premium: 4390 }] },
      { id: 'R-2', policy: 'HO-20981', stage: 'Contacted', nextStep: 'Confirm roof replacement year', touched: day(-6), quotes: [] },
      { id: 'R-3', policy: 'PA-20982', stage: 'Contacted', nextStep: 'Add teenage driver details', touched: day(-6), quotes: [] },
      { id: 'R-4', policy: 'PL-77310', stage: 'Not started', nextStep: 'Request updated headcount', touched: day(-31), quotes: [] },
      { id: 'R-5', policy: 'CA-31407', stage: 'Marketing', nextStep: 'Waiting on Meridian loss-run review', touched: day(-4), quotes: [{ carrier: 'keystone', premium: 26100 }] },
      { id: 'R-6', policy: 'HO-21550', stage: 'Not started', nextStep: 'Renewal letter goes out at 60 days', touched: day(-40), quotes: [] },
      { id: 'R-7', policy: 'GL-60218', stage: 'Lost', nextStep: 'Moved to a direct writer on price', touched: day(-15), quotes: [{ carrier: 'keystone', premium: 4690 }] },
    ],
    commissions: [
      { id: 'CM-801', policy: 'BOP-54002', carrier: 'harbourline', premium: 5480, kind: 'Renewal', period: 'Last month', expected: 658, statement: 658, received: 658, status: 'Received' },
      { id: 'CM-802', policy: 'RE-10044', carrier: 'bluefield', premium: 240, kind: 'New business', period: 'Last month', expected: 36, statement: 36, received: 36, status: 'Received' },
      { id: 'CM-803', policy: 'PL-77310', carrier: 'meridian', premium: 8650, kind: 'Endorsement', period: 'Last month', expected: 182, statement: 140, received: 140, status: 'Short paid' },
      { id: 'CM-804', policy: 'HO-21550', carrier: 'harbourline', premium: 1720, kind: 'Installment', period: 'This month', expected: 52, statement: 52, received: 0, status: 'Expected' },
      { id: 'CM-805', policy: 'CA-31407', carrier: 'keystone', premium: 22400, kind: 'Audit', period: 'This month', expected: 310, statement: 310, received: 0, status: 'Expected' },
      { id: 'CM-806', policy: 'HO-20981', carrier: 'bluefield', premium: 2140, kind: 'Installment', period: 'This month', expected: 80, statement: 0, received: 0, status: 'Expected' },
    ],
    __seq: 900,
  };
  s.clients.find((x) => x.id === 'castellan').activity = [
    { at: day(-2, 15, 10), kind: 'Call', text: 'Ines wants to keep the same limits; asked about spoilage cover.' },
    { at: day(-9, 10, 0), kind: 'Email', text: 'Sent renewal questionnaire. Returned same day.' },
  ];
  s.clients.find((x) => x.id === 'fjord').activity = [{ at: day(-4, 11, 30), kind: 'Note', text: 'Two at-fault claims this year; Keystone up 16.5%. Marketing to Meridian.' }];
  return s;
}
