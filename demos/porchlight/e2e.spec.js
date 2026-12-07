// Porchlight hero workflow: filter to 3+ bedrooms, select 3 Willow Bend on the map, open it and read the estimate and its
// five comparable sales, save it and request a viewing (a day and time are required), then find it in Saved homes.
export default async function heroWorkflow(t) {
  await t.go('#/search');
  await t.select('#pc-beds', '3');
  await t.waitFor(() => !t.$('[data-asset="PL-1403"]'), { message: 'two-bed homes leave the map' });
  await t.expectText('[data-found]', '9 homes');
  await t.press('[data-asset="PL-1404"]', 'Enter');
  await t.expectText('[data-panel]', '3 Willow Bend');
  await t.expectText('[data-panel]', '$540,000');
  await t.click('[data-panel] [data-panel-act="0"]');

  await t.waitFor(() => t.$('[data-address]'), { message: 'listing opens' });
  await t.expectText('[data-address]', '3 Willow Bend');
  await t.expectText('[data-est-value]', '$540,000');
  await t.expectCount('[data-comps] tbody tr', 5);
  const w = t.$$('[data-comps] tbody tr td:last-child').reduce((a, td) => a + Number(td.textContent.replace('%', '')), 0);
  t.expect(w >= 99 && w <= 101, `comparable weights add to 100% (${w})`);
  await t.expectText('[data-vs]', 'above');

  await t.click('[data-save]');
  await t.expectText('[data-save]', 'Saved');
  await t.click('[data-book]');
  await t.waitFor(() => t.$('#pc-view'), { message: 'viewing form opens' });
  await t.submit('#pc-view');
  await t.expectText('#pc-view-date-err', 'Day');
  const day = t.$('#pc-view-date').options[2].value;
  await t.select('#pc-view-date', day);
  await t.select('#pc-view-time', '14:00');
  await t.submit('#pc-view');
  await t.expectText('[data-viewing]', '14:00');

  await t.go('#/saved');
  await t.expectText('[data-rows] tr[data-id="PL-1404"]', '14:00');
  await t.expectText('[data-alerts]', '80 Alder Row');
  await t.expectText('[data-alerts]', '$20,000 less');
  await t.expectText('[data-alerts]', '1 viewing requested');

  await t.go('#/estimate');
  await t.fill('#pc-est-number', '15');
  await t.select('#pc-est-street', 'Alder Row');
  await t.fill('#pc-est-sqft', '1650');
  await t.submit('#pc-est');
  await t.waitFor(() => t.$('[data-result] [data-est-value]'), { message: 'estimate appears' });
  await t.expectCount('[data-result] .pc-comp-list li', 5);
}
