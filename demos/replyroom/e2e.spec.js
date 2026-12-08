// Replyroom hero workflow: open the oldest ticket, answer it with the suggested tracking macro (filled from the order)
// and close it; the same macro on an unshipped order is stopped because the tracking number is missing; an agent's
// refund above $50 is refused; Statistics shows the longest wait move to the next ticket, and a team lead tightens the
// target and can't save a macro with an unknown placeholder.
export default async function heroWorkflow(t) {
  await t.go('#/inbox');
  await t.click('[data-open="T-501"]');
  await t.expectText('[data-side]', 'AG-20418');
  await t.click('[data-suggest-macro="0"]');
  t.expect(t.$('#ib-reply').value.includes('Parcelway. Tracking number PW4471908322'), 'macro fills carrier and tracking');
  t.expect(t.$('#ib-reply').value.includes('Hi Ella'), 'macro fills first name');
  await t.click('[data-reply] [data-send-close]');
  await t.expectText('.toast-region', 'closed');
  await t.expectText('[data-open="T-501"]', 'Solved');

  await t.click('[data-open="T-505"]');
  await t.click('[data-macro="0"]');
  t.expect(t.$('#ib-reply').value.includes('{tracking_number}'), 'unknown tracking stays as a placeholder');
  await t.click('[data-reply] button[type="submit"]:not([data-send-close])');
  await t.expectText('[data-reply] [data-err]', 'AG-20455 has not shipped yet');
  t.expect(t.$$('[data-thread] .bubble').length === 1, 'nothing was sent');

  await t.click('[data-open="T-504"]');
  await t.click('[data-refund="AG-20391"]');
  await t.waitFor(() => t.$('#rr-refund'), { message: 'refund dialog opens' });
  await t.fill('#rr-refund-amount', '80');
  await t.select('#rr-refund-reason', 'Damaged item');
  await t.submit('#rr-refund');
  await t.expectText('#rr-refund-amount-err', 'up to $50.00');
  await t.fill('#rr-refund-amount', '40');
  await t.submit('#rr-refund');
  await t.expectText('[data-order="AG-20391"]', '$40.00 refunded');

  await t.go('#/stats');
  await t.expectText('[data-kpi="Longest wait for a first reply"]', 'Rohan Gupta');
  await t.expectText('[data-kpi="Solved with a macro"]', '3 of 3');

  await t.select('#persona', 'Team lead');
  await t.go('#/stats');
  await t.select('#rr-sla', '30');
  await t.expectText('[data-kpi="Waiting for a first reply"]', 'over the 30 min target');

  await t.go('#/macros');
  await t.click('[data-create]');
  await t.fill('#rw-macros-new-name', 'Address change');
  await t.select('#rw-macros-new-intent', 'Shipping');
  await t.fill('#rw-macros-new-body', 'Hi {name}, we have updated the address.');
  await t.submit('#rw-macros-new');
  await t.expectText('#rw-macros-new-body-err', 'Unknown placeholder {name}');
}
