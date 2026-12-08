// Covers & Co hero workflow: open the 20:00 Achebe booking and read their profile, seat them from the floor plan (a
// table held for a later booking is refused, the window table asks first because they avoid it), take the suggested
// booth, see the visit on their profile, add a service note for this visit, finish the table with the bill and see
// the note counted in Insights.
export default async function heroWorkflow(t) {
  await t.go('#/book/R-7');
  await t.expectText('dialog[open]', 'Tree nuts');
  await t.expectText('dialog[open]', 'likes booth, quiet; avoid window');
  await t.click('dialog[open] [data-detail-action="0"]');

  await t.expectText('[data-hint]', 'Seating Ngozi Achebe');
  await t.expectText('[data-suggested-id]', 'B2');
  await t.click('[data-table="M5"]');
  await t.expectText('.toast-region', 'M5 is held for Castellano at 20:30');
  await t.click('[data-table="W1"]');
  await t.expectText('dialog[open]', 'prefer not to sit by the window');
  await t.click('dialog[open] [data-close]');
  await t.expectText('[data-table="W1"]', 'Free');
  await t.click('[data-table="B2"]');
  await t.expectText('.toast-region', 'Achebe seated at B2. Visit 12 logged');
  await t.expectText('[data-table="B2"]', 'Achebe 2');

  await t.go('#/guests/G-1');
  await t.expectText('dialog[open] [data-history]', 'Tonight · 2 covers · B2 · bill pending');
  await t.click('dialog[open] [data-close]');

  await t.go('#/book/R-7');
  await t.click('dialog[open] [data-detail-action="1"]');
  await t.waitFor(() => t.$('#cc-note'), { message: 'note dialog opens' });
  await t.fill('#cc-note-text', 'ok');
  await t.submit('#cc-note');
  await t.expectText('#cc-note-text-err', 'Write a little more');
  await t.fill('#cc-note-text', 'Anniversary dessert sent with a candle; nut-free plate.');
  await t.submit('#cc-note');
  await t.expectText('.toast-region', 'Note saved to Ngozi Achebe');

  await t.go('#/book/R-7');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.waitFor(() => t.$('#cc-finish'), { message: 'finish dialog opens' });
  await t.fill('#cc-finish-spend', '164');
  await t.submit('#cc-finish');
  await t.expectText('[data-rows] tr[data-id="R-7"]', 'Finished');

  await t.go('#/insights');
  await t.expectText('[data-kpi="Visits with a note"]', '1 of 5');
  await t.expectText('[data-repeat]', 'Ngozi Achebe');
}
