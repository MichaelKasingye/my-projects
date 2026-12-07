// Plumbline hero workflow: Level 5 drywall shows a slight lag from a two-week-old capture; process this morning's capture,
// see drywall jump to Behind with a 16-day forecast, raise a delay, and move it to Recovery planned (a plan is required).
export default async function heroWorkflow(t) {
  await t.go('#/floors');
  await t.expect(t.$('[data-cell="5:drywall"]').dataset.st === 'Slight lag', 'Level 5 drywall starts as a slight lag');
  await t.expectText('[data-cell="5:drywall"]', '30%');
  await t.expectText('tr[data-floor="5"]', 'New capture');

  await t.go('#/captures');
  await t.expectText('[data-waiting]', 'CAP-231');
  await t.click('[data-rows] tr[data-id="CAP-231"]');
  await t.click('dialog[open] [data-detail-action]');
  await t.waitFor(() => location.hash === '' || t.$('[data-detail]'), { message: 'floors heatmap opens' });
  await t.expectText('[data-detail]', 'Level 5 · Drywall');
  await t.expectText('[data-actual]', '31%');
  t.expect(t.$('[data-cell="5:drywall"]').dataset.st === 'Behind', 'drywall is now behind');
  await t.expectText('[data-forecast]', '16 days late');
  await t.expectText('[data-forecast]', 'Ceiling grid');
  t.expect(!t.text('tr[data-floor="5"]').includes('New capture'), 'no capture left waiting on Level 5');

  await t.click('[data-raise]');
  await t.click('dialog[open] [data-ok]');
  await t.expectText('[data-detail]', 'DL-16');

  await t.go('#/delays');
  await t.expectText('[data-lane="Flagged"]', 'DL-16');
  await t.click('[data-move="DL-16"][data-to="Investigating"]');
  await t.click('[data-move="DL-16"][data-to="Recovery planned"]');
  await t.waitFor(() => t.$('#pl-rec'), { message: 'recovery plan is asked for' });
  await t.submit('#pl-rec');
  await t.expectText('#pl-rec-recovery-err', 'Recovery plan');
  await t.fill('#pl-rec-recovery', 'Ridley returns its Level 5 crew Monday and adds a second crew on Saturdays.');
  const d = new Date(Date.now() + 14 * 864e5);
  await t.fill('#pl-rec-recoverBy', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  await t.submit('#pl-rec');
  await t.expectText('[data-lane="Recovery planned"]', 'DL-16');

  await t.go('#/trades');
  await t.expectText('[data-kpi="Longest forecast slip"]', '16 days');
  await t.expectText('tr[data-trade-row="drywall"]', 'L5');
}
