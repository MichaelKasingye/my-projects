// Panelwise hero workflow: open MC-2087 from the queue, run the photo assessment, inspect the borderline rear-door crease,
// switch it to Replace in the estimate (totals move), approve, and see the claim Approved in the queue and in Performance.
export default async function heroWorkflow(t) {
  await t.go('#/queue');
  await t.click('[data-rows] tr[data-id="MC-2087"]');
  await t.expectText('dialog[open]', 'Sideswiped');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-view-title]', 'Assessment');
  await t.click('[data-run]');
  await t.waitFor(() => t.$('[data-found]'), { message: 'assessment finished', timeout: 5000 });
  await t.expectCount('[data-found] li', 4);
  await t.click('[data-pick="lr-door"]');
  await t.expectText('[data-detail]', 'borderline');
  await t.expectText('[data-detail]', '71%');

  await t.click('[data-to-estimate]');
  await t.expectText('[data-gross]', '$1,437');
  await t.click('[data-act="Replace"][data-panel="lr-door"]');
  await t.expectText('[data-line="lr-door"]', 'Changed from suggested Repair');
  await t.expectText('[data-gross]', '$2,045');
  await t.expectText('[data-payable]', '$1,545');
  await t.expectText('[data-view-body]', 'Simulated — no real transaction');
  await t.click('[data-approve]');
  await t.expectText('[data-status]', 'Approved');
  await t.expectText('[data-outcome]', 'minutes from report');

  await t.go('#/queue');
  await t.expectText('[data-rows] tr[data-id="MC-2087"]', 'Approved');
  await t.expectText('[data-rows] tr[data-id="MC-2087"]', '$2,045');

  // claims with missing angles cannot be scanned
  await t.go('#/assess/MC-2098');
  await t.expectText('[data-view-body]', '3 angles missing');
  t.expect(!t.$('[data-run]'), 'no scan without all photos');

  await t.go('#/performance');
  await t.expectText('[data-view-body]', 'Approved unchanged');
}
