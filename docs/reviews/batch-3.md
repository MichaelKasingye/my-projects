# Batch 3 review: products 22–30

## What was built
| # | Product | Shell / composition | Views | Hero workflow |
|---|---|---|---|---|
| 22 | Trestle | sidebar / enterprise | Project home, RFIs, Submittals, Daily logs, Budget | Answer an RFI with a cost impact, convert it to a change event, and see the budget forecast move on Budget and Project home |
| 23 | Solstice Site | workspace-tabs / product-shot | Massing, Sun analysis, Options, Report | Raise Block B to 9 storeys, run the sun analysis, save it as an option and compare it in Options |
| 24 | Snaglist | icon-rail / split-hero | Plan, Snags, Trades, Report | Pin a defect on the Level 2 plan, assign it to the joinery trade, and see it in Snags, under Joinery in Trades and in the Report |
| 25 | Plumbline | console-dark / metrics-led | Floors, Captures, Delays, Trades | Process the new capture for Level 5, see drywall flagged as behind, raise a delay and move it to Recovery planned |
| 26 | Gablework | topnav / editorial | Jobs, Schedule, Selections, Change orders | As the client, choose the upgraded kitchen tile and approve the change order; the contract price and schedule update |
| 27 | Porchlight | split-map / map-led | Search, Listing, Saved homes, Estimate a home | Save a listing from the map, request a viewing, and see it on your Saved homes list with the viewing time |
| 28 | Tenantry | sidebar / metrics-led | Portfolio, Units, Rent roll, Maintenance | Dispatch a leak request to a plumber, close it, and see the unit's red badge clear in Units and the work-order count drop in Portfolio |
| 29 | Quadrant CRE | workspace-tabs / enterprise | Comps, Market, Availability, Comp sets | Add three lease comps to a new comp set for a client pitch and see the averages update in Comp sets |
| 30 | Roomscape | console-dark / product-shot | Tour, Measure, Tags, Spaces | Walk into the kitchen, add a tag on the oven, and see it in Tags and as a marker on the plan |

## Definition of Done
| Check | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 |
|---|---|---|---|---|---|---|---|---|---|
| Hero workflow e2e (`demos/<slug>/e2e.spec.js`) | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Every view loads, one `<h1>`, axe clean at 1440 and 375 | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| 375 px: no sideways scroll, no content past the view edge | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| No missing sprite icons | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Guided tour advances on real events | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Regulated actions show "Simulated — no real transaction" | pass (after fix 1) | n/a | n/a | n/a | pass | n/a | pass | n/a | n/a |
| Scripted AI outputs labelled as simulated | n/a | pass (label added at the gate) | n/a | pass | n/a | pass | n/a | pass | pass |
| No national ID, card or bank inputs | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| No reference names rendered, Arial only, no console errors | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Landing, login, preview screenshot, product docs | pass | pass | pass | pass | pass | pass | pass | pass | pass |

## Commands and results
| Command | Result |
|---|---|
| `.venv/bin/python scripts/verify.py` (before review) | Browser-test step failed once while the reviewer ran its own tests in parallel. A clean rerun of `test_browser.py --shards 6` passed 412/412 with 0 console errors. |
| `test_browser.py --only <the nine Batch 3 products> --shards 3` (after fixes) | 63/63, 0 console errors |
| `test_browser.py --only panelwise` (the other inspection-module user) | 7/7 |
| `lint.py` | 344 HTML, 115 CSS, 284 JS, 0 errors (with the new `data-view` rule) |
| `check_registry.py` | 111 products, 32 complete, 0 errors (with the new demo-email rule) |
| `.venv/bin/python scripts/verify.py` (after fixes) | First run: 411/412, the Rounds one-click login timed out under 6-shard load and passed alone. Second run: PASSED (all ten steps). |

