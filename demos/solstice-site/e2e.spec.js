// Solstice Site hero workflow: raise Block B (the canal block) to 9 storeys (20 is refused), see the floor area rise,
// run the March sun analysis and see it miss the 2-hour target, save it as Option C, and compare it in Options.
export default async function heroWorkflow(t) {
  await t.go('#/massing');
  await t.expectText('[data-gfa]', '14,064 m²');
  await t.expectCount('[data-steps] li', 4);
  await t.click('[data-edit="1"]');
  await t.waitFor(() => t.$('#bld-step'), { message: 'block editor opens' });
  await t.fill('#bld-step-storeys', '25');
  await t.submit('#bld-step');
  await t.expectText('#bld-step-storeys-err', '20');
  await t.fill('#bld-step-storeys', '9');
  await t.submit('#bld-step');
  await t.expectText('[data-gfa]', '16,368 m²');
  await t.expectText('[data-steps]', 'Block B, canal block: 9 storeys');

  // Arrow keys move a block 2 m and it stays inside the site.
  await t.press('[data-block="D"]', 'ArrowLeft');
  await t.waitFor(() => t.$('[data-block="D"]')?.getAttribute('aria-label').includes('at 76, 16 m'), { message: 'Block D moves 2 m west' });
  await t.press('[data-block="D"]', 'ArrowRight');
  await t.waitFor(() => t.$('[data-block="D"]')?.getAttribute('aria-label').includes('at 78, 16 m'), { message: 'Block D moves back' });

  await t.go('#/sun');
  await t.expectText('[data-stale]', 'No analysis');
  t.expect(t.$('[data-save]') === null, 'cannot save before a run');
  await t.click('[data-run]');
  await t.expectText('[data-avg]', '3.5 h');
  await t.expectText('[data-share]', '46%');
  await t.expectText('[data-verdict]', 'Misses the target');
  await t.click('[data-save]');
  await t.waitFor(() => t.$('#ss-save'), { message: 'save dialog opens' });
  t.expect(t.$('#ss-save-name').value === 'Option C', 'next free letter is C');
  await t.fill('#ss-save-name', 'Option A');
  await t.fill('#ss-save-title', 'Canal block raised to 9 storeys');
  await t.submit('#ss-save');
  await t.expectText('#ss-save-name-err', 'already exists');
  await t.fill('#ss-save-name', 'Option C');
  await t.submit('#ss-save');

  await t.go('#/options');
  await t.expectCount('[data-rows] tr[data-id]', 4);
  await t.expectText('[data-rows] tr[data-id="OPT-C"]', '16,368 m²');
  await t.expectText('[data-rows] tr[data-id="OPT-C"]', '46% with 2 h+');
  await t.expectText('[data-best]', 'Most floor area');
  await t.click('[data-rows] tr[data-id="OPT-A"]');
  await t.expectText('dialog[open] [data-compare]', '−2,304 m²');
}
