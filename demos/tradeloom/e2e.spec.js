// Tradeloom hero workflow: find Saltmarsh Ceramics under Tableware, build an opening order in case packs (the order
// stays locked below the $150 minimum), place it on net 60 terms and see it in Orders; then, as the brand, confirm and
// ship it and see the net-60 due date start.
export default async function heroWorkflow(t) {
  await t.go('#/discover');
  await t.select('#cat-f-category', 'Tableware');
  await t.expectCount('[data-item]', 1);
  await t.click('[data-select="saltmarsh"]');
  await t.waitFor(() => t.$('[data-order-panel]'), { message: 'brand page opens' });

  await t.click('[data-step="SM-1"][data-d="1"]');
  await t.expectText('[data-qty="SM-1"]', '6');
  await t.expectText('[data-to-go]', '$66.00 to go');
  await t.click('[data-step="SM-3"][data-d="1"]');
  await t.expectText('[data-subtotal]', '$148.00');
  t.expect(t.$('[data-place]').disabled, 'cannot order under the minimum');
  await t.click('[data-step="SM-4"][data-d="1"]');
  await t.expectText('[data-subtotal]', '$184.00');
  await t.expectText('[data-to-go]', 'Minimum met');
  await t.click('[data-place]');
  await t.click('dialog[open] [data-ok]');

  await t.waitFor(() => t.$('[data-rows] tr[data-id="TL-5112"]'), { message: 'order appears in Orders' });
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'Saltmarsh Ceramics');
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'Net 60');
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'Placed');

  await t.select('#persona', 'Brand');
  await t.go('#/orders');
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'Petit Comptoir');
  await t.click('[data-rows] tr[data-id="TL-5112"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'Confirmed');
  await t.click('[data-rows] tr[data-id="TL-5112"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'Shipped');
  await t.expectText('[data-rows] tr[data-id="TL-5112"]', 'due');
}
