// Furrow hero workflow: select the drilling tractor on the map, check its telemetry, try to spray Long Acre with the wrong
// product and an off-label rate (refused), send the job to SP-04, watch it run, skip to the end, and find it in the log.
export default async function heroWorkflow(t) {
  await t.go('#/map');
  await t.click('[data-pick="TR-11"]');
  await t.expectText('[data-panel]', 'Drilling Mill Field');
  await t.click('[data-pick="TR-07"]');
  await t.expectText('[data-panel]', 'Low fuel');

  await t.go('#/machines/TR-07');
  await t.expectText('[data-mach-status]', 'low fuel');
  await t.waitFor(() => t.text('[data-alarms]').includes('TR-07 fuel below 20'), { message: 'low-fuel alarm raised', timeout: 4000 });

  await t.go('#/plans');
  await t.submit('[data-job]');
  await t.expectText('#fo-field-err', 'Choose a field');
  await t.select('#fo-field', 'long-acre');
  await t.select('#fo-op', 'Spraying');
  t.expect(t.$('#fo-machine option[value="SP-09"]').disabled, 'workshop sprayer cannot be chosen');
  await t.select('#fo-machine', 'SP-04');
  await t.select('#fo-operator', 'Siân Morgan');
  await t.select('#fo-product', 'aphicide');
  await t.expectText('[data-checks]', 'is not approved on winter wheat');
  await t.fill('#fo-rate', '0.25');
  await t.submit('[data-job]');
  await t.expectText('#fo-product-err', 'not approved on winter wheat');
  await t.select('#fo-product', 'fungicide');
  await t.fill('#fo-rate', '1.4');
  await t.submit('[data-job]');
  await t.expectText('#fo-rate-err', '0.5 to 1 l/ha');
  await t.fill('#fo-rate', '0.8');
  await t.expectText('[data-checks]', 'Wind 9 km/h');
  await t.submit('[data-job]');
  await t.expectText('[data-jobs]', 'Spraying · Long Acre');

  await t.go('#/map');
  await t.click('[data-pick="SP-04"]');
  await t.expectText('[data-panel]', 'Spraying Long Acre');

  await t.go('#/plans');
  const job = t.$$('[data-jobs] li').find((li) => li.textContent.includes('Long Acre'));
  await t.click(`[data-skip="${job.dataset.job}"]`);
  await t.waitFor(() => t.text('[data-view-body]').includes('Finished today'), { message: 'job completes', timeout: 4000 });

  await t.go('#/log');
  const row = t.$('[data-rows] tr[data-id]');
  t.expect(row && row.textContent.includes('Long Acre') && row.textContent.includes('Verdant 250 fungicide'), 'newest log entry is the spraying pass');
  await t.select('[data-filter="field"]', 'long-acre');
  await t.expectText('[data-filter="field"]', 'Long Acre');
}
