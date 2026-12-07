# Batch 1 review: products 2–11

## What was built
| # | Product | Shell / composition | Views | Hero workflow |
|---|---|---|---|---|
| 2 | Ondra Visit | consumer-web / consumer-app | Book a visit, Waiting room, Consult, My visits | Book a visit for a sore throat, wait in the queue, join the consult and see the summary in My visits |
| 3 | Medrow | split-map / map-led | Find a doctor, Doctor profile, My bookings, Slot alerts | Filter for an in-network dermatologist, book a Thursday slot, see it in My bookings and gone from the doctor's calendar |
| 4 | Clarion Notes | workspace-tabs / product-shot | Encounters, Scribe, Review & sign, Insights | Generate a note from the transcript, accept the sections, sign it, see the encounter marked Signed |
| 5 | Sorrel | mobile-frame / story | Assess, Result, History, Profile | Assess a headache with fever, get a care level, see it saved in History |
| 6 | Rounds | topnav / editorial | Feed, Directory, Messages, Referral desk | Find a cardiologist, send a structured referral, see the conversation open in Messages |
| 7 | Corbel EHR | icon-rail / metrics-led | Day sheet, Chart, Billing, Intake, Practice | Add a missing billing code from the chart, sign it, see the claim move to Ready |
| 8 | Murmur | mobile-frame / consumer-app | Talk, Exercises, Journal, Saved | Talk through a worry, do the suggested breathing exercise, log mood, see it on the Journal chart |
| 9 | Stillroom | consumer-web / editorial | Today, Library, Courses, Player | Start day 3 of the Stress course, finish it in the player, see streak and progress update |
| 10 | Nightjar | mobile-frame / story | Tonight, Stories, Soundscapes, Check-ins | Mix rain and fire, set a 30-minute timer, log tonight's mood, see it on Check-ins |
| 11 | Alder Therapy | sidebar / split-hero | Matching, Therapists, Messages, Sessions | Answer the matching questions, choose a therapist, book a first session, see it under Sessions |

## Definition of Done
| Check | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|
| Hero workflow e2e (`demos/<slug>/e2e.spec.js`) | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Every view loads, one `<h1>`, axe clean | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| 375 px: no sideways scroll, no content past the view edge | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| No missing sprite icons | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Guided tour advances on real events | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Regulated actions show "Simulated — no real transaction" | pass | pass | pass | n/a | pass | pass | n/a | n/a | n/a | pass |
| Health chat / symptom / assistant views show the health note | pass | n/a | pass | pass | n/a | n/a | pass | n/a | n/a | pass |
| No reference names rendered, Arial only, no console errors | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Landing, login, preview screenshot, product docs | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |

## Commands and results
| Command | Result |
|---|---|
| `.venv/bin/python scripts/verify.py` | PASSED (CSS, portfolio, gallery, sitemap, lint, registry, pages, browser tests, previews, links) |
| `test_browser.py --only <13 complete products>` | 93/93, 0 console errors |
| `lint.py` | 344 HTML, 115 CSS, 149 JS, 0 errors |
| `check_registry.py` | 111 products, 13 complete, 0 errors (contrast and colour distance included) |
| `check_links.py` | 344 pages, 6379 links, 0 errors |

## Screenshots
| | |
|---|---|
| Ondra landing ![](batch-1/demos-ondra-visit-index-html-1440.webp) | Ondra Book ![](batch-1/demos-ondra-visit-app-html-book-1440.webp) |
| Medrow landing ![](batch-1/demos-medrow-index-html-1440.webp) | Medrow search ![](batch-1/demos-medrow-app-html-search-1440.webp) |
| Clarion landing ![](batch-1/demos-clarion-notes-index-html-1440.webp) | Clarion Scribe ![](batch-1/demos-clarion-notes-app-html-scribe-1440.webp) |
| Sorrel landing ![](batch-1/demos-sorrel-index-html-1440.webp) | Sorrel Assess ![](batch-1/demos-sorrel-app-html-assess-1440.webp) |
| Rounds landing ![](batch-1/demos-rounds-index-html-1440.webp) | Rounds Referral ![](batch-1/demos-rounds-app-html-referral-1440.webp) |
| Corbel landing ![](batch-1/demos-corbel-ehr-index-html-1440.webp) | Corbel Chart ![](batch-1/demos-corbel-ehr-app-html-chart-1440.webp) |
| Murmur landing ![](batch-1/demos-murmur-index-html-1440.webp) | Murmur Talk ![](batch-1/demos-murmur-app-html-chat-1440.webp) |
| Stillroom landing ![](batch-1/demos-stillroom-index-html-1440.webp) | Stillroom Today ![](batch-1/demos-stillroom-app-html-today-1440.webp) |
| Nightjar landing ![](batch-1/demos-nightjar-index-html-1440.webp) | Nightjar Soundscapes ![](batch-1/demos-nightjar-app-html-mixer-1440.webp) |
| Alder landing ![](batch-1/demos-alder-therapy-index-html-1440.webp) | Alder Matching ![](batch-1/demos-alder-therapy-app-html-match-sample-1-1440.webp) |
| Ondra Waiting 375 ![](batch-1/demos-ondra-visit-app-html-waiting-375.webp) | Medrow Bookings 375 ![](batch-1/demos-medrow-app-html-bookings-375.webp) |
| Clarion Insights 375 ![](batch-1/demos-clarion-notes-app-html-insights-375.webp) | Sorrel Result 375 ![](batch-1/demos-sorrel-app-html-result-375.webp) |
| Rounds Referral 375 ![](batch-1/demos-rounds-app-html-referral-375.webp) | Corbel Chart 375 ![](batch-1/demos-corbel-ehr-app-html-chart-375.webp) |
| Murmur Journal 375 ![](batch-1/demos-murmur-app-html-journal-375.webp) | Stillroom Player 375 ![](batch-1/demos-stillroom-app-html-player-course-stress-3-375.webp) |
| Nightjar Check-ins 375 ![](batch-1/demos-nightjar-app-html-checkins-375.webp) | Alder Matching 375 ![](batch-1/demos-alder-therapy-app-html-match-375.webp) |

