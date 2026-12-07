// Stillroom hero workflow: Today suggests Stress day 3; the course shows days 1-2 done and 4 locked; play day 3,
// finish it, and see the streak go up by one and the course move on to day 4. Then find a 5-minute session.
export default async function heroWorkflow(t) {
  await t.go('#/today');
  await t.expectText('#st-next-h', 'Noticing thoughts');
  const before = Number(t.text('[data-streak] .num'));
  t.expect(before === 11, `streak forgives one rest day a week (got ${before})`);

  await t.go('#/courses');
  await t.click('[data-course="stress"]');
  await t.expectText('[data-progress]', '2 of 10 days done');
  t.expect(t.$('[data-day="4"]').dataset.state === 'locked', 'day 4 is locked');
  await t.click('[data-play-next]');

  await t.expectText('[data-view-body]', 'Day 3 of 10');
  await t.click('[data-play]');
  t.expect(t.$('[data-play]').getAttribute('aria-label') === 'Pause', 'playing');
  await t.waitFor(() => t.text('[data-time]') !== '10:00', { message: 'time runs', timeout: 3000 });
  await t.click('[data-skip]');
  await t.expectText('[data-finished]', 'Session complete');
  await t.expectText('[data-streak-after]', String(before + 1));
  await t.click('[data-feel="Calmer"]');

  await t.go('#/courses/stress');
  await t.expectText('[data-progress]', '3 of 10 days done');
  t.expect(t.$('[data-day="4"]').dataset.state === 'next', 'day 4 is next');

  await t.go('#/today');
  await t.expectText('#st-next-h', 'Letting be');
  await t.expectText('[data-streak]', String(before + 1));

  await t.go('#/library');
  await t.select('[data-filter="length"]', '5 min');
  await t.expectText('[data-count]', '5 sessions');
  await t.click('[data-select="s-05"]');
  await t.expectText('[data-view-body]', 'Rain on the window');
}
