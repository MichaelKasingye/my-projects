// Brigade POS hero workflow: seat table 12 (more covers than seats is refused), add a starter and the last two duck
// (duck goes 86), try to fire mains before starters (refused), fire both courses, see the tickets on the kitchen
// display, bump them as the kitchen (a server can't), recall and re-bump, mark the courses served, close the check
// split two ways with a tip, and see the covers in Sales.
export default async function heroWorkflow(t) {
  await t.go('#/floor');
  await t.click('[data-table="T12"]');
  await t.waitFor(() => t.$('#bp-seat'), { message: 'seat dialog opens' });
  await t.fill('#bp-seat-covers', '6');
  await t.submit('#bp-seat');
  await t.expectText('#bp-seat-covers-err', 'T12 seats 4');
  await t.fill('#bp-seat-covers', '2');
  await t.submit('#bp-seat');
  await t.expectText('#bp-check-h', 'T12 · 2 covers');

  await t.click('[data-item="burrata"]');
  await t.click('[data-item="duck"]');
  await t.click('[data-item="duck"]');
  await t.expectText('.toast-region', '86');
  t.expect(t.$('[data-item="duck"]').disabled, 'duck is sold out');
  await t.expectText('[data-total]', '$70.00');

  await t.click('[data-fire="2"]');
  await t.expectText('.toast-region', 'Fire starters first');
  await t.click('[data-fire="1"]');
  await t.expectText('.toast-region', '#289 cold');
  await t.click('[data-fire="2"]');
  await t.expectText('.toast-region', '#290 grill');

  await t.go('#/kitchen');
  await t.expectText('[data-ticket="290"]', '2 × Duck breast');
  await t.expectText('[data-ticket="290"]', 'T12');
  await t.click('[data-bump="290"]');
  await t.expectText('.toast-region', 'The kitchen bumps');
  await t.select('#persona', 'Kitchen');
  await t.go('#/kitchen');
  await t.click('[data-bump="289"]');
  await t.click('[data-bump="290"]');
  await t.expectCount('[data-ticket="290"]', 0);
  await t.click('[data-recall="290"]');
  await t.expectCount('[data-ticket="290"]', 1);
  await t.click('[data-bump="290"]');

  await t.select('#persona', 'Server');
  await t.go('#/order/T12');
  await t.click('[data-close-check]');
  await t.expectText('.toast-region', 'not been served');
  await t.click('[data-served="1"]');
  await t.click('[data-served="2"]');
  await t.click('[data-close-check]');
  await t.waitFor(() => t.$('#bp-close'), { message: 'close dialog opens' });
  await t.fill('#bp-close-split', '3');
  await t.submit('#bp-close');
  await t.expectText('#bp-close-split-err', '2');
  await t.fill('#bp-close-split', '2');
  await t.select('#bp-close-tip', '15');
  await t.expectText('[data-close-sum]', '$80.50, $40.25 each');
  await t.submit('#bp-close');
  await t.expectText('[data-table="T12"]', 'Free');

  await t.go('#/sales');
  await t.expectText('[data-kpi="Covers tonight"]', '46');
  await t.expectText('[data-kpi="Takings, closed checks"]', '$1,359.00');
}
