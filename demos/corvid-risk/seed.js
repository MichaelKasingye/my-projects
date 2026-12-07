// Corvid Risk: fictional motor and property claims, scored with reasons, linked through shared phones, addresses,
// repairers and bank accounts. One ring shares a phone across four claims; another runs through one body shop.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

export const KINDS = { phone: 'Phone', address: 'Address', repairer: 'Repairer', bank: 'Bank account' };

export const ENTITIES = [
  { id: 'ph1', kind: 'phone', label: '+1 555 0148' },
  { id: 'ph2', kind: 'phone', label: '+1 555 0193' },
  { id: 'ph3', kind: 'phone', label: '+1 555 0127' },
  { id: 'ph4', kind: 'phone', label: '+1 555 0110' },
  { id: 'ph5', kind: 'phone', label: '+1 555 0172' },
  { id: 'ad1', kind: 'address', label: '41 Wexley Court, Unit 2' },
  { id: 'ad2', kind: 'address', label: '9 Marlow Street' },
  { id: 'ad3', kind: 'address', label: '220 Fenwick Avenue' },
  { id: 'ad4', kind: 'address', label: '17 Ashby Road' },
  { id: 'ad5', kind: 'address', label: '3 Quarry Lane' },
  { id: 'rp1', kind: 'repairer', label: 'Apex Collision Centre' },
  { id: 'rp2', kind: 'repairer', label: 'Quickline Body Works' },
  { id: 'rp3', kind: 'repairer', label: 'Harlow Motors' },
  { id: 'bk1', kind: 'bank', label: 'Account ••4471' },
  { id: 'bk2', kind: 'bank', label: 'Account ••9025' },
  { id: 'bk3', kind: 'bank', label: 'Account ••3318' },
];

const a = (id, claimant, type, amount, lossDays, score, reasons, links, status = 'New') =>
  ({ id, claimant, type, amount, lossDate: day(lossDays), reported: day(lossDays + 1, 14), score, reasons, links, status, caseId: '' });

export function seed() {
  return {
    alerts: [
      a('CL-55120', 'Marcus Delane', 'Motor, rear-end whiplash', 14800, -6, 94,
        [{ text: 'Phone shared with 3 other claims this year', weight: 38 }, { text: 'Same repairer as 2 linked claims', weight: 22 }, { text: 'Injury claimed with no police report', weight: 14 }], ['ph1', 'ad1', 'rp2', 'bk1']),
      a('CL-55104', 'Tessa Worrall', 'Motor, rear-end whiplash', 12950, -19, 87,
        [{ text: 'Phone shared with 3 other claims this year', weight: 38 }, { text: 'Address shared with CL-55088', weight: 20 }, { text: 'Policy bought 23 days before the loss', weight: 16 }], ['ph1', 'ad1', 'rp2', 'bk2']),
      a('CL-55088', 'Dion Farrar', 'Motor, low-speed collision', 9400, -33, 81,
        [{ text: 'Phone shared with 3 other claims this year', weight: 38 }, { text: 'Address shared with CL-55104', weight: 20 }, { text: 'Same payout account as CL-55120', weight: 15 }], ['ph1', 'ad1', 'rp1', 'bk1']),
      a('CL-55061', 'Kirsty Hamblin', 'Motor, rear-end whiplash', 11200, -51, 76,
        [{ text: 'Phone shared with 3 other claims this year', weight: 38 }, { text: 'Claimant also a witness on CL-55088', weight: 18 }], ['ph1', 'ad2', 'rp2', 'bk3'], 'Review'),
      a('CL-55097', 'Ana Ferreira', 'Motor, side impact', 18600, -12, 88,
        [{ text: 'Repairer linked to 3 high-score claims', weight: 30 }, { text: 'Estimate 2.4 times the model average', weight: 26 }, { text: 'Photos taken before the reported loss date', weight: 20 }], ['ph2', 'ad3', 'rp1']),
      a('CL-55072', 'Joel Barrow', 'Motor, side impact', 15300, -28, 69,
        [{ text: 'Repairer linked to 3 high-score claims', weight: 30 }, { text: 'Estimate 1.9 times the model average', weight: 18 }], ['ph3', 'ad4', 'rp1']),
      a('CL-55031', 'Priya Shah', 'Property, water damage', 7200, -9, 72,
        [{ text: 'Loss 9 days after inception', weight: 34 }, { text: 'Contents value higher than declared', weight: 20 }], ['ph4', 'ad5'], 'Review'),
      a('CL-55015', 'Owen Pryce', 'Motor, theft', 21500, -15, 58,
        [{ text: 'Vehicle bought for cash 6 weeks ago', weight: 22 }, { text: 'Keys not provided', weight: 18 }], ['ph5', 'rp3']),
      a('CL-54988', 'Hana Novak', 'Property, burglary', 4300, -40, 41,
        [{ text: 'Reported 11 days after the loss', weight: 20 }], ['ph5'], 'Closed'),
    ],
    cases: [
      { id: 'CS-301', title: 'Staged collisions, Northfield', stage: 'Referred', alerts: [], exposure: 64800, opened: day(-48), notes: ['Referred to state fraud bureau with five linked claims.'] },
      { id: 'CS-305', title: 'Inflated estimates, one repairer', stage: 'Investigating', alerts: [], exposure: 38200, opened: day(-20), notes: ['Requested invoices from two parts suppliers.'] },
      { id: 'CS-299', title: 'Contents inflation, flood claims', stage: 'Closed – confirmed', alerts: [], exposure: 22600, opened: day(-75), notes: ['Two claims withdrawn after interview.'] },
      { id: 'CS-296', title: 'Late reporting cluster', stage: 'Closed – cleared', alerts: [], exposure: 9800, opened: day(-90), notes: ['Explained by a postal strike.'] },
    ],
    history: { confirmed: 23, cleared: 33, prevented: 1720000 },
    __seq: 310,
    since: hoursAgo(0),
  };
}
