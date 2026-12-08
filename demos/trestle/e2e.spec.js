// Trestle hero workflow: open the overdue slab-edge RFI, answer it with a $14,800 steel cost (a missing cost code is
// refused), convert it to a change event, and see the pending change and the forecast move on Budget and Project home.
export default async function heroWorkflow(t) {
  await t.go('#/budget');
  const num = (sel) => Number(t.text(sel).replace(/[^\d.]/g, ''));
  const before = num('[data-forecast-total]');

  await t.go('#/rfis');
  await t.expectText('[data-rows] tr[data-id="RFI-047"]', 'late');
  await t.click('[data-rows] tr[data-id="RFI-047"]');
  await t.click('dialog[open] [data-detail-action]');
  await t.waitFor(() => t.$('#tr-ans'), { message: 'answer dialog opens' });
  await t.fill('#tr-cost', '14800');
  await t.fill('#tr-days', '2');
  await t.submit('#tr-ans');
  await t.expectText('#tr-code-err', 'Choose the cost code');
  await t.select('#tr-code', '05');
  await t.submit('#tr-ans');
  await t.waitFor(() => t.$('dialog[open]') && t.text('dialog[open]').includes('$14,800 on 05'), { message: 'RFI shows its impact' });
  await t.click('dialog[open] [data-detail-action]');
  await t.expectText('[data-rows] tr[data-id="RFI-047"]', 'Answered');

  await t.go('#/budget');
  await t.expectText('tr[data-code="05"] [data-pending]', '$14,800');
  const after = num('[data-forecast-total]');
  t.expect(after - before === 14800, `forecast moves by $14,800 (${before} -> ${after})`);
  await t.expectText('[data-changes]', 'RFI-047');

  await t.go('#/home');
  await t.expectText('[data-kpi="Forecast at completion"]', 'pending changes');
  await t.expectText('[data-kpi="Schedule"]', '5 days behind');

  await t.go('#/submittals');
  await t.click('[data-move="SUB-033"][data-to="Under review"]');
  await t.click('[data-move="SUB-031"][data-to="Approved"]');
  await t.expectText('[data-lane="Approved"]', 'SUB-031');
}
