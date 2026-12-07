// Rounds hero workflow: react to a case, filter the directory to cardiology at St. Brigid's, send a structured
// referral to Dr. Solberg, land in Messages on the new conversation and see her scripted acceptance arrive.
export default async function heroWorkflow(t) {
  await t.go('#/feed');
  await t.click('[data-react="p1"]');
  await t.expectText('[data-react="p1"]', '15');

  await t.go('#/directory');
  await t.select('[data-filter="specialty"]', 'Cardiology');
  await t.select('[data-filter="hospital"]', "St. Brigid's");
  t.expect(t.$$('[data-rows] tr[data-id]').length === 1, 'one cardiologist at St. Brigid’s');
  await t.expectText('[data-rows]', 'Ingrid Solberg');
  await t.click('[data-rows] tr[data-id="solberg"]');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('[data-view-title]', 'Referral desk');
  t.expect(t.$('#rf-to').value === 'solberg', 'referral is addressed to Dr. Solberg');

  // validation: names are refused, a question is required
  await t.fill('#rf-patient', 'Jane Doe');
  await t.submit('[data-referral]');
  await t.expectText('[data-error-summary]', '3 fields need attention');
  await t.expectText('#rf-patient-err', 'sex and age only');

  await t.fill('#rf-patient', 'F, 58');
  await t.click('[data-urg="Routine"]');
  await t.press('[data-urg="Routine"]', 'ArrowRight');
  await t.expectCount('[data-urg="Soon (2 weeks)"][aria-checked="true"]', 1);
  await t.fill('#rf-q', 'New AF with breathlessness. Rate control or early cardioversion?');
  await t.check('[data-attach][value="ECG"]');
  await t.expectText('[data-preview]', 'SOON (2 WEEKS)');
  await t.expectText('[data-preview]', 'Attached: ECG');
  await t.check('[data-consent]');
  await t.submit('[data-referral]');

  await t.expectText('[data-view-title]', 'Messages');
  await t.expectText('[data-thread]', 'REFERRAL RF-4501');
  await t.expectText('[data-thread]', 'Question: New AF with breathlessness');
  await t.waitFor(() => t.text('[data-thread]').includes('Thanks, accepted'), { message: 'specialist accepted' });
  await t.expectText('[data-ref-status]', 'Accepted');

  await t.go('#/referral');
  await t.expectText('[data-sent]', 'RF-4501');
}
