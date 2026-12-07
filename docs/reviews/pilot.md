# Pilot review: Halden Care (1), Perigee (70), Velvet Chair (83)

## What was built
| Product | Shell / composition | Views (custom in bold) | Hero workflow |
|---|---|---|---|
| Halden Care | sidebar / split-hero | **Overview**, Results, **Medications**, Messages, Appointments | Open a high HbA1c, request a statin refill, see it on Overview and in Messages, book a follow-up |
| Perigee | console-dark / editorial | Ground tracks, **Passes**, **Sky view**, Schedule, Satellites | Select AURORA-2, find its next pass, view the sky track, schedule it; overlapping passes on one antenna are refused |
| Velvet Chair | consumer-web / consumer-app | Discover, **Book**, Salon calendar, **Checkout**, My appointments | Book a balayage with Noor at 14:00; the salon calendar shows it and refuses an overlapping booking; it appears in My appointments; pay for today's visit |

Also added in this stage:
- **`dev/modules.html`** (DECISIONS 20).
- **Core helpers:** `core/notices.js` (health note, simulated label) and `core/radios.js` (arrow-key radio groups).
- **Tests:** a 375 px no-sideways-scroll test for every view (DECISIONS 18), and a runtime one-`<h1>` assertion (DECISIONS 17).

## Commands and results
| Command | Result |
|---|---|
| `.venv/bin/python scripts/verify.py` | PASSED |
| `test_browser.py --shards 6` | 277/277, 0 console errors (includes Batch 1 products completed so far) |
| `lint.py`, `check_registry.py`, `check_pages.py`, `check_links.py` | 0 errors |

## Independent review
A separate reviewer sub-agent, which did not build the pilot, reviewed the three products against 6.5, the Definition of Done and 18.2. It used screenshots, an axe crawl of every view, a click scan of every visible button, and font, reference-text and overflow checks at 375, 768 and 1440.

**What passed:**
- No console errors.
- Arial only.
- No reference names rendered.
- No dead buttons.
- No page overflow.
- Each hero workflow changes data that shows up in other views.

**Its verdict:** the custom views are domain-specific, but the landings, login pages and shared module views read as one template. It reported 22 findings.

### Findings and what was done
| # | Finding | Action |
|---|---|---|
| 1 | Landings are one template | Changed: sections now differ per composition. Features are a numbered list (editorial), prose (story), a spec table (metrics-led), an icon column (map-led), ruled columns (product-shot) or tinted tiles (consumer-app). Product-shot steps run horizontally. Only four compositions keep the colour band; the closing call to action names the product's own task. The consumer-app hero is centred over a tinted stage; enterprise has a dark nav. **Still open**: every landing comes from the same section vocabulary (see below). |
| 2 | Fake browser-window preview, contradicting the app | Fixed: complete products show a real screenshot of their signature view (`preview.view`, else the first custom view). Planned products show a plain miniature without window chrome. Perigee and Velvet samples now match the seed. |
| 3 | Shared scheduler/records look identical | Partly fixed: other people's bookings render grey and cannot be opened (`canOpen`, `eventTone`); booked times have no hidden booking button. Per-product scheduler variants are **open**. |
| 4 | axe not clean; gate tested only the first view | Fixed. The gate now runs axe on login and every view, and fails on `heading-order`. Root causes: the `html` helper dropped `false` in `aria-checked="${false}"`, so booleans in attribute values are now written out (unit test added); the calendar used grid roles without rows; module item headings skipped a level; running-text links were not underlined. All pass. |
| 5 | Sky-view axis showed MM:SS | Fixed (HH:MM). |
| 6 | Perigee landing: empty hero, crushed closing, 3+1 grid, count as outcome | Fixed the closing layout, the grid (editorial numbered list) and the outcome (now antenna conflicts, 0 vs 3 per month). The empty hero half is the editorial composition's intent; the real screenshot appears under "Inside the product". |
| 7 | Perigee map labels collide, crude coastline | **Open** (Final QA). |
| 8 | Perigee Schedule empty; 60 of 122 passes shown silently | Fixed: four passes seeded on the second antenna; the list says "showing the next 60". |
| 9 | Velvet checkout allowed paying before the visit | Fixed: only today's and earlier unpaid visits are offered; the spec asserts tomorrow's balayage is not offered. |
| 10 | Personas did not gate staff tools | Fixed. **Velvet:** clients see a read-only calendar with other names hidden. **Halden:** patients book only their GP or nurse, 30 minutes only, and cannot change thread status (`statusReadOnly`). |
| 11 | Halden calendar copy and hidden buttons | Fixed (grey blocks, accurate hint and description, no buttons on taken slots). |
| 12 | Radio groups lacked arrow keys | Fixed with `core/radios.js`; the Velvet spec checks ArrowRight. |
| 13 | Eyebrow showed internal taxonomy | Fixed (industry only; the enterprise fact row shows the tour length instead). |
| 14 | Login pages identical; "Signed in as" before signing in | Wording fixed ("You will enter as …"). Per-product login styling is **open**. |
| 15 | Halden message times at night | **Open** (low). |
| 16 | Velvet booking IDs went backwards | Fixed (`__seq` seeded). |
| 17 | Shared name pool across products | **Open** (low); new products avoid reusing pilot names. |
| 18 | Halden filter tab clipping, dialog label collision | **Open** (low). |
| 19 | 375 px: tall Perigee cards, Velvet nav, tour panel | Fixed the Velvet nav (wraps to its own row) and the tour panel (starts collapsed under 768 px). Perigee cards are **open**. |
| 20 | Thin feature copy | Fixed for Perigee and Velvet. |
| 21 | Velvet tiles look like placeholders | Changed to a cropped shopfront-style wordmark per salon, alternating top and bottom. |
| 22 | Gallery descriptions lowercase | Fixed. |

## Foundation changes logged
DECISIONS 17–20, plus:
- **Shells:** every shell's grid columns are `minmax(0, 1fr)`; a header with a long nav overflowed the page.
- **Scheduler:** gained `canOpen` and `eventTone`.
- **Inbox:** gained `statusReadOnly`.
- **Landing scaffold:** uses real screenshots and composition-specific sections.
- **Verify:** generates previews before the link check.

## Still open, carried to Final QA
- Landing structure is still one section vocabulary in eight arrangements. A hand-authored landing per product is out of reach for 111 products in this run. The mitigation is real screenshots, per-composition section forms and per-product copy.
- Perigee map labels and coastline; Perigee pass cards at 375 px.
- Per-product scheduler and records-workspace styling; per-product login styling.
- Findings 15, 17 and 18.

## Screenshots
| | |
|---|---|
| Halden landing ![](pilot/demos-halden-care-index-html-1440.webp) | Velvet landing ![](pilot/demos-velvet-chair-index-html-1440.webp) |
| Perigee landing ![](pilot/demos-perigee-index-html-1440.webp) | Enterprise nav (Bulwark Core) ![](pilot/demos-bulwark-core-index-html-1440.webp) |
| Velvet Book ![](pilot/demos-velvet-chair-app-html-book-1440.webp) | Velvet Discover ![](pilot/demos-velvet-chair-app-html-discover-1440.webp) |
| Perigee Sky ![](pilot/demos-perigee-app-html-sky-1440.webp) | Perigee Schedule ![](pilot/demos-perigee-app-html-schedule-1440.webp) |
| Velvet Book 375 ![](pilot/demos-velvet-chair-app-html-book-375.webp) | Velvet Checkout 375 ![](pilot/demos-velvet-chair-app-html-checkout-375.webp) |
