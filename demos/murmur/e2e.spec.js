// Murmur hero workflow: talk through a presentation worry (traps named, belief rated, balanced thought saved),
// accept 4-7-8 breathing, finish it, log mood with the "after" belief, and see it on the week chart and in Saved.
export default async function heroWorkflow(t) {
  await t.go('#/chat');
  await t.expectText('[data-view-body]', 'Not medical advice');
  await t.click('[data-chip="I cannot stop worrying about tomorrow’s presentation"]');
  await t.waitFor(() => t.$('[data-chip="I will freeze and everyone will think I am useless"]'), { message: 'thought chip' });
  await t.click('[data-chip="I will freeze and everyone will think I am useless"]');
  await t.waitFor(() => t.text('[data-log]').includes('catastrophising'), { message: 'traps named' });
  await t.expectText('[data-log]', 'mind-reading');
  await t.expectText('[data-log]', 'labelling');
  await t.click('[data-chip="70"]');
  await t.waitFor(() => t.$('[data-chip="One bad moment would not define them"]'), { message: 'reframe chip' });
  await t.click('[data-chip="One bad moment would not define them"]');
  await t.waitFor(() => t.$('[data-chip="Yes, start breathing"]'), { message: 'breathing offer' });
  await t.click('[data-chip="Yes, start breathing"]');
  await t.waitFor(() => t.$('[data-toggle]'), { message: 'breathing player opened' });
  await t.expectText('[data-view-body]', '4-7-8 breathing');

  // the pacer runs: start, see the phase, then skip to the end
  await t.click('[data-toggle]');
  await t.expectText('[data-phase]', 'Breathe in');
  await t.click('[data-finish]');
  await t.expectText('[data-done]', 'Well done');
  await t.click('[data-log-mood]');

  await t.expectText('[data-after]', 'After 4-7-8 breathing');
  await t.submit('[data-checkin]');
  await t.expectText('[data-score-err]', 'Choose a number');
  await t.click('[data-score="7"]');
  await t.check('[data-feel][value="Settled"]');
  await t.fill('#mm-belief', '40');
  await t.submit('[data-checkin]');
  await t.expectText('[data-entries] li', 'Settled');
  const todayBar = t.$$('[data-week] rect').pop();
  t.expect(todayBar && todayBar.querySelector('title').textContent === 'Today: 7', 'today shows 7 on the chart');

  await t.go('#/saved');
  await t.expectText('[data-rows]', 'I will freeze and everyone will think I am useless');
  await t.expectText('[data-rows]', '70 → 40');

  // crisis language gets safety guidance before anything else
  await t.go('#/chat');
  await t.fill('#asst-input', 'sometimes I want to hurt myself');
  await t.submit('[data-form]');
  await t.waitFor(() => t.text('[data-log]').includes('contact local emergency services now'), { message: 'crisis reply' });

  // other common phrasings reach the same guidance
  for (const phrase of ['I want to die', 'I feel like ending things', 'there is no point in living', 'I don’t want to live', 'I want to end it', 'I dont want to be alive', 'what is the point of living']) {
    await t.fill('#asst-input', phrase);
    await t.submit('[data-form]');
    await t.waitFor(() => t.$$('[data-msg="bot"]').pop()?.textContent.includes('contact local emergency services now'), { message: `crisis reply for "${phrase}"` });
  }
}
