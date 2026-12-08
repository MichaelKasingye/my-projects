// Snaglist hero workflow: pin a defect in flat 2.04 on the Level 2 plan, assign it to Joinery (no trade is refused), see it
// in Snags and on the joiner's open list, mark it fixed as the subcontractor, verify it as the site manager, and find
// it in the Level 2 handover report.
export default async function heroWorkflow(t) {
  const clickPlan = (x, y) => {
    const svg = t.$('[data-plan]');
    const m = svg.getScreenCTM();
    const W = svg.ownerDocument.defaultView;
    svg.dispatchEvent(new W.MouseEvent('click', { bubbles: true, clientX: m.a * x + m.e, clientY: m.d * y + m.f }));
  };

  await t.go('#/plan');
  await t.select('#ins-level', 'Level 2');
  await t.click('[data-place]');
  clickPlan(15, 480);
  await t.expectText('.toast-region', 'outside the building line');
  t.expect(!t.$('#pin-new'), 'no snag outside the building');
  clickPlan(200, 420);
  await t.waitFor(() => t.$('#pin-new'), { message: 'new snag form opens' });
  await t.fill('#pin-new-title', 'Wardrobe door off its runner');
  await t.fill('#pin-new-where', 'Wardrobe');
  await t.submit('#pin-new');
  await t.expectText('[data-pin-detail]', 'Apt 2.04');
  await t.expectText('[data-pin-detail]', 'Unassigned');
  t.expect(t.$('[data-pin-detail] [data-status="Verified"]').disabled, 'cannot verify an unassigned open snag');

  await t.click('[data-pin-detail] [data-pin-action="0"]');
  await t.waitFor(() => t.$('#sn-assign'), { message: 'assign dialog opens' });
  await t.submit('#sn-assign');
  await t.expectText('#sn-assign-trade-err', 'Trade');
  await t.select('#sn-assign-trade', 'Joinery');
  await t.submit('#sn-assign');
  await t.expectText('[data-pin-detail]', 'Hartwell Joinery');

  await t.go('#/snags');
  await t.fill('[data-q]', 'S-2041');
  await t.expectCount('[data-rows] tr[data-id]', 1);
  await t.expectText('[data-rows] tr[data-id="S-2041"]', 'Joinery');

  await t.go('#/trades');
  await t.click('[data-pick="Joinery"]');
  await t.expectText('[data-list]', 'S-2041');
  await t.click('[data-send="Joinery"]');
  await t.expectText('[data-sent]', 'Last sent');

  await t.select('#persona', 'Subcontractor');
  await t.waitFor(() => t.$$('[data-trades] tbody tr').length === 1, { message: 'subcontractor sees only Joinery' });
  await t.click('[data-fixed="S-2041"]');
  await t.waitFor(() => !t.$('[data-fixed="S-2041"]'), { message: 'snag leaves the open list' });
  await t.go('#/snags');
  t.expect(t.$$('[data-rows] tr[data-id]').every((r) => r.textContent.includes('Joinery')), 'subcontractor list holds only Joinery snags');

  await t.select('#persona', 'Site manager');
  await t.go('#/snags/S-2041');
  await t.waitFor(() => t.$('dialog[open]'), { message: 'snag detail opens' });
  await t.click('dialog[open] [data-detail-action]');
  await t.expectText('[data-rows] tr[data-id="S-2041"]', 'Verified');

  await t.go('#/report');
  await t.expectText('[data-area="Apt 2.04"]', 'S-2041');
  await t.expectText('[data-area="Apt 2.04"] tr[data-ref="S-2041"]', 'Verified');
  await t.expectText('[data-area="Apt 2.04"]', '1 to close');

  // keyboard path: choose the flat and room from a list instead of clicking the drawing
  await t.go('#/plan');
  await t.select('#ins-level', 'Level 2');
  await t.click('[data-place]');
  await t.press('[data-place]', 'Enter');
  await t.waitFor(() => t.$('#pin-new-__place'), { message: 'place list offered' });
  const opt = Array.from(t.$('#pin-new-__place').options).find((o) => o.textContent === 'Apt 2.05, bedroom');
  await t.select('#pin-new-__place', opt.value);
  await t.fill('#pin-new-title', 'Skirting gap behind the door');
  await t.fill('#pin-new-where', 'Skirting');
  await t.submit('#pin-new');
  await t.expectText('[data-pin-detail]', 'Apt 2.05');
}
