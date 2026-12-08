// Murmuration hero workflow: open the abandoned-cart flow, add an SMS after a 4-hour wait (an SMS without an opt-out
// is refused, and a second SMS in the same flow is refused), see the draft projection beside the live one, put the
// changes live and see carts recovered rise in Analytics. A flow that ends on a wait can't go live, and a segment in
// use can't be deleted.
export default async function heroWorkflow(t) {
  await t.go('#/flows');
  await t.click('[data-flow="F-2"]');
  await t.expectText('#mm-h', 'Abandoned cart');
  await t.expectText('[data-projection]', '$18,152');

  await t.click('[data-insert="5"]');
  await t.waitFor(() => t.$('#mm-step'), { message: 'step dialog opens' });
  await t.select('#mm-step-kind', 'sms');
  await t.waitFor(() => t.$('#mm-step-text'), { message: 'SMS fields show' });
  await t.fill('#mm-step-wait', '4');
  await t.fill('#mm-step-text', 'Fernhill: your basket is saved. Finish your order at fernhill.example/b');
  await t.submit('#mm-step');
  await t.expectText('#mm-step-text-err', 'STOP');
  await t.fill('#mm-step-text', 'Fernhill: your basket is saved. Finish at fernhill.example/b. Reply STOP to opt out');
  await t.submit('#mm-step');
  await t.expectText('[data-step="5"][data-kind="wait"]', '4 hours');
  await t.expectText('[data-step="6"][data-kind="sms"]', 'Reply STOP');
  await t.expectText('[data-projection]', '$24,141');
  await t.expectText('[data-projection]', 'live version: 185 orders, $18,152');

  await t.click('[data-insert="0"]');
  await t.waitFor(() => t.$('#mm-step'), { message: 'step dialog opens' });
  await t.select('#mm-step-kind', 'sms');
  await t.waitFor(() => t.$('#mm-step-text'), { message: 'SMS fields show' });
  await t.fill('#mm-step-text', 'Reply STOP to opt out');
  await t.submit('#mm-step');
  await t.expectText('#mm-step-kind-err', 'One SMS per flow');
  await t.click('dialog[open] [data-close]');

  await t.go('#/analytics');
  await t.expectText('[data-kpi="Abandoned carts recovered"]', '8.8%');
  await t.go('#/flows');
  await t.click('[data-publish]');
  await t.expectText('.toast-region', 'was $18,152');
  await t.go('#/analytics');
  await t.expectText('[data-kpi="Abandoned carts recovered"]', '11.7%');

  await t.go('#/flows');
  await t.click('[data-flow="F-4"]');
  await t.click('[data-publish]');
  await t.expectText('.toast-region', "can't end with a wait");

  await t.go('#/segments/SG-2');
  await t.expectText('dialog[open]', 'Last order more than 120 days ago');
  await t.expectText('dialog[open]', "can't be deleted");
}
