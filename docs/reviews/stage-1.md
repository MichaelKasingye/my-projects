# Stage 1 review: Foundation

## What was built
- **Registry**: 111 products and 26 industries (23 live, 3 planned) in `data/`, typedefs in `data/types.js`, brand sheet `docs/PRODUCTS.md`, 111 spec cards in `docs/products/`.
- **Tooling (Python, no npm)**: `get_tailwind.py` (Tailwind v4.3.5 standalone), `get_vendor.py` (axe-core 4.10.3), `build_icons.py`, `build_css.py`, `serve.py`, `scaffold.py`, `build_portfolio.py`, `product_docs.py`, `sitemap.py`, `lint.py`, `check_registry.py`, `check_pages.py`, `check_links.py`, `test_browser.py`, `previews.py`, `screens.py`, `build.py`, `verify.py`.
- **Design system**: token CSS (`src/styles/`), 7 type styles, 8 shells, 8 landing compositions, product components.
- **JS core**: utils (escaping `html` template), store, router, registry, seed, toast, modal/drawer, tabs, dropdown, form validation, charts, search, demo auth, tour, interest form + validation, app runtime.
- **Modules v1**: records-workspace, scheduler, pipeline, map-ops, telemetry, orbit-view, assistant, catalogue, feed, inbox, ledger, inspection, analytics, builder.
- **Portfolio**: `index.html` (nav, hero with search and typographic index of all 111, stats, 26-industry explorer, selected works, complete index with full directory, four CTAs, footer), `prototypes.html`, `industries.html` (+ `?i=`), `interest.html`, about, contact, privacy, terms, 404, sitemap (145 URLs), robots.
- **Products**: all 111 folders with landing (composition per registry), login and the "Prototype in build" app state.
- **Tests**: `tests/runner.html` + `runner.js` + `helpers.js`; unit (12), portfolio (15), per-product landing (111) and axe (111 landings at 375 and 1440, plus portfolio pages).

## Commands and results
| Command | Result |
|---|---|
| `python3 scripts/verify.py` (with `.venv` Python for Playwright) | PASSED |
| `lint.py` | 0 errors: 342 HTML, 115 CSS, 47 JS files |
| `check_registry.py` | 0 errors |
| `check_pages.py` | 0 errors |
| `test_browser.py --shards 6` | 250/250, 0 console errors, 45 s |
| `check_links.py` | 0 broken of 5,956 links and imports |

## Screenshots
| | |
|---|---|
| Homepage 1440 (full) ![](stage-1/index-html-1440-full.webp) | Homepage 375 ![](stage-1/index-html-375.webp) |
| Directory 1440 ![](stage-1/prototypes-html-1440.webp) | Directory 375 ![](stage-1/prototypes-html-375.webp) |
| Industry view ![](stage-1/industries-html-i-space-technology-1440.webp) | Interest ![](stage-1/interest-html-1440.webp) |
| Halden Care (healthcare, split-hero) 1440 ![](stage-1/demos-halden-care-1440.webp) | 375 ![](stage-1/demos-halden-care-375.webp) |
| Perigee (space, editorial, dark) 1440 ![](stage-1/demos-perigee-1440.webp) | 375 ![](stage-1/demos-perigee-375.webp) |
| Velvet Chair (beauty, consumer-app) 1440 ![](stage-1/demos-velvet-chair-1440.webp) | 375 ![](stage-1/demos-velvet-chair-375.webp) |

The module gallery (`dev/modules.html`) moves to the Pilot (DECISIONS #14).

## Self-review findings and fixes
| Finding | Fix | Check added |
|---|---|---|
| Industry tiles broke: icon wrapper was a grid child. | Wrapper spans the rows. | Screenshot review. |
| Nav "Explore Products" text inherited link colour (low contrast). | Link colour rule excludes `.btn`. | axe at 375/1440. |
| "In build" badge text 4.3:1. | Primary brown text. | axe colour-contrast. |
| Card miniature on primary panels had dark text. | `--m-on` from `theme.onPrimary`. | axe. |
| Mobile directory: 23 checkboxes before any result. | Filters fold under "Filters and sort" below 1024 px. | Screenshot review. |
| Story-composition landing pages had no Features section (8 products); product 35 had no custom view. | Registry fixed, pages regenerated. | `check_registry.py` requires the sections; `check_pages.py` requires `#features`. |
| Seed rows contained capitalised reference words ("Calm", "Toast"). | Renamed rows. | Reference-leak scan over served files and registry. |
| Metrics-led hero lacked `#outcomes`; in-build "Read the problem" link was `#problem` on login/app pages. | Anchor added; link is `./#problem`. | `check_pages.py`, `check_links.py` (fragment targets). |
| `??` mixed with `||` without parentheses: a syntax error that stopped every page using charts. | Parenthesised. | `test_browser.py` parses every JS file in a module worker; runner reports load failures. |
| Check glyph in the tour was in a dingbat range. | Lucide `check` icon. | Lint emoji scan covers dingbats. |
| Interest review text "Nothing has been sent yet" tripped the no-fake-success check. | "Nothing leaves this page until you do." | Portfolio test scans for sent/received wording. |

Review against 6.5: no gradients, glass, glows or blobs; Arial only (lint + computed-font test); hairline borders; no pill badges or stock hero; no emoji; no testimonials or logos; outcome figures labelled illustrative.

## Adjustments to the batch plan
None. Pilot next: Halden Care (1), Perigee (70), Velvet Chair (83).
