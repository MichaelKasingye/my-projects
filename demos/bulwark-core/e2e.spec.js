// Bulwark Core hero workflow: open Hartwell Logistics, endorse a box truck onto CA-20417 (validation, live re-rate, fleet credit),
// find the pro-rata invoice in Billing and on the account, then see the coverage check block payment on a claim after a lapse.
export default async function heroWorkflow(t) {
  await t.go('#/accounts');
  await t.fill('[data-q]', 'Hartwell');
  await t.click('[data-rows] tr[data-id="ACC-1001"]');
  await t.expectText('dialog[open] [data-acc-policies]', 'CA-20417');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-view-title]', 'Policy admin');
  await t.expectText('[data-premium]', '$19,808');
  await t.expectCount('[data-schedule] tbody tr', 5);

  await t.click('[data-add]');
  await t.submit('[data-endorse]');
  await t.expectText('#bw-year-err', 'Enter a year');
  await t.fill('#bw-year', '2024');
  await t.fill('#bw-make', 'Isuzu NPR');
  await t.select('#bw-type', 'Box truck');
  await t.select('#bw-radius', 'Local, under 50 mi');
  await t.expectText('[data-quote]', '$23,038');
  await t.expectText('[data-charge]', '$1,965');
  await t.fill('#bw-zip', '43215');
  await t.fill('#bw-vin', 'JALC4W162R70001O3');
  await t.submit('[data-endorse]');
  await t.expectText('#bw-vin-err', 'never use I, O or Q');
  await t.fill('#bw-vin', '1XKYD49X7LJ385120');
  await t.submit('[data-endorse]');
  await t.expectText('#bw-vin-err', 'already scheduled');
  await t.fill('#bw-vin', 'JALC4W162R7000123');
  await t.expectText('#bw-end-h', 'add a vehicle');
  await t.expectText('[data-endorse]', 'Simulated — no real transaction');
  await t.submit('[data-endorse]');
  await t.expectText('[data-premium]', '$23,038');
  await t.expectCount('[data-schedule] tbody tr', 6);
  await t.expectText('[data-history]', 'CA-20417-E2');
  await t.expectText('[data-history]', '+$3,230 a year, $1,965 billed');

  await t.go('#/billing');
  await t.expectText('[data-view-body]', 'Endorsement CA-20417-E2');
  const row = t.$$('tr[data-row]').find((r) => r.textContent.includes('Endorsement CA-20417-E2'));
  t.expect(row && row.textContent.includes('$1,965'), 'endorsement invoice for $1,965');

  await t.go('#/accounts/ACC-1001');
  await t.waitFor(() => t.$('dialog[open]'), { message: 'account opens from the route' });
  await t.expectText('dialog[open] [data-acc-invoices]', 'Endorsement CA-20417-E2');
  await t.click('dialog[open] [data-close]');

  // a claim after the lapse: coverage check says no, and adjusters can deny but not pay
  await t.go('#/claims');
  await t.click('[data-rows] tr[data-id="CLM-70342"]');
  await t.expectText('dialog[open] [data-coverage]', 'lapsed for non-payment');
  t.expect(!t.$('dialog[open] [data-detail-action]'), 'underwriters see no payment actions');
  await t.click('dialog[open] [data-close]');
  await t.select('[data-persona]', 'Claims adjuster');
  await t.click('[data-rows] tr[data-id="CLM-70342"]');
  t.expect(t.$$('dialog[open] [data-detail-action]').length === 1 && t.text('dialog[open] [data-detail-action]').includes('Deny'), 'only Deny is offered');
  await t.click('dialog[open] [data-close]');
  await t.click('[data-rows] tr[data-id="CLM-70311"]');
  await t.expectText('dialog[open] [data-coverage]', 'Covered');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-rows] tr[data-id="CLM-70311"]', '$11,200');

  // only the lapsed Okonkwo claim lacks cover in the seed
  await t.go('#/desk');
  await t.expectText('[data-kpi="Open claims without coverage"]', 'CLM-70342');
  t.expect(!t.text('[data-kpi="Open claims without coverage"]').includes('CLM-70201'), 'Tanaka claim is covered');
}
