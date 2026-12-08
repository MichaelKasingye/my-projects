// Murmuration seed: a fictional homeware shop (Fernhill Goods) with 12,400 contacts. Flows are step lists; a live flow
// keeps its published steps while edits sit in a draft until they are put live. Segment sizes come from the rule model
// in store.js so a new segment is sized the same way as the seeded ones.
import { day } from '../../assets/js/core/seed.js';

export const SHOP = 'Fernhill Goods';

export const seed = () => ({
  openFlow: 'F-1',
  flows: [
    {
      id: 'F-1', name: 'Welcome', trigger: 'Subscribed', status: 'Live', entrants: 1460, aov: 64, rate: 0.07, segment: '',
      steps: [
        { kind: 'email', subject: 'Welcome to Fernhill Goods' },
        { kind: 'wait', hours: 48 },
        { kind: 'email', subject: 'How our linen is made' },
        { kind: 'wait', hours: 72 },
        { kind: 'condition', test: 'Placed an order' },
        { kind: 'email', subject: 'Your first-order 10% is still waiting' },
      ],
      draft: null,
    },
    {
      id: 'F-2', name: 'Abandoned cart', trigger: 'Checkout started', status: 'Live', entrants: 2100, aov: 98, rate: 0.06, segment: '',
      steps: [
        { kind: 'wait', hours: 1 },
        { kind: 'email', subject: 'You left something in your basket' },
        { kind: 'wait', hours: 24 },
        { kind: 'condition', test: 'Placed an order' },
        { kind: 'email', subject: 'Still thinking it over?' },
      ],
      draft: null,
    },
    {
      id: 'F-3', name: 'Post-purchase', trigger: 'Order fulfilled', status: 'Live', entrants: 1720, aov: 71, rate: 0.03, segment: '',
      steps: [
        { kind: 'wait', hours: 120 },
        { kind: 'email', subject: 'Caring for your new linen' },
        { kind: 'wait', hours: 336 },
        { kind: 'email', subject: 'Pieces that go with your order' },
      ],
      draft: null,
    },
    {
      id: 'F-4', name: 'Win-back', trigger: '90 days inactive', status: 'Draft', entrants: 640, aov: 82, rate: 0.04, segment: 'SG-2',
      steps: [
        { kind: 'email', subject: 'We have missed you' },
        { kind: 'wait', hours: 96 },
      ],
      draft: null,
    },
  ],
  segments: [
    { id: 'SG-1', name: 'VIP customers', rule: { kind: 'spent', n: 500 } },
    { id: 'SG-2', name: 'Lapsed buyers', rule: { kind: 'lastOrder', n: 120 } },
    { id: 'SG-3', name: 'Cart abandoners, 7 days', rule: { kind: 'checkout', n: 7 } },
    { id: 'SG-4', name: 'Newsletter only', rule: { kind: 'never', n: 0 } },
    { id: 'SG-5', name: 'SMS subscribers', rule: { kind: 'sms', n: 0 } },
    { id: 'SG-6', name: 'Repeat buyers', rule: { kind: 'orders', n: 2 } },
  ],
  campaigns: [
    { id: 'C-40', name: 'March newsletter', channel: 'Email', segment: 'SG-4', content: 'Spring tables, set simply', status: 'Sent', sendAt: day(-28, 10), sent: 5240, opens: 2148, clicks: 262, revenue: 2310, unsubs: 6 },
    { id: 'C-41', name: 'Spring linen drop', channel: 'Email', segment: 'SG-1', content: 'First look: washed linen in clay and moss', status: 'Sent', sendAt: day(-12, 10), sent: 515, opens: 302, clicks: 88, revenue: 6420, unsubs: 0 },
    { id: 'C-42', name: 'Weekend sale reminder', channel: 'SMS', segment: 'SG-5', content: 'Fernhill: 20% off throws ends Sunday. Reply STOP to opt out', status: 'Sent', sendAt: day(-5, 11), sent: 2960, opens: 0, clicks: 331, revenue: 4980, unsubs: 10 },
    { id: 'C-43', name: 'New arrivals: stoneware', channel: 'Email', segment: 'SG-6', content: 'Stoneware, glazed by hand', status: 'Scheduled', sendAt: day(2, 10), sent: 0, opens: 0, clicks: 0, revenue: 0, unsubs: 0 },
    { id: 'C-44', name: 'We miss you', channel: 'Email', segment: 'SG-2', content: 'A little something to come back to', status: 'Draft', sendAt: '', sent: 0, opens: 0, clicks: 0, revenue: 0, unsubs: 0 },
  ],
  __seq: 44,
});
