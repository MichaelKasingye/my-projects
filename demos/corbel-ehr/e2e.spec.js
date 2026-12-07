// Corbel EHR hero workflow: open the 10:20 visit from the day sheet, see the claim check fail, add the suggested
// diagnosis code (not the one the note argues against), sign, and find the claim Ready in Billing and counted in Practice.
export default async function heroWorkflow(t) {
  await t.go('#/day');
  await t.click('[data-event="A-1020"]');
  await t.expectText('dialog[open]', 'Andrei Popescu');
  await t.click('dialog[open] [data-ev-action="0"]');
  await t.expectText('[data-view-title]', 'Chart');
  await t.expectText('[data-banner]', 'Andrei Popescu');
  await t.expectText('[data-claim-check]', 'missing a diagnosis code');

  // signing is blocked until the claim is complete
  await t.click('[data-sign]');
  await t.expectText('[data-sign-err]', 'Add a diagnosis code before signing');

  // the radiculopathy suggestion carries a caution because the note says no leg pain
  const cautious = t.$$('[data-suggestions] li').find((li) => li.textContent.includes('M54.16'));
  t.expect(cautious && cautious.dataset.caution === 'true', 'M54.16 is flagged against the note');

  // search works too
  await t.fill('#ce-q', 'vaccine');
  await t.expectText('[data-matches]', '90471');
  await t.fill('#ce-q', '');

  await t.click('[data-add="M54.50"]');
  await t.expectText('[data-codes]', 'M54.50');
  await t.expectText('[data-claim-check]', 'Claim check passed');
  await t.click('[data-sign]');
  await t.click('dialog[open] [data-ok]');
  await t.expectText('[data-signed]', 'Signed');
  t.expect(t.$('#ce-a').readOnly, 'signed notes are locked');

  await t.go('#/billing');
  const row = t.$('[data-row="CL-1020"]');
  t.expect(row && row.textContent.includes('Ready') && row.textContent.includes('M54.50'), 'claim CL-1020 is Ready with the new code');
  await t.click('[data-row="CL-1020"] [data-act="0"]');
  await t.expectText('[data-row="CL-1020"]', 'Submitted');

  // intake review opens the 11:00 visit's chart
  await t.go('#/intake');
  await t.click('[data-rows] tr[data-id="IN-311"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-rows] tr[data-id="IN-311"]', 'Reviewed');

  await t.go('#/practice');
  await t.expectText('[data-kpi="Claims missing a code"]', '0');
}
