// Bazaarline hero workflow: the steel bottle has lost the buy box by 50 cents. Take the simulated suggestion (beat the
// lowest offer by a cent, 22% margin floor), apply it and win the buy box; see the silicone lids rule stop at its floor;
// see the buy-box share rise on Overview; then, selling five times faster, the bottle needs a restock: plan one.
export default async function heroWorkflow(t) {
  await t.go('#/overview');
  await t.expectText('[data-kpi="Buy-box share"]', '52%');

  await t.go('#/pricing/S-01');
  await t.expectText('[data-row="S-01"] [data-bb]', 'Lost');
  await t.fill('#bz-rule-floor', '75');
  await t.submit('#bz-rule');
  await t.expectText('#bz-rule-err', 'Margin floor between');
  await t.click('[data-suggest]');
  t.expect(t.$('#bz-rule-floor').value === '22', 'the suggestion keeps a 22% floor');
  await t.expectText('[data-new-price]', '$24.48');
  await t.expectText('[data-preview] [data-outcome]', 'Won');
  await t.submit('#bz-rule');
  await t.expectText('[data-row="S-01"] [data-bb]', 'Won');
  await t.expectText('[data-row="S-01"]', '$24.48');

  await t.click('[data-pick="S-04"]');
  await t.click('[data-suggest]');
  await t.expectText('[data-preview]', 'stops at the floor');
  await t.expectText('[data-preview] [data-outcome]', 'Still lost');

  await t.go('#/overview');
  await t.expectText('[data-kpi="Buy-box share"]', '77%');

  await t.go('#/inventory');
  t.expect(t.$('[data-sku="S-01"]').dataset.need === 'true', 'the bottle now needs a restock');
  await t.click('[data-plan="S-01"]');
  await t.waitFor(() => t.$('#bz-restock'), { message: 'restock form opens' });
  await t.fill('#bz-restock-qty', '5');
  await t.submit('#bz-restock');
  await t.expectText('#bz-restock-qty-err', '10');
  await t.fill('#bz-restock-qty', '1400');
  await t.submit('#bz-restock');
  t.expect(t.$('[data-sku="S-01"]').dataset.need === 'false', 'the restock is on its way');
  await t.expectText('[data-sku="S-01"]', '1400 on the way');
  await t.expectText('[data-sku="S-01"] [data-gap]', 'before the restock lands');
}
