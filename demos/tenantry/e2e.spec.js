// Tenantry hero workflow: Elm Court 2A has the only red badge (urgent leak, rent withheld). Assign the leak to the plumber
// (a vendor is required), close it with the fix and cost, see the badge drop to amber and the open count fall, then record
// the withheld rent and see the unit go green.
export default async function heroWorkflow(t) {
  await t.go('#/units');
  await t.expectCount('.tn-unit[data-b="red"]', 1);
  t.expect(t.$('[data-unit="EC-2A"]').dataset.b === 'red', 'Elm Court 2A is the red unit');
  await t.expectText('[data-balance]', '$1,520');
  await t.expectText('[data-unit-panel]', 'rent is held');

  await t.go('#/portfolio');
  await t.expectText('[data-kpi="Open work orders"]', '6');

  await t.go('#/maintenance');
  await t.click('[data-move="WO-2201"][data-to="Assigned"]');
  await t.waitFor(() => t.$('#tn-wo'), { message: 'vendor is asked for' });
  t.expect(t.$('#tn-wo-vendor').value === 'Rivera Plumbing', 'the plumbing vendor is suggested');
  await t.select('#tn-wo-vendor', '');
  await t.submit('#tn-wo');
  await t.expectText('#tn-wo-vendor-err', 'Vendor');
  await t.select('#tn-wo-vendor', 'Rivera Plumbing');
  await t.submit('#tn-wo');
  await t.expectText('[data-lane="Assigned"]', 'WO-2201');
  await t.click('[data-move="WO-2201"][data-to="In progress"]');
  await t.click('[data-move="WO-2201"][data-to="Closed"]');
  await t.waitFor(() => t.$('#tn-wo-resolution'), { message: 'close form opens' });
  await t.submit('#tn-wo');
  await t.expectText('#tn-wo-resolution-err', 'What was done');
  await t.fill('#tn-wo-resolution', 'Resealed the 3A shower drain; ceiling left to dry, then patched.');
  await t.fill('#tn-wo-cost', '240');
  await t.submit('#tn-wo');
  await t.expectText('[data-lane="Closed"]', 'WO-2201');
  await t.click('[data-move="WO-2201"][data-to="In progress"]');
  await t.expectText('.toast-region', 'WO-2201 is closed');
  await t.expectText('[data-lane="Closed"]', 'WO-2201');

  await t.go('#/units/EC-2A');
  t.expect(t.$('[data-unit="EC-2A"]').dataset.b === 'amber', 'the leak is fixed; the balance keeps the unit amber');
  await t.expectCount('.tn-unit[data-b="red"]', 0);
  await t.go('#/portfolio');
  await t.expectText('[data-kpi="Open work orders"]', '5');

  await t.go('#/rent');
  await t.click('[data-row="EC-2A"] [data-act="0"]');
  await t.click('dialog[open] [data-ok]');
  await t.expectText('[data-row="EC-2A"]', 'Paid');
  await t.go('#/units/EC-2A');
  t.expect(t.$('[data-unit="EC-2A"]').dataset.b === 'green', 'Elm Court 2A is green');
}
