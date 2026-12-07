// Parasol hero workflow: price a quote by chat and save it, read a coverage line, report a stolen bike in the claim chat
// (with validation), get an instant decision, and find the paid claim in Claims and the reduced limit on My policy.
export default async function heroWorkflow(t) {
  await t.go('#/quote');
  await t.click('[data-chip="Apartment"]');
  await t.waitFor(() => t.text('[data-log]').includes('ZIP code'), { message: 'asks for ZIP' });
  await t.fill('#asst-input', 'not sure');
  await t.submit('[data-form]');
  await t.waitFor(() => t.text('[data-log]').includes('5-digit ZIP code, for example'), { message: 'ZIP re-asked' });
  await t.fill('#asst-input', 'it is 10027');
  await t.submit('[data-form]');
  await t.waitFor(() => t.$('[data-chip="$25,000"]'), { message: 'belongings question' });
  await t.click('[data-chip="$25,000"]');
  await t.waitFor(() => t.$('[data-chip="Yes, add bicycle cover"]'), { message: 'bike question' });
  await t.fill('#asst-input', 'yes');
  await t.submit('[data-form]');
  await t.waitFor(() => t.$('[data-chip="$500"]'), { message: 'deductible question' });
  await t.click('[data-chip="$500"]');
  await t.waitFor(() => t.text('[data-log]').includes('Your price is $20.90 a month'), { message: 'final price' });
  await t.expectText('[data-price]', '$20.90');
  await t.click('[data-chip="Save this quote"]');
  await t.waitFor(() => t.text('[data-log]').includes('Saved as Q-'), { message: 'quote saved' });

  await t.go('#/policy');
  await t.expectText('[data-saved-quotes]', '$0.70 less than now');
  await t.click('[data-explain="bike"]');
  await t.expectText('#ps-ex-bike', 'if they were locked');
  await t.expectText('[data-cover="bike"]', '$1,500 left of $1,500');

  await t.go('#/claim');
  await t.click('[data-pick="Stolen bicycle"]');
  await t.fill('#ps-cf', 'x');
  await t.submit('[data-answer]');
  await t.expectText('#ps-cf-err', 'Describe the bike');
  await t.fill('#ps-cf', 'Grey city bike, 8 gears');
  await t.submit('[data-answer]');
  const future = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
  await t.fill('#ps-cf', future);
  await t.submit('[data-answer]');
  await t.expectText('#ps-cf-err', 'in the future');
  await t.fill('#ps-cf', new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10));
  await t.submit('[data-answer]');
  await t.click('[data-pick="Locked in a public place"]');
  await t.fill('#ps-cf', '2048817');
  await t.submit('[data-answer]');
  await t.expectText('#ps-cf-err', 'two letters then digits');
  await t.fill('#ps-cf', 'ny-2048817');
  await t.submit('[data-answer]');
  await t.fill('#ps-cf', '$1,240');
  await t.check('[data-receipt]');
  await t.submit('[data-answer]');
  await t.expectText('[data-review]', 'Paid now: $1,140');
  await t.expectText('[data-review]', 'Simulated — no real transaction');
  await t.click('[data-submit-claim]');
  await t.expectText('[data-decision]', 'Approved. $1,140 is on its way');

  await t.click('[data-decision] a[href^="#/claims/"]');
  await t.waitFor(() => t.$('dialog[open]'), { message: 'claim detail opens from the link' });
  await t.expectText('dialog[open]', 'NY-2048817');
  await t.expectText('dialog[open]', 'Minus the $100 deductible');
  await t.click('dialog[open] [data-close]');
  await t.expectText('[data-rows]', 'Bicycle theft');

  await t.go('#/policy');
  await t.expectText('[data-cover="bike"]', '$260 left of $1,500');
  await t.expectText('[data-policy-claims]', 'Grey city bike');

  // unlocked bikes are not decided instantly
  await t.go('#/claim');
  await t.click('[data-restart]');
  await t.click('[data-pick="Stolen bicycle"]');
  await t.fill('#ps-cf', 'Red folding bike');
  await t.submit('[data-answer]');
  await t.fill('#ps-cf', new Date(Date.now() - 864e5).toISOString().slice(0, 10));
  await t.submit('[data-answer]');
  await t.click('[data-pick="Unlocked"]');
  await t.click('[data-no-police]');
  await t.fill('#ps-cf', '400');
  await t.submit('[data-answer]');
  await t.expectText('[data-review]', 'In review');
}
