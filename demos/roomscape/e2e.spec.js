// Roomscape hero workflow: from the hall, walk into the kitchen on the plan, tag the oven (a note is required), see the
// tag in the room, as a marker on the plan and in Tags; measure the living room's north wall edge to edge (6.00 m, the
// points snap to the corners) and save it; then answer a viewer's question as the agent.
export default async function heroWorkflow(t) {
  const clickWall = (x, h) => {
    const svg = t.$('[data-mcanvas] svg');
    const m = svg.getScreenCTM(); const W = svg.ownerDocument.defaultView;
    const y = 2.7 - h;
    svg.dispatchEvent(new W.MouseEvent('click', { bubbles: true, clientX: m.a * x + m.e, clientY: m.d * y + m.f }));
  };

  await t.go('#/tour');
  await t.expect(t.$('[data-room-view]').dataset.roomView === 'hall', 'the tour starts in the hall');
  await t.press('[data-room="kitchen"]', 'Enter');
  await t.waitFor(() => t.$('[data-room-view="kitchen"]'), { message: 'walked into the kitchen' });
  await t.expectCount('[data-room-tags] li', 3);
  await t.click('[data-face="E"]');
  await t.press('[data-feature="kit-oven"]', 'Enter');
  await t.waitFor(() => t.$('#rs-tag'), { message: 'tag form opens' });
  t.expect(t.$('#rs-tag-feature').value === 'kit-oven', 'the oven is chosen');
  await t.submit('#rs-tag');
  await t.expectText('#rs-tag-note-err', 'Note');
  await t.fill('#rs-tag-note', 'Single fan oven, 71 litres. Serviced in March.');
  await t.submit('#rs-tag');
  await t.expectCount('[data-room-tags] li', 4);
  await t.expectText('[data-room-tags]', 'Single fan oven');
  await t.expectCount('[data-mark="TG-301"]', 1);
  await t.expectCount('[data-pin="TG-301"]', 1);

  await t.go('#/tags');
  await t.expectText('[data-rows] tr[data-id="TG-301"]', 'Oven');

  await t.go('#/measure/living');
  await t.click('[data-wall="N"]');
  clickWall(0.07, 1.0);
  await t.expectText('[data-readout]', 'second point');
  clickWall(5.92, 1.0);
  await t.expectText('[data-readout]', '6.00 m');
  await t.submit('#rs-m-form');
  await t.expectText('#rs-m-label-err', 'label');
  await t.fill('#rs-m-label', 'Sofa wall');
  await t.click('[data-quick="width"]');
  t.expect(t.$('#rs-m-label').value === 'Sofa wall', 'the label survives a redraw');
  await t.expectText('[data-readout]', '6.00 m');
  await t.submit('#rs-m-form');
  await t.expectText('[data-saved]', 'Sofa wall');
  await t.expectText('[data-saved]', '6.00 m');

  await t.go('#/tags');
  await t.expectText('[data-open-questions]', '1 question waits');
  await t.click('[data-rows] tr[data-id="TG-105"]');
  await t.click('dialog[open] [data-detail-action="1"]');
  await t.waitFor(() => t.$('#rs-answer'), { message: 'answer form opens' });
  await t.fill('#rs-answer-answer', 'Yes, it is included in the sale.');
  await t.submit('#rs-answer');
  await t.expectText('[data-rows] tr[data-id="TG-105"]', 'Answered');
  await t.expectText('[data-open-questions]', 'Every question is answered');
}
