// Mavuno hero workflow: start Wanjiku Mwangi's enrolment from today's visit, fix a bad phone number, enter her farm, see the
// 2-acre package refused by the limit, choose the 1-acre maize package, enrol, and find her in Farmers and Repayments.
export default async function heroWorkflow(t) {
  await t.go('#/today');
  await t.expectText('[data-visit="VS-1"]', 'Wanjiku Mwangi');
  await t.click('[data-visit="VS-1"] a[href^="#/enrol"]');
  await t.waitFor(() => t.$('#ma-name')?.value === 'Wanjiku Mwangi', { message: 'name carried from the visit' });

  await t.fill('#ma-phone', '0717 204');
  await t.submit('[data-enrol]');
  await t.expectText('#ma-phone-err', '10-digit number');
  await t.expectText('#ma-idseen-err', 'ID card');
  await t.check('#ma-idseen');
  await t.fill('#ma-phone', '0717 204 663');
  await t.select('#ma-group', 'Shinyalu Women Farmers');
  await t.submit('[data-enrol]');

  await t.fill('#ma-acres', '1');
  await t.fill('#ma-bags', '12');
  await t.fill('#ma-income', '3000');
  await t.submit('[data-enrol]');
  await t.expectText('[data-limit]', 'KES 8,000');
  await t.expectText('[data-pkg="maize-2"]', 'above the limit');
  t.expect(t.$('[data-pkg="maize-2"] input').disabled, '2-acre package cannot be chosen');
  await t.submit('[data-enrol]');
  await t.expectText('#ma-pkg-err', 'Choose a package');
  await t.check('[data-pkg="maize-1"] input');
  await t.submit('[data-enrol]');

  await t.expectText('[data-plan]', 'KES 780');
  await t.submit('[data-enrol]');
  await t.expectText('#ma-consent-err', 'Read the terms');
  await t.check('#ma-consent');
  await t.submit('[data-enrol]');
  await t.expectText('[data-enrolled]', 'Wanjiku Mwangi is enrolled');

  await t.go('#/farmers');
  await t.fill('[data-q]', 'Wanjiku');
  await t.expectCount('[data-rows] tr[data-id]', 1);
  await t.expectText('[data-rows]', 'KES 7,020');

  await t.go('#/repayments');
  const row = t.$$('tr[data-row]').find((r) => r.textContent.includes('Wanjiku Mwangi') && r.textContent.includes('Instalment 1'));
  t.expect(row && row.textContent.includes('KES 1,750'), 'first instalment listed');
  await t.go('#/today');
  await t.expectText('[data-visit="VS-1"]', 'Done');
}