## Independent review, round 1
A reviewer sub-agent that did not build the batch checked the ten products: screenshots at 375 and 1440, every view, the hero workflows, copy and the spec rules. It reported 14 findings.

| # | Finding | Action |
|---|---|---|
| 1 | Landing templates show shared artefacts: a stray "01" numeral in the story composition, the industry name as a nav link, an empty right half in the editorial hero | Fixed. The numeral is gone. The industry link moved to the footer ("More in …"). The editorial hero now sets the lead outcome large beside the promise. The story hero shows the real product screenshot, or the lead outcome for planned products, and its lede is the description, so it no longer repeats the problem section. |
| 2 | Palettes: healthcare is mostly teal/navy; Murmur and Alder are both green | Fixed. Medrow is now plum, Clarion ochre, Rounds graphite and Murmur indigo, each with new secondary and accent colours. `check_registry.py` re-checked contrast and colour distance. |
| 3 | Murmur missed crisis phrasings ("no point living", "end it all") | Fixed. The crisis rule is widened and runs first; the e2e sends several phrasings. |
| 4 | Sorrel triage ignored severity and profile risks; a non-blanching rash was not an emergency | Fixed. There are symptom-specific red flags (non-blanching rash, swelling, sudden or bleeding abdomen), severity 8 or more goes to "See a GP today", and age, pregnancy or conditions move the result one step sooner. The e2e covers rash → Emergency and stomach 9 → GP today. |
| 5 | Mobile-frame apps left most of the desktop canvas empty | Fixed. `bootApp` takes an `aside`: at 1100 px and wider, a live side panel shows each product's state (Murmur week and latest balanced thought, Nightjar tonight and last seven evenings, Sorrel care levels and last result). |
| 6 | Topnav / tab navs clipped at 375 | Fixed. These navs wrap under 767 px, and consumer-web hides nav icons there. A new test fails when content pokes past the view edge at 375. |
| 7 | Some regulated actions lacked the simulated label | Fixed (Medrow, Clarion, Ondra); catalogue and ledger wording standardised. |
| 8 | Clarion insights: two series on one axis, "lower is better" shown as bad | Fixed. The charts are split in two, KPIs take a `good` flag, and chart height is capped. |
| 9 | Medrow: focus lost after booking | Fixed. Focus moves to the booking confirmation. |
| 10 | Alder "next opening" was not the earliest | Fixed (sorted by day and hour). |
| 11 | Time-of-day copy wrong at some hours | Fixed. Murmur and Ondra copy no longer assumes the hour, and Nightjar's evening runs to 04:00. |
| 12 | Clinic bookings landed on weekends | Fixed. Added `workday()` / `clinicDay()` seed helpers and the scheduler's `weekdaysOnly`. |
| 13 | Demo banner was an unlabelled region | Fixed. The banner is a labelled `aside`; the brand rows are `header`. |
| 14 | Landing preview is a screenshot; Medrow copy overclaimed live availability | Copy fixed. The screenshot is the intended preview (DECISIONS 10). |

Checks added because of these findings:
- **Missing sprite icons:** every view is checked; the icon builder now also reads icon names held in data.
- **Content past the view edge at 375:** fails when content pokes past the view body edge.
- **E2e coverage:** crisis phrasings and triage edge cases.

## Independent review, round 2
The same reviewer re-checked the round-1 fixes: the landings, palettes, crisis handling, triage, 375 navs, desktop side panels and a reference-name sweep of all 13 complete products. Triage, navs and reference names passed with no remaining defects.

| # | Finding | Action |
|---|---|---|
| 1 | Story hero showed the same screenshot again under "Inside the product" | Fixed. Complete story landings drop the separate preview section. |
| 2 | Halden and Corbel were both mid blues on the same background | Fixed. Corbel is now crimson (`#8E2443`) with its own neutrals. |
| 3 | Murmur missed "I don’t want to live" (curly apostrophe), "I want to end it", "I dont want to be alive" and "what is the point of living" | Fixed. The crisis pattern accepts curly or missing apostrophes and these phrasings; all four are in the e2e. |
| 4 | Editorial hero figure repeated in "What changes" | Fixed. Editorial outcomes start from the second figure. |
| 5 | Rounds feed said "1 comments" | Fixed in the shared feed module. |
| 6 | Nightjar side panel showed bare dots for nights without a check-in | Fixed ("no check-in"). |
| 7 | Phone tab bar sits 60–80 px above the frame bottom on short views (Nightjar, Sorrel); hero phone screenshot is small; Rounds preview cuts the form mid-row; Stillroom hero figure wraps | **Open** (nits, Final QA). |

`verify.py` passed after round 2: 317/317 browser tests, 0 console errors.

## Open items
- Chart text scales with the SVG viewBox, so small charts at 375 have very small axis labels (Clarion Insights). Shared chart fix in Final QA.
- Nightjar's preview shows the mixer with every layer at 0. A preset in the preview would read better (low).
- Pilot open items still stand (see [pilot.md](pilot.md)).
