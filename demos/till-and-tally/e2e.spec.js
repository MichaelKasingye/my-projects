// Till & Tally hero workflow: a customer wants the Waxed Jacket in M, sold out at Canal St. Order it from Northside on
// the register, add socks, try a discount above the associate's 10% (refused), take cash (short cash refused) and see the
// change; the sale raises a transfer, Northside's stock falls, and a store manager moves the transfer on.
export default async function heroWorkflow(t) {
  await t.go('#/register');
  await t.click('[data-product="jacket"]');
  await t.waitFor(() => t.$('[data-sizes]'), { message: 'size picker opens' });
  t.expect(t.$('[data-add="jacket-M"][data-from="canal"]').disabled, 'M is sold out here');
  await t.click('[data-add="jacket-M"][data-from="north"]');
  await t.expectText('[data-line="jacket-M"][data-from="north"]', 'from Northside');

  await t.click('[data-product="socks"]');
  await t.waitFor(() => t.$('[data-sizes]'), { message: 'size picker opens' });
  await t.click('[data-add="socks-L"][data-from="canal"]');
  await t.click('[data-line="socks-L"] [data-d="1"]');
  await t.expectText('[data-total]', '$221.00');

  await t.fill('#tt-disc', '15');
  t.$('#tt-disc').dispatchEvent(new (t.$('#tt-disc').ownerDocument.defaultView.Event)('change', { bubbles: true }));
  await t.expectText('.toast-region', 'up to 10%');
  await t.fill('#tt-disc', '10');
  t.$('#tt-disc').dispatchEvent(new (t.$('#tt-disc').ownerDocument.defaultView.Event)('change', { bubbles: true }));
  await t.expectText('[data-total]', '$198.90');

  await t.click('[data-pay="Cash"]');
  await t.waitFor(() => t.$('#tt-pay'), { message: 'payment opens' });
  await t.fill('#tt-pay-tendered', '150');
  await t.submit('#tt-pay');
  await t.expectText('#tt-pay-tendered-err', '$198.90');
  await t.fill('#tt-pay-tendered', '200');
  await t.submit('#tt-pay');
  await t.expectText('[data-receipt]', 'Change given: $1.10');
  await t.expectText('[data-receipt]', 'T-3388');

  await t.go('#/stock');
  await t.expectText('[data-rows] tr[data-id="jacket-M"] [data-store="north"]', '1');
  await t.expectText('[data-rows] tr[data-id="socks-L"] [data-store="canal"]', '12');

  await t.go('#/transfers');
  await t.expectText('[data-lane="Requested"]', 'T-3388');
  await t.click('[data-move="T-3388"][data-to="Picked"]');
  await t.expectText('.toast-region', 'Only a store manager');
  await t.select('#persona', 'Store manager');
  await t.go('#/transfers');
  await t.click('[data-move="T-3388"][data-to="Picked"]');
  await t.expectText('[data-lane="Picked"]', 'T-3388');

  await t.go('#/sales');
  await t.expectText('[data-kpi="Sales saved by transfer"]', '1');
}
