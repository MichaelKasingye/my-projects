// Counterpart hero workflow: put the Linen Apron on sale at $32 (a compare-at price below the price is refused), see the
// sale price and the struck-through $38 on the storefront, fulfil order #1042 and see the apron and mug come off the
// shelf in Products and the to-fulfil count drop on Home.
export default async function heroWorkflow(t) {
  await t.go('#/home');
  await t.expectText('[data-kpi="Orders to fulfil"]', '4');

  await t.go('#/products');
  await t.expectText('[data-rows] tr[data-id="P-101"] [data-on-hand]', '27');
  await t.click('[data-rows] tr[data-id="P-101"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.waitFor(() => t.$('#cp-price'), { message: 'price form opens' });
  await t.fill('#cp-price-price', '32');
  await t.fill('#cp-price-compareAt', '30');
  await t.submit('#cp-price');
  await t.expectText('#cp-price-compareAt-err', 'higher than the price');
  await t.fill('#cp-price-compareAt', '38');
  await t.submit('#cp-price');
  await t.expectText('[data-rows] tr[data-id="P-101"]', '$32.00');

  await t.go('#/storefront');
  await t.expectText('[data-product="P-101"] [data-price]', '$32.00');
  await t.expectText('[data-product="P-101"] [data-price]', '$38.00');
  await t.expectText('[data-product="P-101"]', 'Sale');
  await t.expectCount('[data-product="P-114"]', 0);
  await t.click('[data-open="P-101"]');
  await t.expectText('[data-pdp="P-101"]', 'Save $6.00');

  await t.go('#/orders');
  await t.click('[data-rows] tr[data-id="1042"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.waitFor(() => t.$('#cp-ship'), { message: 'fulfil form opens' });
  await t.fill('#cp-ship-tracking', 'NL 4471');
  await t.submit('#cp-ship');
  await t.expectText('#cp-ship-tracking-err', 'letters, digits and dashes');
  await t.fill('#cp-ship-tracking', 'NL-4471');
  await t.submit('#cp-ship');
  await t.expectText('[data-rows] tr[data-id="1042"]', 'Fulfilled');

  await t.go('#/products');
  await t.expectText('[data-rows] tr[data-id="P-101"] [data-on-hand]', '25');
  await t.expectText('[data-rows] tr[data-id="P-102"] [data-on-hand]', '6');
  await t.expectText('[data-rows] tr[data-id="P-101"] [data-available]', '24');
  await t.go('#/home');
  await t.expectText('[data-kpi="Orders to fulfil"]', '3');
}
