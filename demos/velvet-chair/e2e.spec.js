// Velvet Chair hero workflow: book a balayage with Noor at 14:00 tomorrow, see the slot blocked in the
// salon calendar, have an overlapping booking refused, find it in My appointments, then pay for today's visit.
export default async function heroWorkflow(t) {
  await t.go('#/discover');
  await t.click('[data-select="atelier-nouveau"]');
  await t.expectText('.vc-salon-name', 'Atelier Nouveau');
  await t.click('[data-service="an-balayage"]');
  await t.click('[data-stylist="noor"]');
  await t.click('[data-day="1"]');
  // radio groups follow the arrow-key pattern
  await t.press('[data-day="1"]', 'ArrowRight');
  await t.expectCount('[data-day="2"][aria-checked="true"]', 1);
  t.expect(t.doc.activeElement === t.$('[data-day="2"]'), 'focus moved with the selection');
  await t.click('[data-day="1"]');
  // Noor is busy 9:30, 11:00–12:30 and 17:00: a 150-minute balayage at 11:00 or 16:00 must not be offered
  t.expect(!t.$('[data-time="660"]'), '11:00 is not offered (Noor is busy)');
  t.expect(!t.$('[data-time="960"]'), '16:00 is not offered (runs into 17:00)');
  await t.click('[data-time="840"]');
  await t.click('[data-confirm]');
  await t.expectText('[data-confirmed]', 'Balayage with Noor');
  t.expect(!t.$('[data-time="840"]'), '14:00 is no longer offered after booking');

  // clients see availability only; salon staff manage the diary
  await t.go('#/calendar');
  await t.expectText('.cal', 'Your appointment');
  await t.expectNoText('.cal', 'R. Patel');
  t.expect(!t.$('.cal [data-slot]'), 'clients cannot add bookings in the salon calendar');
  await t.select('[data-persona]', 'Salon');
  await t.expectText('.cal', 'Leonie Brandt');
  const cols = t.$$('.cal > .label').map((h) => h.textContent.trim());
  const ci = cols.findIndex((c) => c.startsWith('Noor'));
  t.expect(ci >= 0, 'Noor has a column');
  t.expect(!t.$(`[data-slot="${ci}:840"]`), 'the booked 14:00 slot offers no booking button');
  // a 90-minute booking at 13:00 would run into the balayage: refused
  await t.click(`[data-slot="${ci}:780"]`);
  await t.fill('#sch-book-client', 'J. Weber');
  await t.select('#sch-book-duration', '90');
  await t.submit('#sch-book');
  await t.expectText('dialog[open] .field-error', 'Conflict');
  await t.click('dialog[open] [data-close]');
  await t.select('[data-persona]', 'Client');

  await t.go('#/appointments');
  await t.expectText('[data-rows]', 'Balayage');
  await t.expectText('[data-rows]', 'Booked');

  // tomorrow's balayage cannot be paid yet; today's cut can
  await t.go('#/checkout');
  t.expect(!t.$$('[data-visit] option').some((o) => o.textContent.includes('Balayage')), 'future visits are not offered at checkout');
  await t.click('[data-product-add="p-mask"]');
  await t.click('[data-tip="15"]');
  await t.expectText('[data-total]', '106');
  await t.click('[data-pay]');
  await t.expectText('[data-receipt]', 'Simulated');
  await t.go('#/appointments');
  await t.expectText('[data-rows]', 'Paid');
}
