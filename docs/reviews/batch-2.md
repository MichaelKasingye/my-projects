# Batch 2 review: products 12–21

## What was built
| # | Product | Shell / composition | Views | Hero workflow |
|---|---|---|---|---|
| 12 | Parasol | consumer-web / consumer-app | Get a quote, My policy, Claim chat, Claims | Report a stolen bicycle in the claim chat, get an instant simulated decision, and see the claim and payout in Claims and My policy |
| 13 | Bulwark Core | workspace-tabs / enterprise | Accounts, Policy admin, Billing, Claims centre, Underwriting desk | Add a vehicle by endorsement, see the premium recalculate, and find the new installment in Billing and on the account |
| 14 | Ridgeway Agency | sidebar / metrics-led | Dashboard, Clients, Renewals, Commissions | Move a renewal from Quoting to Bound; the client's policy updates and expected commission appears in Commissions |
| 15 | Panelwise | topnav / product-shot | Claims queue, Assessment, Estimate, Performance | Run the assessment on claim MC-2087, switch the rear door to Replace, approve the estimate and see the claim move to Approved |
| 16 | Corvid Risk | console-dark / metrics-led | Alerts, Link graph, Cases, Impact | Open the shared-phone ring in the link graph, create a case from it, and see the alerts marked In case and the case in the pipeline |
| 17 | Furrow Ops | split-map / map-led | Field map, Machines, Operations log, Work plans | Send a spraying job for Long Acre to a sprayer; it appears on the map, in the machine list and in the Operations log when complete |
| 18 | Canopy Index | icon-rail / product-shot | Plot grid, Plot trend, Scouting, Forecast | Open a stressed plot, raise a scouting task, record the finding as aphids, and see the region forecast adjust |
| 19 | Mavuno Agent | mobile-frame / consumer-app | Today, Enrol farmer, Farmers, Repayments | Enrol a new farmer, choose the 1-acre maize package, and see the farmer in Farmers and the first instalment in Repayments |
| 20 | Mvua Cover | topnav / story | Areas, Rainfall index, Payouts, Enrolled farmers | Advance the season clock until Kitui East crosses the trigger, approve the payout run, and see farmers' payouts |
| 21 | Kilimo Line | mobile-frame / split-hero | Phone menu, Market prices, Loans, Advice | Dial the menu, apply for a fertiliser loan, and see the application in Loans and the confirmation text in Advice |

## Definition of Done
| Check | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|
| Hero workflow e2e (`demos/<slug>/e2e.spec.js`) | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Every view loads, one `<h1>`, axe clean at 1440 and 375 | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| 375 px: no sideways scroll, no content past the view edge | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| No missing sprite icons | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Guided tour advances on real events | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Regulated actions show "Simulated — no real transaction" | pass | pass | pass | pass | pass | n/a | n/a | pass | pass | pass |
| Scripted AI outputs labelled as simulated | pass | n/a | pass | pass | pass | pass | pass | pass | pass | n/a |
| No national ID, card or bank inputs | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| No reference names rendered, Arial only, no console errors | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |
| Landing, login, preview screenshot, product docs | pass | pass | pass | pass | pass | pass | pass | pass | pass | pass |

## Commands and results
| Command | Result |
|---|---|
| `.venv/bin/python scripts/verify.py` (before review) | PASSED (CSS, portfolio, gallery, sitemap, lint, registry, pages, browser tests, previews, links) |
| `test_browser.py --only <the ten Batch 2 products>` (after fixes) | 70/70, 0 console errors |
| `lint.py` | 344 HTML, 115 CSS, 225 JS, 0 errors (with the two new rules below) |
| `check_registry.py` | 111 products, 23 complete, 0 errors |
| `.venv/bin/python scripts/verify.py` (after fixes) | PASSED (see the gate commit) |

