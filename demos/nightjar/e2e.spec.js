// Nightjar hero workflow: build a rain-and-fire mix by hand, set a 30-minute timer, start it, log tonight's mood,
// see a matching story suggested, and find tonight on the Check-ins strip.
export default async function heroWorkflow(t) {
  await t.go('#/mixer');
  await t.click('[data-start]');
  await t.expectText('[data-start-err]', 'at least one layer');

  await t.click('[data-toggle="rain"]');
  t.expect(t.$('[data-toggle="rain"]').getAttribute('aria-pressed') === 'true', 'rain is on');
  await t.fill('#nj-v-fire', '40');
  await t.expectText('[data-mixname]', 'Rain and fire');
  await t.click('[data-timer="15"]');
  await t.press('[data-timer="15"]', 'ArrowRight');
  await t.expectCount('[data-timer="30"][aria-checked="true"]', 1);
  await t.click('[data-start]');
  await t.expectText('[data-now]', 'Rain and fire');
  await t.expectText('[data-now]', 'left');
  await t.fill('#nj-name', 'Storm cabin');
  await t.submit('[data-save]');
  await t.expectText('.nj-presets', 'Storm cabin');

  await t.go('#/tonight');
  await t.expectText('[data-now]', 'Rain and fire');
  await t.click('[data-mood="restless"]');
  await t.expectText('[data-checked]', 'Saved for tonight');
  await t.expectText('[data-pick]', 'Tea Garden Rain');

  await t.go('#/checkins');
  const last = t.$$('[data-strip] li').pop();
  t.expect(last.dataset.today === 'true' && last.textContent.includes('Restless'), 'tonight is on the strip');

  // a story replaces the soundscape
  await t.go('#/stories');
  await t.select('[data-filter="narrator"]', 'Idris');
  await t.expectText('[data-count]', '3 stories');
  await t.click('[data-select="tromso"]');
  await t.expectText('[data-now]', 'Night Train to Tromsø');
  await t.click('[data-stop]');
  await t.expectNoText('[data-view-body]', 'Now playing');
}
