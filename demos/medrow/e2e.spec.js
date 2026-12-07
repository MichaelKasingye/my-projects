// Medrow hero workflow: filter to in-network dermatology, book Dr. Varga's Thursday 09:40, see it in My bookings
// and gone from her calendar; cancelling puts the slot back.
export default async function heroWorkflow(t) {
  await t.go('#/search');
  await t.select('#mr-spec', 'Dermatology');
  await t.click('[data-f="network"]');
  await t.expectNoText('[data-results]', 'Samuel Osei'); // out of network
  await t.expectText('[data-results]', 'Elena Varga');
  t.expect(t.$$('[data-pin]').length === t.$$('[data-doc]').length, 'map pins match the list');

  await t.click('[data-doc="varga"] [data-open]');
  await t.expectText('.mr-name', 'Elena Varga');
  const thu = t.$$('[data-slot]').find((b) => b.textContent.trim() === '09:40' && b.closest('.mr-day').querySelector('.mr-dayname').textContent.startsWith('Thu'));
  t.expect(thu, 'Thursday 09:40 is free');
  const slotId = thu.dataset.slot;
  const before = Number(t.text('[data-free]'));
  thu.click();
  await t.expectText('[data-chosen]', 'Thursday');
  await t.click('[data-confirm]');
  await t.expectText('[data-booked]', 'Booked with Dr. Elena Varga');
  t.expect(!t.$(`[data-slot="${slotId}"]`), 'the slot left the calendar');
  t.expect(Number(t.text('[data-free]')) === before - 1, 'open slot count went down');

  await t.go('#/bookings');
  await t.expectText('[data-rows]', 'Elena Varga');
  await t.go('#/alerts');
  await t.expectText('[data-view-body]', 'Watching for earlier slots with Dr. Elena Varga');

  // cancel: the slot returns to the doctor's calendar
  await t.go('#/bookings');
  t.$$('[data-rows] tr[data-id]').find((r) => r.textContent.includes('Elena Varga')).click();
  await t.click('dialog[open] [data-detail-action="1"]');
  await t.expectText('[data-rows]', 'Cancelled');
  await t.go('#/doctor/varga');
  t.expect(t.$(`[data-slot="${slotId}"]`), 'the slot is free again');
}
