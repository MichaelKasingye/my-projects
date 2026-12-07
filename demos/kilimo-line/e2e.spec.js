// Kilimo Line hero workflow: dial a wrong code, then *384# on the keypad; check maize at Eldoret; apply for DAP, ask for
// more bags than the limit allows, accept 2, get the PIN wrong once, then right; see the loan in Loans and the text in Advice.
export default async function heroWorkflow(t) {
  await t.go('#/menu');
  await t.fill('#kl-dial', '*123#');
  await t.click('[data-call]');
  await t.expectText('[data-note]', 'not a Kilimo Line code');
  await t.click('[data-clear]');
  await t.fill('#kl-dial', '');
  for (const k of ['*', '3', '8', '4', '#']) await t.click(`[data-key="${k}"]`);
  await t.click('[data-call]');
  await t.expectText('[data-ussd]', '1. Market prices');

  const reply = async (v) => { await t.fill('#kl-reply', v); await t.submit('[data-reply]'); };
  await reply('9');
  await t.expectText('[data-ussd]', 'Invalid choice');
  await reply('1');
  await reply('1');
  await reply('1');
  await t.expectText('[data-ussd]', 'Maize at Eldoret');
  await t.expectText('[data-ussd]', 'KES 3,600 per 90 kg bag');
  await reply('0');

  await reply('2');
  await t.expectText('[data-ussd]', 'Available: KES 10,000');
  await reply('1');
  await reply('1');
  await t.expectText('[data-ussd]', 'How many? 1 to 2');
  await reply('3');
  await t.expectText('[data-ussd]', 'Over your limit');
  await reply('2');
  await t.expectText('[data-ussd]', 'Repay KES 7,350');
  await reply('1');
  await reply('0000');
  await t.expectText('[data-ussd]', 'Wrong PIN. 2 tries left');
  await reply('1234');
  await t.expectText('[data-ussd]', 'Request KL-5391 received');
  await t.click('[data-ok]');

  await t.go('#/loans');
  const row = t.$('tr[data-row="KL-5391"]');
  t.expect(row && row.textContent.includes('Pending') && row.textContent.includes('Applied on *384#'), 'new loan listed as pending');
  await t.go('#/advice');
  await t.expectText('[data-post]', 'we received your request KL-5391');
}