## Screenshots
| | |
|---|---|
| Trestle landing ![](batch-3/demos-trestle-index-html-1440.webp) | Trestle budget ![](batch-3/demos-trestle-app-html-budget-1440.webp) |
| Solstice sun analysis ![](batch-3/demos-solstice-site-app-html-sun-1440.webp) | Solstice options ![](batch-3/demos-solstice-site-app-html-options-1440.webp) |
| Snaglist plan ![](batch-3/demos-snaglist-app-html-plan-s-2035-1440.webp) | Snaglist report ![](batch-3/demos-snaglist-app-html-report-1440.webp) |
| Plumbline floors ![](batch-3/demos-plumbline-app-html-floors-1440.webp) | Plumbline delays ![](batch-3/demos-plumbline-app-html-delays-1440.webp) |
| Gablework selections ![](batch-3/demos-gablework-app-html-selections-1440.webp) | Gablework schedule ![](batch-3/demos-gablework-app-html-schedule-1440.webp) |
| Porchlight search ![](batch-3/demos-porchlight-app-html-search-pl-1404-1440.webp) | Porchlight listing ![](batch-3/demos-porchlight-app-html-listing-pl-1404-1440.webp) |
| Tenantry units ![](batch-3/demos-tenantry-app-html-units-1440.webp) | Tenantry maintenance ![](batch-3/demos-tenantry-app-html-maintenance-1440.webp) |
| Quadrant comp sets ![](batch-3/demos-quadrant-cre-app-html-sets-1440.webp) | Quadrant market ![](batch-3/demos-quadrant-cre-app-html-market-riverside-1440.webp) |
| Roomscape tour ![](batch-3/demos-roomscape-app-html-tour-kitchen-1440.webp) | Roomscape measure ![](batch-3/demos-roomscape-app-html-measure-living-1440.webp) |
| Trestle budget 375 ![](batch-3/demos-trestle-app-html-budget-375.webp) | Solstice massing 375 ![](batch-3/demos-solstice-site-app-html-massing-375.webp) |
| Snaglist plan 375 ![](batch-3/demos-snaglist-app-html-plan-375.webp) | Plumbline floors 375 ![](batch-3/demos-plumbline-app-html-floors-375.webp) |
| Gablework schedule 375 ![](batch-3/demos-gablework-app-html-schedule-375.webp) | Porchlight listing 375 ![](batch-3/demos-porchlight-app-html-listing-375.webp) |
| Tenantry units 375 ![](batch-3/demos-tenantry-app-html-units-375.webp) | Quadrant comps 375 ![](batch-3/demos-quadrant-cre-app-html-comps-375.webp) |
| Roomscape tour 375 ![](batch-3/demos-roomscape-app-html-tour-375.webp) | Roomscape tags 375 ![](batch-3/demos-roomscape-app-html-tags-375.webp) |

## Found while building
| Finding | Action |
|---|---|
| Porchlight's `[data-view]` button collided with the shell's `main[data-view]` | Renamed to `data-book`. New lint rule: product code may not use `data-view`. |
| Shared modules lacked hooks the construction products needed | inspection gained `filterFn`, `build`, `statusesFor`, `setStatus`, detail `actions` and `detailFields`, `pinLabel`, and starts on the selected pin's level. pipeline's `onMove` may return `false` to finish the move in a dialog. map-ops gained `clock: false`. |
| Solstice: the sun share did not respond to massing; shadows stacked darker where they overlapped | The canal block sits on the south edge, so raising it shades the courtyard. Shadows are drawn in one group with group opacity. |
| Plumbline plan text failed contrast | Opacity removed, colours darkened. |
| Gablework used a gradient swatch (banned) | Dashed outline instead. |
| Roomscape: measuring points never snapped (the reducer started from the clicked value) | Fixed; the e2e measures a 6.00 m wall edge to edge. |
| Quadrant: comp and submarket names were upper-cased in table row headers | Row headers keep their case. |

## Independent review, round 1
A reviewer sub-agent that did not build the batch read every product's seed, store and views and the shared module changes. It ran lint, the registry check and all 63 browser tests, recomputed the registry samples and checked screenshots at 375. It reported 3 must-fix, 13 should-fix and 10 nits, each checked in the browser.

