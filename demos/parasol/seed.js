// Parasol: one fictional renters policy, its past claims and an empty quote and claim chat.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

export const HOLDER = 'Zoe Achterberg';
export const ACCOUNT = '4417';

/** Coverage lines on the policy. `used` is what has been paid this policy year. */
export const COVERAGES = [
  { key: 'property', item: 'Personal property', limit: 25000, deductible: 250, explain: 'Your belongings at home or with you, up to $25,000 a year. You pay the first $250 of each claim.' },
  { key: 'liability', item: 'Liability', limit: 100000, deductible: 0, explain: 'If you accidentally injure someone or damage their property, Parasol pays up to $100,000, including legal costs.' },
  { key: 'loss', item: 'Loss of use', limit: 5000, deductible: 0, explain: 'If your home cannot be lived in after a covered event, Parasol pays for a hotel and meals up to $5,000.' },
  { key: 'bike', item: 'Bicycle rider', limit: 1500, deductible: 100, explain: 'Bicycles stolen or damaged away from home, up to $1,500 a year, if they were locked. You pay the first $100.' },
];

export function seed() {
  return {
    policy: {
      id: 'PRS-40718', holder: HOLDER, address: '14 Larchmont Row, Apt 3B', type: 'Renters', start: day(-212), renews: day(153),
      monthly: 21.6, paidTo: day(18), used: { property: 640, liability: 0, loss: 0, bike: 0 },
    },
    claims: [
      { id: 'CLM-2231', type: 'Water damage', item: 'Laptop and rug, burst pipe upstairs', coverage: 'property', reported: day(-96, 19, 20), status: 'Paid', claimed: 890, payout: 640,
        decision: 'Covered under Personal property. $890 claimed, minus the $250 deductible.', handledBy: 'Instant review' },
      { id: 'CLM-2318', type: 'Accidental damage', item: 'Cracked phone screen', coverage: 'property', reported: day(-41, 12, 5), status: 'Declined', claimed: 180, payout: 0,
        decision: 'Not covered: accidental damage to phones is excluded. $180 is also below the $250 deductible.', handledBy: 'Instant review' },
    ],
    quoteChat: [],
    quote: { stage: 'start', answers: {} },
    quotes: [],
    claimFlow: null,
    __seq: 2400,
    lastClaim: '',
    since: hoursAgo(0),
  };
}
