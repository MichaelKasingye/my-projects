// Mvua hero workflow: Kitui East is below trigger pace on day 40; advance the season clock to day 60, see Kitui East trigger
// (Kibwezi West falls under the 10% minimum), approve the Kitui East run, and find a Kitui East farmer's payout marked paid.
export default async function heroWorkflow(t) {
  await t.go('#/areas');
  await t.expectText('[data-area="KTE"]', 'Below trigger pace');
  await t.expectText('[data-clock]', 'Day 40');

  await t.go('#/rainfall');
  await t.expectText('[data-clock]', 'Kitui East');
  await t.click('[data-ch="KTE"]');
  await t.expectText('[data-chart-title]', 'Kitui East');
  await t.click('[data-advance]');
  await t.expectText('[data-clock]', 'Day 50');
  t.expect(t.text('[data-alarms]').includes('No alarms'), 'nothing triggers before the window closes');
  await t.click('[data-advance]');
  await t.expectText('[data-clock]', 'Day 60');
  await t.expectText('[data-alarms]', 'Kitui East: 104 mm by day 60');

  await t.go('#/areas');
  await t.expectText('[data-area="KTE"]', 'Triggered');
  await t.expectText('[data-area="LKW"]', 'No payout');
  await t.expectText('[data-area="MKS"]', 'No payout');

  await t.go('#/payouts');
  const row = t.$$('tr[data-row]').find((r) => r.textContent.includes('Kitui East') && r.textContent.includes('Pending approval'));
  t.expect(row, 'Kitui East run pending');
  await t.click(`tr[data-row="${row.dataset.row}"] [data-act="0"]`);
  await t.waitFor(() => t.$('dialog[open]'), { message: 'confirm dialog' });
  await t.expectText('dialog[open]', 'Simulated');
  await t.click('dialog[open] .btn-primary');
  await t.waitFor(() => t.text(`tr[data-row="${row.dataset.row}"]`).includes('Paid'), { message: 'run paid' });

  await t.go('#/farmers');
  await t.select('[data-filter="area"]', 'KTE');
  await t.expectText('[data-rows]', 'Paid');
  t.expect(/KES 2,\d{3}/.test(t.text('[data-rows]')), 'each Kitui East farmer is paid about 45% of KES 6,000');
}
