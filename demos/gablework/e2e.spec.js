// Gablework hero workflow: open the Okafor residence and see tile on hold; the builder cannot choose finishes; as the
// client choose the zellige tile (+$2,340, 2 days), sign the change order, and see the contract, handover and hold update.
export default async function heroWorkflow(t) {
  await t.go('#/jobs');
  await t.click('[data-rows] tr[data-id="J-104"]');
  await t.click('dialog[open] [data-detail-action]');
  await t.waitFor(() => t.$('[data-holds]'), { message: 'schedule opens with a hold' });
  await t.expectText('[data-holds]', 'Tile is on hold');
  await t.expectText('[data-holds]', 'Kitchen tile is not chosen');
  await t.expectText('[data-contract]', '$614,060');
  const before = t.text('[data-handover]');
  await t.expectText('[data-added]', '+1');

  await t.go('#/selections');
  t.expect(t.$('[data-select="TL-3"]').disabled, 'the builder cannot choose for the client');

  await t.select('#persona', 'Client');
  await t.go('#/selections');
  await t.select('#cat-f-catName', 'Kitchen tile');
  await t.expectCount('[data-item]', 4);
  await t.expectText('[data-item="TL-3"]', '+$2,340 vs allowance');
  await t.click('[data-select="TL-3"]');
  await t.click('dialog[open] [data-ok]');
  await t.expectText('[data-item="TL-3"]', 'change order to sign');

  await t.go('#/schedule');
  await t.expectText('[data-holds]', 'waiting for signature');

  await t.go('#/changes');
  await t.expectText('[data-rows] tr[data-id="CO-014"]', '+$2,340');
  await t.expectText('[data-rows] tr[data-id="CO-014"]', 'Awaiting client');
  await t.click('[data-rows] tr[data-id="CO-014"]');
  await t.expectText('dialog[open]', 'Simulated');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-rows] tr[data-id="CO-014"]', 'Approved');
  await t.expectText('[data-contract]', '$616,400');

  await t.go('#/schedule');
  await t.waitFor(() => t.$('[data-holds-clear]'), { message: 'tile hold clears' });
  await t.expectText('[data-added]', '+3');
  await t.expectText('[data-phase="tile"]', '+2 d');
  t.expect(t.text('[data-handover]') !== before, `handover moves (${before} -> ${t.text('[data-handover]')})`);
}
