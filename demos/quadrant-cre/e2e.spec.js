// Quadrant CRE hero workflow: a broker pitching a Riverside tenant filters comps to Riverside, 5k to 15k sf, adds the first
// comp (which asks for a new comp set), adds two more, then reads the set's size-weighted averages and the market view's
// comparison with the Riverside asking rent.
export default async function heroWorkflow(t) {
  await t.go('#/comps');
  await t.expectText('[data-active-set]', 'No active comp set');
  await t.select('[data-filter="submarket"]', 'Riverside');
  await t.select('[data-filter="band"]', '5k to 15k sf');
  await t.expectCount('[data-rows] tr[data-id]', 6);

  await t.click('[data-rows] tr[data-id="LC-6101"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.waitFor(() => t.$('#qc-set'), { message: 'a new set is asked for' });
  await t.submit('#qc-set');
  await t.expectText('#qc-set-name-err', 'Set name');
  await t.fill('#qc-set-name', 'Calder Legal relocation');
  await t.fill('#qc-set-client', 'Calder Legal');
  await t.submit('#qc-set');
  await t.expectText('[data-active-set]', 'Calder Legal relocation');

  for (const id of ['LC-6094', 'LC-6088']) {
    await t.click(`[data-rows] tr[data-id="${id}"]`);
    await t.click('dialog[open] [data-detail-action="0"]');
  }
  await t.expectText('[data-active-set]', '3 comps');
  await t.expectText('[data-active-set]', '$47.48');

  await t.go('#/sets/SET-2');
  await t.expectCount('[data-set-comps] tr[data-comp]', 3);
  await t.expectText('[data-kpi="Average rent"]', '$47.48');
  await t.expectText('[data-kpi="Net effective"]', '$35.96');
  await t.expectText('[data-set-detail]', '0.9% below');

  await t.go('#/market/Riverside');
  await t.expectText('[data-vs]', 'Calder Legal relocation');
  await t.expectText('[data-vs]', '0.9% below');

  await t.go('#/sets/SET-2');
  await t.click('[data-remove="LC-6088"]');
  await t.expectCount('[data-set-comps] tr[data-comp]', 2);

  // a second pitch: start an empty set from Comp sets and it becomes the active set
  await t.click('[data-new-set]');
  await t.waitFor(() => t.$('#qc-set'), { message: 'new set form opens' });
  await t.fill('#qc-set-name', 'Orrin Labs expansion');
  await t.submit('#qc-set');
  await t.expectCount('[data-set]', 3);
  await t.expectText('[data-set-detail]', 'Orrin Labs expansion');
  await t.go('#/comps');
  await t.expectText('[data-active-set]', 'Orrin Labs expansion');
}
