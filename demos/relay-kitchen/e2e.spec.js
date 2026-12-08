// Relay Kitchen hero workflow: snooze the Halloumi Wrap and watch it sync (Channel C fails because its connection
// expired), reconnect Channel C so the change goes through, accept the newest order without the snoozed wrap (refund
// simulated), refuse a backwards move, take the order through to picked up, and see gross sales drop in the Report.
export default async function heroWorkflow(t) {
  await t.go('#/report');
  const grossBefore = t.$('[data-kpi="Gross sales"] .kpi-value').textContent;

  await t.go('#/menu');
  await t.click('[data-snooze="halloumi"]');
  await t.waitFor(() => t.$('#rk-snooze'), { message: 'snooze dialog opens' });
  await t.submit('#rk-snooze');
  await t.expectText('[data-item="halloumi"] [data-ch="A"]', 'Snoozed');
  await t.expectText('[data-item="halloumi"] [data-ch="B"]', 'Snoozed');
  await t.expectText('[data-item="halloumi"] [data-ch="W"]', 'Snoozed');
  await t.expectText('[data-item="halloumi"] [data-ch="C"]', 'Failed');
  await t.expectText('[data-alert]', '2 items are out of sync');

  await t.go('#/channels/C');
  await t.expectText('dialog[open]', 'Halloumi Wrap (still on sale here)');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('.toast-region', 'Channel C reconnected');
  await t.go('#/menu');
  await t.expectText('[data-item="halloumi"] [data-ch="C"]', 'Snoozed');
  await t.expectText('[data-alert]', 'Every channel matches');

  await t.go('#/orders');
  await t.click('[data-move="B-9921"][data-to="Accepted"]');
  await t.expectText('dialog[open]', 'Halloumi Wrap is snoozed');
  await t.click('dialog[open] [data-accept-without]');
  await t.expectText('[data-lane="Accepted"]', 'B-9921');
  await t.expectText('[data-card="B-9921"]', 'Without Halloumi Wrap');
  await t.expectText('[data-card="B-9921"]', '$8.25');

  await t.click('[data-move="A-3384"][data-to="New"]');
  await t.expectText('.toast-region', 'forward one stage at a time');

  await t.click('[data-move="B-9921"][data-to="Preparing"]');
  await t.click('[data-move="B-9921"][data-to="Ready"]');
  await t.click('[data-move="B-9921"][data-to="Picked up"]');
  await t.expectText('[data-lane="Picked up"]', 'B-9921');

  await t.go('#/report');
  t.expect(t.$('[data-kpi="Gross sales"] .kpi-value').textContent !== grossBefore, 'gross sales reflect the refunded wrap');
}
