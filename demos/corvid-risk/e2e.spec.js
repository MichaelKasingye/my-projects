// Corvid hero workflow: open the top alert, follow its shared phone into the link graph, open a case for the ring
// (one claim left out), see the alerts marked In case, move the case to Investigating, then close it as confirmed.
export default async function heroWorkflow(t) {
  await t.go('#/alerts');
  const first = t.$('[data-rows] tr[data-id]');
  t.expect(first && first.dataset.id === 'CL-55120', 'highest score first');
  await t.click('[data-rows] tr[data-id="CL-55120"]');
  await t.expectText('dialog[open] [data-reasons]', 'Phone shared with 3 other claims');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-focus-label]', '+1 555 0148');
  await t.expectText('[data-view-body]', '4 claims, $48,350 claimed');
  t.expect(t.$$('[data-node^="CL-"]').length >= 4, 'ring claims drawn');

  // all four open claims start picked; leave one out
  await t.click('[data-pick][value="CL-55061"]');
  await t.expectText('[data-create]', 'Open a case for 3 claims, $37,150');
  await t.fill('#cr-title', 'Shared phone whiplash ring');
  await t.click('[data-create]');
  await t.expectText('[data-case-form]', 'CS-311');

  // follow a link to the shared address
  await t.click('[data-go="ad1"]');
  await t.expectText('[data-focus-label]', '41 Wexley Court');

  await t.go('#/alerts');
  await t.expectText('[data-rows] tr[data-id="CL-55104"]', 'In case');
  await t.expectText('[data-rows] tr[data-id="CL-55061"]', 'Review');

  await t.go('#/cases');
  await t.expectText('[data-lane="Open"]', 'Shared phone whiplash ring');
  await t.click('[data-card="CS-311"] [data-move][data-to="Investigating"]');
  await t.waitFor(() => t.$('[data-lane="Investigating"] [data-card="CS-311"]'), { message: 'case moved' });
  await t.click('[data-open="CS-311"]');
  await t.select('dialog[open] #pl-stage', 'Closed – confirmed');
  await t.click('dialog[open] [data-apply]');

  await t.go('#/alerts');
  await t.expectText('[data-rows] tr[data-id="CL-55088"]', 'Confirmed fraud');
  await t.go('#/impact');
  await t.expectText('[data-view-body]', '$1.78 M');

  // the reasons shown add up to the score
  await t.go('#/alerts/CL-55120');
  await t.waitFor(() => t.$('dialog[open] [data-reasons]'), { message: 'alert detail' });
  const sum = t.$$('dialog[open] [data-reasons] li .num').reduce((a, n) => a + Number(n.textContent.replace(/[^\d]/g, '')), 0);
  t.expect(t.text('dialog[open]').includes(`Why it scored ${sum}`), `reason weights sum to the score (${sum})`);
}