| # | Finding | Action |
|---|---|---|
| 1 | Trestle: approving a change event (owner change order or contingency draw) had no simulated label | Fixed. The change-events panel shows "Simulated — no real transaction" when a project manager has approvals pending. |
| 2 | Snaglist / inspection module: a keyboard user could only pin at the plan centre (the corridor), and focus fell to `<body>` after picking a pin | Fixed. New `places` hook: with the keyboard, the new-snag form asks for the flat and room. Focus returns to the picked pin or list row. The e2e pins Apt 2.05's bedroom from the keyboard. |
| 3 | Tenantry: a closed work order could be moved back out of Closed, keeping its cost and resolution | Fixed. Closed is terminal ("Log a new request if the problem comes back"); the e2e tries it and expects the refusal. |
| 4 | Trestle: the contingency could be overdrawn | Fixed. A draw above what is left is refused with a pointer to an owner change order. |
| 5 | Solstice: "Option C2" and "Option C-2" got the same id | Fixed. Ids are suffixed until unique; probe shows OPT-C2 and OPT-C2-2. |
| 6 | Snaglist: a pin outside the building line was counted in the report but listed nowhere | Fixed. New `placeError` hook refuses the spot; the e2e clicks outside and expects the refusal. |
| 7 | Quadrant: only one new comp set could ever be made; focus dropped after Remove | Fixed. Comp sets has a New set button (and an empty-state link); Remove focuses the next row. The e2e starts a second set and sees it become active. |
| 8 | Gablework: the flooring confirm said "tiling" | Fixed. The text names the category's phase. |
| 9 | Plumbline: a resolved delay could be moved back, showing a past recovery date | Fixed. Resolved is terminal. |
| 10 | Plumbline: seeded progress broke trade sequence (ceiling grid ahead of fire stopping) | Fixed. Each element is capped at its predecessor's progress; the hero's Level 5 figures are unchanged. |
| 11 | Roomscape: a point click wiped the typed measurement label; notes were saved as Hana Okafor while the shell showed Noor Al-Sayed | Fixed. The label survives redraws (checked in the e2e). The demo user is Hana Okafor, the listing agent. |
| 12 | Porchlight: removing a saved home silently withdrew its viewing request | Fixed. A confirm names the viewing when there is one (listing toggle and Saved homes). |
| 13 | Landing feature lists claimed photos, payments, drawing an area, sale comps, per-trade reports and facade daylight | Fixed in the registry: every feature line now describes what the demo does. |
| 14 | Trestle registry sample named another project and other RFIs | Fixed. The sample lists RFI-047 to RFI-050 of Harbourview Medical Offices. |
| 15 | Snaglist pins were about 7 px at 375 | Fixed. Inspection pins scale ×2 under 640 px. |
| 16 | Trestle: an RFI's schedule impact changed nothing | Fixed. Days behind = seeded slip + impacts answered in the demo; the e2e sees "5 days behind" after a 2-day answer. |
| Gate self-check | Solstice's analysis notes said "fast approximation" but not "simulated" (the registry lists it as a simulated AI feature) | Fixed. Both notes start "Simulated analysis:". |
| Nits fixed | Raw ISO dates in Porchlight; mangled non-ASCII demo emails; landing CTAs with a dangling "it"; "$0.0k drawn"; Trestle code 08 forecast below commitments; Roomscape tag removal without confirm; Gablework "CO-0100"; inspection detail showed "—" for 0 | Dates use the shared formatter. Emails are transliterated (hanne.sorensen, tomasz.wisniewski and seven others), and a new registry check rejects mangled ones. The CTA picks a tour step that stands alone. Zero reads "$0". Code 08 carries $28k risk. Removing a tag asks first. CO numbers are padded to three digits. Only empty values show "—". |
| Nits not changed | Gablework landing repeats two outcomes in "What changes"; Trestle budget table scrolls sideways at 375; Porchlight saved homes search by number only; Porchlight floor-plan sketch caps at six rooms; Roomscape keyboard measuring is width or height only; Quadrant chart axis text at 375 | Landing copy and chart scaling go to Final QA with the Batch 1 chart item. The rest are known limits of a sketch, noted here. |

Checks added because of these findings:
- **Lint:** product code may not use `data-view` (reserved for the shell).
- **Registry:** a demo email's local part must spell the person's name in ASCII.
- **E2e:**
  - Tenantry: moving a closed work order is refused.
  - Snaglist: a pin outside the building is refused, and a snag is pinned from the keyboard.
  - Quadrant: a second comp set can be started.
  - Trestle: days behind moves with the RFI's schedule impact.
  - Roomscape: the label survives a redraw.

## Open items
- Browser tests: under 6-shard load a login-style test occasionally times out (Rounds once, one unnamed test during review). Both passed on rerun. Watch in Final QA; raise the login wait if it recurs.
- Gablework landing repeats two hero outcomes; Quadrant and other small charts have tiny axis text at 375 (Final QA, with the Batch 1 chart item).
- Batch 2, Batch 1 and pilot open items still stand.
