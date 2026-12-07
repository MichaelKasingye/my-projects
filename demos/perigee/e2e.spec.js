// Perigee hero workflow: select AURORA-2, find its next pass, open the sky view, schedule it, see it in Schedule and Passes.
export default async function heroWorkflow(t) {
  await t.go('#/tracks');
  await t.click('[data-pick="AUR2"]');
  await t.expectText('[data-detail]', 'AURORA-2');
  await t.click('[data-next-link]');
  await t.expectText('[data-next-pass]', 'AURORA-2');
  await t.click('[data-next-pass] [data-focus]');
  await t.expectText('[data-focus-panel]', 'AURORA-2');

  await t.go('#/sky');
  await t.expectText('.pg-plot h2', 'AURORA-2');
  await t.expectCount('[data-sky-plot] svg polyline', 1);
  await t.click('.pg-facts [data-schedule]');
  await t.submit('#pg-sched');
  await t.expectText('.pg-plot', 'Scheduled');

  await t.go('#/schedule');
  await t.expectText('[data-rows]', 'AURORA-2');
  await t.go('#/passes?sat=AUR2');
  await t.expectText('[data-passes] tr[aria-selected="true"]', 'Scheduled');

  // one antenna cannot track two overlapping passes
  await t.go('#/passes');
  const rows = t.$$('[data-passes] tr[data-window]').filter((r) => r.querySelector('[data-schedule]'));
  const win = (r) => r.dataset.window.split('-').map(Number);
  let pair = null;
  for (let i = 0; i < rows.length && !pair; i += 1) {
    for (let j = i + 1; j < rows.length; j += 1) {
      const [a0, a1] = win(rows[i]); const [b0, b1] = win(rows[j]);
      if (a0 < b1 && b0 < a1) { pair = [rows[i].dataset.pass, rows[j].dataset.pass]; break; }
    }
  }
  t.expect(pair, 'found two overlapping passes in 24 h');
  await t.click(`[data-schedule="${pair[0]}"]`);
  await t.submit('#pg-sched');
  await t.click(`[data-schedule="${pair[1]}"]`);
  await t.submit('#pg-sched');
  await t.expectText('dialog[open] .field-error', 'Conflict');
  await t.click('dialog[open] [data-close]');

  await t.go('#/satellites');
  await t.click('[data-create]');
  await t.fill('#rw-satellites-new-name', 'TERN-2');
  await t.fill('#rw-satellites-new-norad', '93999');
  await t.fill('#rw-satellites-new-operator', 'Ternwave');
  await t.submit('#rw-satellites-new');
  await t.expectText('[data-rows]', 'TERN-2');
  await t.go('#/passes?sat=TERN2');
  await t.expectText('[data-passes]', 'TERN-2');
}
