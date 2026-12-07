// Alder Therapy hero workflow: pass the safety check, answer eight questions (anxiety + work stress, video, evenings,
// structured, Harbor Mutual), see Daniel Okoro ranked first with reasons, choose him, book a first session, message him.
export default async function heroWorkflow(t) {
  await t.go('#/match');
  await t.expectText('[data-view-body]', 'Not medical advice');
  await t.click('[data-safety="No"]');

  // a question cannot be skipped
  await t.submit('[data-question]');
  await t.expectText('[data-q-err]', 'Choose an answer');

  const answers = [
    ['multi', ['Anxiety', 'Work stress']], ['one', 'Yes'], ['one', 'Video'], ['multi', ['Evenings']], ['one', 'No preference'],
    ['one', 'English'], ['one', 'Practical and structured'], ['one', 'Harbor Mutual (simulated insurer)'],
  ];
  for (const [i, [kind, v]] of answers.entries()) {
    await t.expectText('.at-step', `Question ${i + 1} of 8`);
    for (const x of [].concat(v)) await t.click(`[data-${kind}="${x}"]`);
    if (i === 0) {
      // at most three focus areas
      await t.click('[data-multi="Sleep"]');
      await t.click('[data-multi="Grief"]');
      await t.expectText('[data-q-err]', 'Choose up to 3');
      await t.click('[data-multi="Sleep"]');
    }
    await t.submit('[data-question]');
  }

  await t.expectText('[data-results]', 'Daniel Okoro');
  const first = t.$('[data-results] > li');
  t.expect(first.dataset.therapist === 'okoro', 'Daniel Okoro ranks first');
  t.expect(first.textContent.includes('Focuses on anxiety and work stress') && first.textContent.includes('Takes Harbor Mutual'), 'his match explains itself');
  t.expect(t.$$('[data-results] [data-kind="no"]').length > 0, 'weaker matches say what does not fit');
  await t.click('[data-choose="okoro"]');
  await t.expectText('[data-therapist="okoro"]', 'Your therapist');

  await t.go('#/sessions');
  await t.expectText('[data-view-body]', 'Daniel Okoro');
  const slot = t.$$('[data-slot]').find((b) => b.closest('[data-view-body]'));
  t.expect(slot, 'a free hour is offered');
  slot.click();
  await t.expectText('dialog[open]', 'Book a session');
  await t.submit('dialog[open] form');
  await t.waitFor(() => t.$$('.cal-event').some((e) => e.textContent.includes('First session')), { message: 'first session on the calendar' });

  await t.go('#/messages/th-okoro');
  await t.expectText('[data-thread]', 'Thanks for choosing me');
  await t.expectText('[data-side]', 'Next session');
  await t.fill('#ib-reply', 'Mostly I cannot switch off after work.');
  await t.submit('[data-reply]');
  await t.waitFor(() => t.text('[data-thread]').includes('We can start there'), { message: 'scripted reply' });

  // the safety answer "Yes" stops matching and points to emergency help
  await t.go('#/match');
  await t.click('[data-restart]');
  await t.click('[data-safety="Yes"]');
  await t.expectText('[data-crisis]', 'Contact local emergency services');
  await t.click('[data-safety="No"]');
  await t.expectText('.at-step', 'Question 1 of 8');
}
