// Ridgeway hero workflow: see what is due, try to bind a renewal with no quote (refused), bind Castellan Bakery with the best quote,
// see the expected commission, match a carrier statement, and find the bound renewal in the client's activity.
export default async function heroWorkflow(t) {
  await t.go('#/dashboard');
  await t.expectText('[data-due]', 'Castellan Bakery');

  await t.go('#/renewals');
  await t.click('[data-open="R-4"]');
  await t.expectText('dialog[open] [data-risk]', 'no contact for 31 days');
  await t.select('dialog[open] #pl-stage', 'Bound');
  await t.click('dialog[open] [data-apply]');
  await t.expectText('.toast-region', 'No quote yet for Northgate Clinic');
  t.expect(t.$('[data-lane="Not started"] [data-card="R-4"]'), 'Northgate stays in Not started');

  await t.click('[data-open="R-1"]');
  await t.expectText('dialog[open]', 'Binding uses the best quote');
  await t.click('dialog[open] [data-close]');
  await t.click('[data-card="R-1"] [data-move][data-to="Bound"]');
  await t.waitFor(() => t.$('[data-lane="Bound"] [data-card="R-1"]'), { message: 'Castellan moved to Bound' });
  await t.expectText('[data-lane="Bound"] [data-card="R-1"]', '$4,180');
  // a bound renewal is finished: moving it back would book the policy and the commission twice
  await t.click('[data-open="R-1"]');
  await t.select('dialog[open] #pl-stage', 'Quoting');
  await t.click('dialog[open] [data-apply]');
  await t.expectText('.toast-region', 'is bound');
  t.expect(t.$('[data-lane="Bound"] [data-card="R-1"]'), 'bound renewal stays in Bound');

  await t.go('#/commissions');
  const line = () => t.$$('[data-lines] tr[data-line]').find((r) => r.textContent.includes('BOP-55120'));
  t.expect(line() && line().textContent.includes('$502') && line().textContent.includes('New'), 'expected commission $502 for Castellan');
  await t.click('[data-match="keystone"]');
  await t.expectText('[data-line="CM-805"]', 'Received');
  t.expect(!t.$('[data-match="keystone"]'), 'Keystone is up to date');
  await t.click('[data-only="meridian"]');
  await t.expectText('[data-lines]', '$42 short');

  await t.go('#/clients');
  await t.click('[data-rows] tr[data-id="castellan"]');
  await t.expectText('dialog[open] [data-activity]', 'renewed with Harbourline Mutual at $4,180');
  await t.expectText('dialog[open] [data-client-policies]', 'Active');
}
