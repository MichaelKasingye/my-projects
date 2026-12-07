// Clarion Notes hero workflow: open the 10:30 consult, draft the note, check evidence, review sections, sign,
// and see the encounter marked Signed with its documentation time.
export default async function heroWorkflow(t) {
  await t.go('#/encounters');
  t.$$('[data-rows] tr[data-id]').find((r) => r.textContent.includes('Folake Adeyemi')).click();
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-view-title]', 'Scribe');
  await t.expectText('[data-transcript]', 'tight band');
  await t.click('[data-generate]');
  await t.expectText('[data-draft]', 'Tension-type headache');

  // evidence: the medication-overuse sentence points at the ibuprofen line
  await t.click('[data-sent="A.1"]');
  t.expect(t.$('[data-line="L10"]').dataset.ev === 'true', 'transcript line L10 is highlighted');
  await t.expectText('[data-ev-count]', '2 lines');

  await t.go('#/review');
  t.expect(t.$('[data-sign]').disabled, 'cannot sign with sections pending');
  await t.click('[data-set="S:accepted"]');
  await t.click('[data-set="O:accepted"]');
  await t.click('[data-edit="A"]');
  await t.fill('[data-edit-text]', 'Tension-type headache, frequent episodic, with risk of medication-overuse headache.');
  await t.click('[data-save="A"]');
  await t.expectText('[data-card="A"]', 'edited');
  await t.click('[data-set="P:accepted"]');
  await t.click('[data-code="G44.2"]');
  await t.click('[data-sign]');
  await t.click('dialog[open] [data-ok]');
  await t.expectText('[data-signed]', 'Signed by Dr. Nadia Petrov');

  await t.go('#/encounters');
  const row = t.$$('[data-rows] tr[data-id]').find((r) => r.textContent.includes('Folake Adeyemi'));
  t.expect(row.textContent.includes('Signed'), 'encounter marked Signed');
  await t.go('#/insights');
  await t.expectText('[data-kpi="Notes signed today"]', '3 of 3');
}
