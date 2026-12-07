// Sorrel hero workflow: headache with fever → "See a GP today", saved in History; a warning sign ends in Emergency.
export default async function heroWorkflow(t) {
  await t.go('#/assess');
  await t.click('[data-symptom="headache"]');
  await t.expectText('[data-question]', 'How long');
  await t.click('[data-answer="1–3 days"]');
  await t.expectText('[data-question]', 'temperature');
  await t.click('[data-answer="Yes"]');
  // back keeps the answer
  await t.click('[data-back]');
  await t.expectCount('[data-answer="Yes"][aria-pressed="true"]', 1);
  await t.click('[data-answer="Yes"]');
  await t.click('[data-answer="No"]'); // sudden
  await t.click('[data-answer="No"]'); // neck
  await t.click('[data-answer="Yes"]'); // light
  await t.click('[data-answer="6"]');
  await t.expectText('[data-view-title]', 'Result');
  await t.expectText('[data-level]', 'See a GP today');
  await t.expectText('[data-view-body]', 'Viral infection');
  await t.click('[data-share-btn]');
  await t.expectText('[data-share]', 'Summary code');

  await t.go('#/history');
  const row = t.$$('[data-rows] tr[data-id]')[0];
  t.expect(row.textContent.includes('Headache') && row.textContent.includes('See a GP today'), 'newest assessment is first in History');

  // a red flag stops the questions and sends the person to emergency care
  await t.go('#/assess');
  await t.click('[data-symptom="headache"]');
  await t.click('[data-answer="Less than 24 hours"]');
  await t.click('[data-answer="No"]');
  await t.click('[data-answer="Yes"]'); // sudden onset
  await t.expectText('[data-level]', 'Emergency');

  // a rash that stays visible under a glass is an emergency
  await t.go('#/assess');
  await t.click('[data-symptom="rash"]');
  await t.click('[data-answer="1–3 days"]');
  await t.click('[data-answer="Yes"]'); // fever
  await t.click('[data-answer="Yes"]'); // glass test
  await t.expectText('[data-level]', 'Emergency');

  // severe stomach pain is never "within 2 days"
  await t.go('#/assess');
  await t.click('[data-symptom="stomach"]');
  await t.click('[data-answer="Less than 24 hours"]');
  await t.click('[data-answer="No"]'); // fever
  await t.click('[data-answer="No"]'); // sudden or bleeding
  await t.click('[data-answer="No"]'); // fluids
  await t.click('[data-answer="9"]');
  await t.expectText('[data-level]', 'See a GP today');

  // profile validation
  await t.go('#/profile');
  await t.fill('#sr-age', '12');
  await t.submit('[data-profile]');
  await t.expectText('[data-error-summary]', 'between 16 and 110');
}
