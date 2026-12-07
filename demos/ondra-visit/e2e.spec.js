// Ondra Visit hero workflow: book a visit for a sore throat, wait in the queue, consult, and read the new summary.
export default async function heroWorkflow(t) {
  await t.go('#/book');
  // validation: nothing chosen
  await t.submit('[data-book]');
  await t.expectText('[data-error-summary]', 'Check 3 answers');
  // a red flag blocks the video visit
  await t.click('[data-flag][value="breathing"]');
  await t.expectText('[data-urgent]', 'emergency services');
  t.expect(t.$('[data-book] button[type="submit"]').disabled, 'booking is blocked with a red flag');
  await t.click('[data-flag][value="breathing"]');

  await t.click('[data-reason][value="sore-throat"]');
  await t.select('#ov-duration', '1–3 days');
  await t.click('[data-answer="fever"][value="37.5–38.4 °C"]');
  await t.fill('#ov-note', 'Allergic to penicillin');
  await t.submit('[data-book]');
  await t.expectText('[data-position]', '4 people ahead');

  for (let i = 0; i < 4; i += 1) await t.click('[data-advance]');
  await t.expectText('[data-ready-card]', 'Dr. Anika Iyer is ready');
  await t.click('[data-join]');
  await t.expectText('[data-view-title]', 'Consult');
  await t.expectText('[data-chat]', 'sore throat');
  await t.fill('[data-msg]', 'It hurts to swallow since yesterday');
  await t.submit('[data-send]');
  await t.expectText('[data-chat]', 'open your mouth');
  await t.click('[data-end]');
  await t.click('dialog[open] [data-ok]');

  await t.expectText('[data-view-title]', 'My visits');
  await t.expectText('dialog[open] [data-summary]', 'viral');
  await t.click('dialog[open] [data-close]');
  await t.expectText('[data-rows]', 'Sore throat');
  await t.go('#/waiting');
  await t.expectText('[data-view-body]', 'You are not in the queue');
}