## Screenshots
| | |
|---|---|
| Parasol landing ![](batch-2/demos-parasol-index-html-1440.webp) | Parasol claim chat ![](batch-2/demos-parasol-app-html-claim-1440.webp) |
| Bulwark landing ![](batch-2/demos-bulwark-core-index-html-1440.webp) | Bulwark policy admin ![](batch-2/demos-bulwark-core-app-html-policy-1440.webp) |
| Ridgeway landing ![](batch-2/demos-ridgeway-agency-index-html-1440.webp) | Ridgeway renewals ![](batch-2/demos-ridgeway-agency-app-html-renewals-1440.webp) |
| Panelwise landing ![](batch-2/demos-panelwise-index-html-1440.webp) | Panelwise estimate ![](batch-2/demos-panelwise-app-html-estimate-mc-2096-1440.webp) |
| Corvid landing ![](batch-2/demos-corvid-risk-index-html-1440.webp) | Corvid link graph ![](batch-2/demos-corvid-risk-app-html-graph-ph1-1440.webp) |
| Furrow landing ![](batch-2/demos-furrow-ops-index-html-1440.webp) | Furrow field map ![](batch-2/demos-furrow-ops-app-html-map-1440.webp) |
| Canopy landing ![](batch-2/demos-canopy-index-index-html-1440.webp) | Canopy plot grid ![](batch-2/demos-canopy-index-app-html-plots-1440.webp) |
| Mavuno landing ![](batch-2/demos-mavuno-agent-index-html-1440.webp) | Mavuno today ![](batch-2/demos-mavuno-agent-app-html-today-1440.webp) |
| Mvua landing ![](batch-2/demos-mvua-cover-index-html-1440.webp) | Mvua areas ![](batch-2/demos-mvua-cover-app-html-areas-1440.webp) |
| Kilimo landing ![](batch-2/demos-kilimo-line-index-html-1440.webp) | Kilimo phone menu ![](batch-2/demos-kilimo-line-app-html-menu-1440.webp) |
| Parasol quote 375 ![](batch-2/demos-parasol-app-html-quote-375.webp) | Bulwark claims 375 ![](batch-2/demos-bulwark-core-app-html-claims-375.webp) |
| Ridgeway dashboard 375 ![](batch-2/demos-ridgeway-agency-app-html-dashboard-375.webp) | Panelwise estimate 375 ![](batch-2/demos-panelwise-app-html-estimate-mc-2096-375.webp) |
| Corvid graph 375 ![](batch-2/demos-corvid-risk-app-html-graph-rp1-375.webp) | Furrow plans 375 ![](batch-2/demos-furrow-ops-app-html-plans-sp-04-375.webp) |
| Canopy plots 375 ![](batch-2/demos-canopy-index-app-html-plots-375.webp) | Mavuno enrol 375 ![](batch-2/demos-mavuno-agent-app-html-enrol-visit-vs-1-375.webp) |
| Mvua areas 375 ![](batch-2/demos-mvua-cover-app-html-areas-375.webp) | Kilimo loans 375 ![](batch-2/demos-kilimo-line-app-html-loans-375.webp) |

## Found while building
| Finding | Action |
|---|---|
| Tables in card mode overflowed by a few pixels: the Tailwind `.table` utility (`display: table`) sits in a later layer than the card rule | Card tables are block-level at phone widths and always inside the phone frame; card tables drop the 70vh scroll cap (axe flagged an unfocusable scroll region); empty Actions cells are hidden and action buttons wrap. |
| The telemetry module could only show a live per-second series | Added a history mode (`history`, `tickMs: 0`, `above`, `onMount`) for series driven by demo state; Mvua's season clock uses it. |
| Canopy rail nav text failed contrast on the registry green | Primary darkened to `#456419`; registry check passes. |
| Corvid nav and avatar ink failed on the tint | `check_registry.py` now checks primaryInk and text against the tint (Corvid, Trestle and Edgewall inks nudged). |
| Records-workspace filters showed raw ids | Filters take `optionLabel`. |

## Independent review, round 1
A reviewer sub-agent that did not build the batch read every product's seed, store and views, ran lint, the registry check and all 70 browser tests, probed stores and looked at screenshots at 1440 and 375. It reported 4 must-fix, 14 should-fix and 10 nit findings.

