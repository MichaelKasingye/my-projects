// Halden Care hero workflow: read a result, request a refill, see it everywhere, approve it as the coordinator, book a follow-up.
export default async function heroWorkflow(t) {
  await t.go('#/results');
  await t.click('tr[data-id="LAB-5512"]');
  await t.expectText('[data-summary-ai]', 'HbA1c is 6.1');
  await t.expectText('dialog[open]', 'Not medical advice');
  await t.expectCount('dialog[open] [data-trend] svg', 1);
  await t.click('dialog[open] [data-close]');

  await t.go('#/medications');
  await t.click('[data-refill="RX-3101"]');
  await t.expectText('dialog[open]', 'Simulated — no real transaction');
  await t.fill('#hc-refill-note', 'Travelling from the 20th');
  await t.click('[data-confirm-refill]');
  await t.expectText('[data-med="RX-3101"]', 'Refill requested');
  await t.expectText('[data-history]', 'Requested');

  await t.go('#/overview');
  await t.expectText('[data-open-requests]', 'Atorvastatin 20 mg');
  await t.expectText('[data-timeline]', 'Refill requested: Atorvastatin 20 mg');
  await t.go('#/messages');
  await t.expectText('[data-list]', 'Refill request');

  await t.select('[data-persona]', 'Care coordinator');
  await t.go('#/medications');
  await t.click('[data-queue] [data-approve="1"]');
  await t.expectText('[data-history]', 'Approved');
  await t.expectText('[data-med="RX-3101"]', '33 days left');
  await t.select('[data-persona]', 'Patient');

  await t.go('#/appointments');
  await t.click('[data-slot="0:540"]');
  await t.submit('#sch-book');
  await t.expectText('.cal', 'Follow-up');
  // a taken time offers no booking button, so it cannot be double-booked from the calendar
  t.expect(!t.$('[data-slot="0:540"]'), 'the 09:00 slot is no longer bookable');
  t.expect(!t.$('[data-slot="0:660"]'), 'the existing 11:00 visit is not bookable');
  t.expect(t.$('.cal [data-tone="muted"]'), 'other patients\u2019 visits are shown as unavailable');
}
