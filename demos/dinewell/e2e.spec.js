// Dinewell hero workflow: search for six on Saturday around 19:30 (Verdure is full, two places have no table for six),
// open Casa Lumbre and book 19:30 (a bad mobile number is refused), see the booking and the slot shown as taken, try a
// second table that evening (refused as a clash), confirm tomorrow's booking from its reminder, then cancel the new
// booking and see 19:30 free again.
const saturdayIso = () => {
  const d = new Date(); d.setDate(d.getDate() + (((6 - d.getDay()) + 7) % 7 || 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default async function heroWorkflow(t) {
  await t.go('#/search');
  await t.select('#dw-date', saturdayIso());
  await t.select('#dw-party', '6');
  await t.select('#dw-time', '19:30');
  await t.expectText('[data-count]', '5 restaurants');
  await t.expectText('[data-full]', 'Verdure');
  await t.expectText('[data-size]', 'Osteria Nove');
  await t.expectText('[data-result="casa-lumbre"]', '19:00');

  await t.click('.dw-card-h [data-open-r="casa-lumbre"]');
  await t.expectText('#dw-r-h', 'Casa Lumbre');
  await t.click('[data-book="casa-lumbre"][data-time="19:30"]');
  await t.waitFor(() => t.$('#dw-book'), { message: 'booking dialog opens' });
  await t.expectText('[data-book-sum]', '6 people');
  await t.fill('#dw-book-phone', 'call me');
  await t.submit('#dw-book');
  await t.expectText('#dw-book-phone-err', 'mobile number');
  await t.fill('#dw-book-phone', '+46 70 555 0142');
  await t.select('#dw-book-occasion', 'Birthday');
  await t.submit('#dw-book');
  await t.expectText('dialog[open]', 'B-102');
  await t.expectText('dialog[open]', '19:30');
  await t.click('dialog[open] [data-close]');

  await t.go('#/restaurant/casa-lumbre');
  await t.expectCount('[data-taken="19:30"]', 1);
  await t.expectCount('[data-book][data-time="19:00"]', 1);

  await t.go('#/search');
  await t.click('[data-book="kin-ramen"][data-time="20:15"]');
  await t.expectText('.toast-region', 'You have a table at Casa Lumbre at 19:30');

  await t.go('#/bookings/B-101');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.expectText('.toast-region', 'knows you are coming');
  await t.expectText('[data-rows] tr[data-id="B-101"]', 'Confirmed');

  await t.go('#/bookings/B-102');
  await t.click('dialog[open] [data-detail-action="0"]');
  await t.click('dialog[open] [data-ok]');
  await t.expectText('[data-rows] tr[data-id="B-102"]', 'Cancelled');
  await t.go('#/restaurant/casa-lumbre');
  await t.expectCount('[data-book][data-time="19:30"]', 1);
}
