// Canopy Index hero workflow: open the stressed plot NK-0412 in the grid, compare its trend with the curve, raise a scouting
// task (with a past date refused), record aphids as the finding (blank finding refused), and see Northridge's forecast drop.
export default async function heroWorkflow(t) {
  await t.go('#/forecast');
  const before = Number(t.text('[data-region-row="NK"] [data-tonnes]').replace(/[^\d.]/g, ''));
  t.expect(before > 0, 'Northridge forecast shown');

  await t.go('#/plots');
  await t.click('[data-plot="NK-0412"]');
  await t.expectText('[data-selected]', 'Stressed');
  await t.press('[data-plot="NK-0412"]', 'ArrowRight');
  t.expect(t.$('[data-plot="NK-0414"]').tabIndex === 0 && t.$('[data-plot="NK-0412"]').tabIndex === -1, 'arrow key moves along the grid');
  await t.click('[data-selected] a[href="#/trend/NK-0412"]');
  await t.expectText('[data-explain]', 'below the curve');
  await t.expectText('[data-explain]', 'Simulated AI output');

  await t.click('[data-raise]');
  await t.fill('#ci-due', '2020-01-01');
  await t.submit('#ci-raise');
  await t.expectText('#ci-due-err', 'today or a later date');
  await t.fill('#ci-due', ((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date(Date.now() + 864e5)));
  await t.select('#ci-officer', 'Joseph Kamau');
  await t.submit('#ci-raise');
  await t.expectText('[data-plot-tasks]', 'Joseph Kamau');

  await t.go('#/scouting');
  await t.fill('[data-q]', 'NK-0412');
  await t.expectCount('[data-rows] tr[data-id]', 1);
  await t.click('[data-rows] tr[data-id]');
  await t.click('dialog[open] [data-detail-action]');
  await t.waitFor(() => t.$('#ci-find'), { message: 'finding dialog opens' });
  await t.submit('#ci-find');
  await t.expectText('#ci-what-err', 'Choose what you found');
  await t.select('#ci-what', 'Aphids');
  await t.check('input[name="sev"][value="Severe"]');
  await t.fill('#ci-aff', '60');
  await t.submit('#ci-find');
  await t.expectText('[data-rows]', 'Aphids');

  await t.go('#/forecast');
  await t.expectText('[data-adjustment]', 'NK-0412');
  const after = Number(t.text('[data-region-row="NK"] [data-tonnes]').replace(/[^\d.]/g, ''));
  t.expect(after < before, `Northridge forecast drops (${before} -> ${after})`);
}