| # | Finding | Action |
|---|---|---|
| 1 | Mavuno enrolment asked for a national ID number (content rules forbid it) | Fixed. Replaced with "I have seen the farmer's ID card" (required), with the hint not to write the number down. New lint rule fails any input labelled national ID, card, bank account, IBAN, routing or sort code. |
| 2 | Ridgeway: a Bound renewal could be moved out and back, re-binding the policy and booking commission twice | Fixed. Bound and Lost are terminal in the pipeline guard; the e2e tries to move a bound renewal and expects a refusal. |
| 3 | Bulwark: the Tanaka claim's loss date was before its policy started, so a second claim showed as uncovered | Fixed (loss day −8). The e2e checks the desk lists only the lapsed Okonkwo claim. |
| 4 | Ridgeway renewal binding had no simulated label | Fixed. The renewal detail shows the label above the quotes. |
| 5 | Corvid "Why it scored" reasons did not add up to the score | Fixed. A "Base score and smaller signals" line makes up the difference; the e2e sums the lines against the score. |
| 6 | Parasol bike claim capped before the deductible and counted the deductible against the limit | Fixed. Deductible first, then the limit left; only the payout is used. E2e expectations updated ($360 left). |
| 7 | Mvua showed acres per farmer but paid a flat sum; Makueni quietly triggered a 6% run | Fixed. The acres column is gone and the cover reads "per farmer". A 10% minimum payout (shown in the legend and on each farmer) means only Kitui East pays; the area is now Kibwezi West, a real constituency. The e2e checks it ends with No payout. |
| 8 | Furrow: a combine harvesting rape in spring beside barley drilling; a real trademark in a product name | Fixed. The second job is a fertiliser pass with a spreader tractor, Harvest is out of the spring operation list, and the herbicide is "Kestrel 40". |
| 9 | Kilimo carrier name echoed the reference product's parent; clock disagreed with the frame | Fixed ("Mtandao · 9:41"). |
| 10 | Kilimo texts assumed planting season in December | Fixed. The texts are harvest and storage advice that read right after harvest. |
| 11 | Corvid and Ridgeway landing figures contradicted the apps | Fixed. Figures match the apps ($1.7 M, 4 ring cases, 85% retention), and the note now reads "Illustrative figures for a fictional customer." |
| 12 | Landings lower-cased "SIU teams", "P&C carriers", "MGAs" | Fixed (`soft_lower` keeps acronyms). |
| 13 | Enterprise and product-shot heroes left the right half empty | Fixed. Complete enterprise heroes show the product screenshot beside the promise (no separate preview section). Product-shot heroes list the demo steps beside the promise, above the screenshot. |
| 14 | Corvid graph labels unreadable at 375 | Fixed. Labels hide under 640 px; the side list names every node. |
| 15 | Ridgeway: an expired, lost policy still read Active | Fixed (Lapsed). |
| 16 | Panelwise: MC-2080 over the total-loss line while in Inspection; hero cycle time counted from the report; UK car terms with dollars | Fixed. The vehicle value is $7,400 (56%). Cycle time runs from the assessment plus a 4-minute upload. The copy is US English throughout (hood, trunk lid, fender, parking lot, truck). |
| 17 | ARIA radio and tab roles without their keyboard patterns; the Canopy grid label was ignored; the Bulwark focus target was not focusable | Fixed. Panelwise Repair/Replace and the Canopy regions are `aria-pressed` buttons, and the Canopy grid is `role="group"`. Bulwark already set `tabindex="-1"` before focusing (confirmed). New lint rules: `role="radio"` needs `radioKeys`, and `role="tab"` needs `aria-controls`. |
| 18 | Corvid: duplicate "Claim" header, lower-case stage labels, closed alert in the queue chart | Fixed. |
| Nits | Bulwark "premium is paid" wording and $1,415 instalment; Kilimo keypad labels; UTC date bounds; stale screenshot; Canopy smallholder yields | Fixed. The wording is now "had not lapsed" and the instalment is $1,375 (= $5,500 ÷ 4). The keys are labelled "Star" and "Hash". A new `isoDay()` gives local dates for date inputs. Screenshots are regenerated. Maize is 2.8 t/ha and soy 1.6. |
| Nits not changed | en-GB dates for US accounts; Canopy names; empty canvas on Furrow Work plans and Corvid Impact; Ridgeway sim label spacing | Day-month-year ("7 Dec 2026") is the portfolio-wide format: unambiguous in every locale (DECISIONS 31). Canopy serves a multinational agribusiness, so its mixed team names stay. Canvas and spacing go to Final QA. |

Checks added because of these findings:
- **Lint, sensitive inputs:** any input labelled national ID, card number, bank account, IBAN, routing number or sort code fails.
- **Lint, ARIA widget roles:** `role="radio"` without `radioKeys`, or `role="tab"` without `aria-controls`, fails.
- **E2e:**
  - Ridgeway: re-binding is refused.
  - Bulwark: only the intended claim is uncovered.
  - Corvid: the score breakdown sums to the score.
  - Mvua: Kibwezi West ends with no payout.
  - Mavuno: the ID-seen check is required.

## Open items
- Furrow Work plans and Corvid Impact leave empty canvas at 1440 (Final QA, layout).
- Batch 1 and pilot open items still stand.
