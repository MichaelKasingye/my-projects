# MASTER PROMPT — Multi-Industry Product Prototype Showcase (111 products, 26 industries)
### Stack: HTML · Tailwind CSS · vanilla JavaScript (static site, no framework, no npm, no Node.js build)

> **Hard stack rule (read first, applies to every section):** the website is plain hand-written **HTML, CSS (Tailwind) and vanilla JavaScript**, nothing else. **No npm, no `package.json`, no `node_modules`, no Node.js build step, no bundler, and no framework of any kind** (no Next.js, React, Vue, Svelte, Astro, Alpine, jQuery). Tailwind is compiled with the **Tailwind standalone CLI**, a single executable that needs no Node or npm. Helper scripts for checks and builds are written in **Python 3** (standard library first). If any later sentence seems to conflict with this rule, this rule wins.
>
> **Hard hosting rule:** these are **clickable demo prototypes** for showing to clients, not real software. The finished site is **100% static files** (HTML, CSS, JS, JSON, SVG, images) uploaded to any static host. **No backend, no API, no database, no server code, no Docker, no serverless functions, no third-party form services.** All demo data is fictional and lives in the browser (`sessionStorage`). Visitors express interest through a prefilled email or WhatsApp message (section 11).

> **How to use this file**
> 1. Create an empty repo and save this file as `docs/MASTER_PROMPT.md` (or `CLAUDE.md`) so the agent can re-read it in every session.
> 2. Paste everything below the line into the coding agent as the first message.
> 3. The agent runs **autonomously** through every stage: Foundation → Pilot → Batches 1–11 → Final QA → Static hosting prep. It reviews its own work after each stage and does not wait for you.
> 4. It stops only once, at the end, with a final report for your review. If a session ends early, use the **Resume** prompt in `FOLLOW_UP_PROMPTS.md`.

---

## 0. ROLE AND OPERATING RULES

Act as a senior product team: product designer, UI/UX designer and front-end engineer with deep craft in hand-written HTML, CSS and JavaScript. You **build working, clickable front-end prototypes** that clients can try in a browser. Do not just describe them, and do not stop at static screenshots: every prototype must respond to clicks, with fictional data, entirely in the browser.

Operating rules for the whole engagement:

1. **Work autonomously, in stages, to the end.** Run every stage and batch in section 18 in order without asking for review, approval or confirmation. Self-review each stage at its gate (section 18.2), fix what you find, then continue to the next stage immediately. The human reviews everything once, after the final report. Do not stop to ask questions: decide, log it in DECISIONS.md, and continue.
2. **Verify before you claim.** Nothing is "done" until the CSS build, lint, registry/page checks and browser tests pass (`python3 scripts/verify.py`, section 13). Every report states which commands ran and their results.
3. **Keep a progress registry.** `docs/PROGRESS.md` holds one row per product with its status on every Definition-of-Done check (section 15). Update it at the end of every session.
4. **Record decisions.** When the spec is ambiguous, choose the most reasonable option, log it in `docs/DECISIONS.md` (decision, reason, alternatives) and continue.
5. **No dead UI.** Every visible button, link, tab and menu item does something real or is not rendered. No `href="#"`, no empty click handlers, no "coming soon" buttons inside product apps.
6. **Prefer small, reviewable commits** grouped by stage/batch, with clear messages.

---

## 1. WHAT WE ARE BUILDING

A static website with two layers, built with **HTML, Tailwind CSS and plain JavaScript**:

- **A. The main portfolio site** — the root `index.html` (at the top of the site, next to the `demos/` folder) that links to every one of the 111 prototype folders. An editorial, beige-and-coffee-brown **portfolio / exhibition catalogue** where visitors browse, search, filter and open all 111 prototypes and express interest.
- **B. 111 independent product prototypes** — each in **its own folder inside `demos/`, opening at that folder's `index.html`** (`demos/<slug>/index.html`), with its own HTML files: its own name, brand, palette, landing page, demo login and a genuinely interactive application that demonstrates the product's core value.

There are **111 products**. They are built in a pilot plus **11 batches** (section 17). The batches are only the build order, not the number of products.

Design direction: a premium curated portfolio combined with software that feels designed for real customers. It must look **hand-crafted by a highly skilled human UI/UX designer and front-end engineer**, not AI-generated or templated (section 6.5).

### 1.1 Scope: showcase prototypes, not production products
These are **showcase prototypes**. We are not building real, production-ready products.

- **In scope:** branding, landing page, demo access, and a front-end application that runs on local fictional data and convincingly demonstrates how the product solves its problem.
- **Out of scope:** real backends per product, real user accounts, real integrations, real payments or transactions, admin consoles, and production-grade business logic. There is **no server code at all** in the repo: no API, no database, no Docker.
- **Depth over breadth:** build the few views that tell the product's story well rather than many shallow screens. A good prototype makes a visitor say "I understand what this solves and how", within two minutes.

### 1.2 Every prototype must show the problem it solves
Each product is defined around a **problem → solution → proof** story:

- **Problem:** who has the problem and what it costs them (time, money, risk, missed opportunities), in one or two plain sentences.
- **Solution:** how the product solves it, in one sentence.
- **Proof in the demo:** a hero workflow in which the visitor *experiences* the solution with realistic fictional data. Examples: a fraud alert is flagged and resolved; a delayed shipment is rerouted and the ETA updates; a double-booked appointment is prevented; a defect is logged on a plan and assigned.
- **Before/after signal:** at least one visible outcome that shows the value (e.g. "Claim triaged in 2 minutes vs 3 days", "4 conflicts avoided this week", "Fuel saved: 6.2%"). Label these figures as illustrative demo figures.

This story appears on the landing page ("The problem" section) and inside the app (a guided demo tour, section 7).

---

## 2. THREE NON-NEGOTIABLE ENGINEERING DECISIONS

### 2.1 One product registry — single source of truth
All 26 industries and all 111 products are defined once in `data/products.json` and `data/industries.json` (plain JSON, so both the browser and the Python check scripts can read them without any tooling). The browser loads them through one small module, `assets/js/core/registry.js` (`fetch` + cache). The portfolio homepage, directory, search index, filters, industry pages, statistics, sitemap, previews and tests **all read from it**. No second list of products may exist anywhere. Because each product's landing page is hand-written HTML (for SEO and craft), a validation script checks that each product's HTML `<title>`, meta description, `<h1>` brand name and links match the registry, so they can never drift apart.

### 2.2 Shared foundations, distinct products
Products share **infrastructure** (shared JS modules, UI primitives, the Tailwind token system) but never share **identity or composition**. A medical-records platform must not look like a telemedicine booking app; a satellite-tracking console must not look like a salon calendar. Distinctiveness comes from: colour palette, brand mark, shell layout, landing composition, information architecture, density, how Arial is used (type scale, weights, letter-spacing, casing), and at least one product-specific view per product. Distinctiveness rules are enforced by automated checks (section 5.4).

### 2.3 Prototypes are interactive, not screenshots
A visitor must be able to: open a product → enter the demo → navigate several real views → search/filter records → open a record's detail → **create or change something** (a booking, claim, shipment, ticket, entry) and see the change reflected across views → reset the demo. Each product's **hero workflow** is covered by an end-to-end test. A screenshot of a dashboard is not a prototype.

---

## 3. TECHNOLOGY STACK

- **HTML5** — semantic, hand-written, one set of HTML files per product.
- **Tailwind CSS v4**, compiled with the **Tailwind standalone CLI** (the single self-contained executable published on Tailwind's GitHub releases; it needs **no Node.js and no npm**). Pin the version, download it once into `tools/` (git-ignored) via `scripts/get_tailwind.py`, which picks the right binary for Linux/macOS/Windows. The **compiled, minified CSS is committed** in `assets/css/`, so the site runs on any web server with zero tooling. **Do not use the Tailwind CDN / Play script** in any page. Custom design tokens via `@theme`; the default Tailwind colour palette is **disabled** (`--color-*: initial;`) so only our own tokens exist (section 6.1).
- **Vanilla JavaScript** — browser-native ES modules (`<script type="module">`), written by hand, no transpiling. No React, Vue, Svelte, Alpine, jQuery, Next.js or any UI framework. No bundler, no npm packages, no TypeScript compiler. Use JSDoc comments to document types; they are documentation only.
- **No UI kits or component libraries** (no Flowbite, DaisyUI, Preline, Tailwind UI copies, shadcn ports). Every component is written by hand.
- **Third-party JS is avoided.** Charts are hand-written SVG (`assets/js/core/chart.js`: line, bar, area-free sparkline, gauge). Search is a hand-written index (`assets/js/core/search.js`: tokenising, prefix and simple fuzzy matching, field weights). The only allowed vendored file is **axe-core** (`axe.min.js`) for accessibility tests, downloaded as a single file into `tests/vendor/` by `scripts/get_vendor.py` (pinned version, checksum recorded) and never loaded by site pages. Icons are a local SVG sprite drawn or copied as plain SVG files (**Lucide** or **Bootstrap Icons**, licence file kept; pick one per product, consistent within it).
- **Font: Arial only, everywhere** (portfolio and all 111 products). System fonts only; no web fonts (section 6.3).
- **No gradients, glassmorphism, glows, decorative blobs, or animated backgrounds.**
- **Dev tooling — no npm, no Node.js:**
  - Tailwind standalone CLI (above).
  - **Python 3.10+** scripts in `scripts/` for everything else: local server, CSS build/watch, lint, registry and page checks, link check, sitemap, build to `dist/`, verify. Standard library only, except the browser tests and previews below.
  - **Browser tests:** a hand-written vanilla-JS test runner page, `tests/runner.html` (section 13), that runs in any browser. For headless runs and screenshots, use **Playwright for Python** (`pip install playwright`, then `python3 -m playwright install chromium`), declared in `requirements-dev.txt`. pip is allowed for this dev tool only; nothing installed by pip is ever served to the browser.
  - Formatting: `.editorconfig` plus the conventions in `docs/ARCHITECTURE.md` (2-space indent, single quotes in JS, semicolons, max line length 110). `scripts/lint.py` enforces what it can.
- **Hosting:** plain static files served by any web server (nginx, Apache, any static host). **Not Vercel-specific, no serverless functions.** The pages use ES modules and `fetch` the JSON registry, so they are served over HTTP (locally via `python3 scripts/serve.py`), not opened with `file://`.

---

## 4. REPOSITORY ARCHITECTURE

```
index.html                    # MAIN PORTFOLIO: connects all 111 prototypes (beige & coffee brown)
prototypes.html               # full directory: search, filters, sort, pagination
industries.html               # all 26 industries; ?i=<slug> shows one industry
interest.html                 # interest form; ?product=<slug>&type=<type>
about.html  contact.html  privacy.html  terms.html  404.html
sitemap.xml  robots.txt       # generated from the registry

demos/                       # ALL 111 PROTOTYPES, one folder each, every folder opens at its index.html
demos/<slug>/                 # ONE FOLDER PER PRODUCT, its own HTML files (e.g. demos/kestrel-health/)
  index.html                  # ENTRY POINT + landing page (hand-written, product-specific composition)
  login.html                  # branded demo login / one-click demo
  app.html                    # the interactive application (hash-routed views: app.html#/claims)
  theme.css                   # this product's tokens + product-specific styles (source, compiled)
  app.js                      # entry: view routing, wiring
  seed.js                     # deterministic fictional demo data
  store.js                    # demo state + actions
  views/*.js                  # product views, incl. its custom view(s)
  e2e.spec.js                 # hero-workflow test (vanilla JS, run by tests/runner.html)

data/
  industries.json             # 26 industries
  products.json               # 111 products (metadata registry)
  interest-rules.json         # interest-form field rules (required fields, lengths, types, countries)
  types.js                    # JSDoc typedefs (documentation only)

assets/
  css/                        # COMPILED output only (site.css etc.), committed, never hand-edited
  js/core/                    # registry, router, store, demo-auth, modal, drawer, dropdown, tabs, toast,
                              # data-table, form-validation, tour, interest-form, theme, chart, search, utils
  js/modules/                 # reusable app modules (section 7)
  js/portfolio/               # homepage, directory, filters, industry pages
  icons/                      # SVG sprites
  img/product-previews/       # generated screenshots (WebP)

src/styles/
  tailwind.css                # @import "tailwindcss"; @theme tokens; @layer components
  portfolio.css               # portfolio-specific components
  product-base.css            # token-driven product components (buttons, tables, nav, forms)

scripts/ serve.py  get_tailwind.py  get_vendor.py  build_css.py  lint.py  check_registry.py
         check_pages.py  check_links.py  test_browser.py  previews.py  sitemap.py  build.py  verify.py
tools/   tailwindcss (standalone binary, git-ignored)
tests/   runner.html  runner.js  helpers.js  portfolio.spec.js  vendor/axe.min.js
requirements-dev.txt          # playwright (Python) — dev only
docs/    MASTER_PROMPT.md  PROGRESS.md  DECISIONS.md  PRODUCTS.md  ARCHITECTURE.md  products/<slug>.md
```

There is **no `package.json`, no `node_modules/`, no lockfile, no `server/` folder, no Dockerfile and no `.php`/`.sql` file** anywhere in the repo. `scripts/lint.py` fails if one appears.

Rules:
- **Folder rule:** the repo root holds the main `index.html`, which links to all 111 prototypes. Every prototype is a folder directly inside `demos/` (111 folders, no nesting by industry), and every folder has its own `index.html` as its entry point, so each prototype opens at `/demos/<slug>/` with no file name in the URL. All links to a prototype use that folder URL (`/demos/<slug>/`), never `/demos/<slug>/index.html`. `check_registry.py` fails unless `demos/` contains exactly 111 folders, each matching a registry slug and each containing `index.html`.
- Each product's code lives only under `demos/<slug>/`. A product page loads only the shared core/modules it uses plus its own files, never another product's code.
- Shared code is imported by relative ES-module paths; no globals except a single namespaced config if needed.
- The platform's nav and footer are duplicated as static HTML in the handful of portfolio pages (for SEO and no-JS reading); `check_pages.py` checks they are identical across those pages.

---

## 5. PRODUCT REGISTRY

### 5.1 Shape (documented as JSDoc typedefs in `data/types.js`; the data itself lives in `data/products.json`, and `scripts/check_registry.py` enforces this shape)

```js
/**
 * @typedef {'ai-first'|'ai-enhanced'|'traditional'} AIClassification
 * @typedef {'planned'|'in-progress'|'complete'} BuildStatus
 * @typedef {'sidebar'|'topnav'|'icon-rail'|'split-map'|'console-dark'|'mobile-frame'|'workspace-tabs'|'consumer-web'} ShellLayout
 * @typedef {'editorial'|'split-hero'|'product-shot'|'metrics-led'|'map-led'|'story'|'enterprise'|'consumer-app'} LandingComposition
 *
 * @typedef {Object} ProductTheme
 * @property {string} primary @property {string} secondary @property {string} [accent]
 * @property {string} background @property {string} surface @property {string} border
 * @property {string} text @property {string} mutedText
 * @property {'light'|'dark'} mode
 * @property {'standard'|'compact'|'display-heavy'|'uppercase-labels'|'tabular-data'} typeStyle  // how Arial is used; the font never changes
 * @property {'none'|'sm'|'md'} radius
 * @property {'compact'|'comfortable'} density
 *
 * @typedef {Object} Product
 * @property {number} id                 // 1–111, matches section 16
 * @property {string} slug               // folder name under /demos (lowercase, hyphenated, URL-safe)
 * @property {string} name               // original brand name
 * @property {string} tagline
 * @property {{problem:string, solution:string, outcomes:{label:string,value:string}[]}} story
 * @property {{step:string, viewKey:string}[]} demoTour   // 3–6 "Try this" steps
 * @property {string} industry           // industry slug
 * @property {string} description        // ≤160 chars: cards, meta description
 * @property {string} longDescription
 * @property {string[]} keywords
 * @property {AIClassification} aiClassification
 * @property {string[]} aiFeatures
 * @property {string} reference          // INTERNAL ONLY — never rendered, never in HTML/meta/alt
 * @property {ProductTheme} theme
 * @property {{kind:'wordmark'|'monogram'|'symbol+wordmark', text:string, symbol?:string}} brandMark
 * @property {{image?:string, alt:string}} preview
 * @property {boolean} featured
 * @property {{title:string, description:string, icon:string}[]} features
 * @property {string[]} benefits
 * @property {string[]} targetCustomers
 * @property {{composition:LandingComposition, sections:string[]}} landing
 * @property {{shell:ShellLayout, views:{key:string,label:string,icon:string,module:string,description:string}[], heroWorkflow:string, personas?:string[]}} app
 * @property {{mode:'one-click'|'login', demoUser:{name:string,email:string,role:string}}} demo
 * @property {BuildStatus} buildStatus
 */
```

Industries: `{ slug, name, description, icon, accent, status: 'live' | 'planned' }`.

### 5.2 Registry rules
- `scripts/check_registry.py` (Python standard library only) validates every record against the shape in 5.1. Runs in `python3 scripts/verify.py` and fails on invalid data.
- Exactly 111 products and 26 industries. Unique `id`, `slug`, `name`. Every slug has a matching `demos/<slug>/` folder with `index.html`, `login.html`, `app.html`.
- Demo emails use `example.com`-style reserved domains only.

### 5.3 The 26 industries
`healthcare`, `mental-health-wellness`, `insurance`, `agriculture`, `construction`, `real-estate`, `retail-ecommerce`, `restaurants-food`, `logistics-supply-chain`, `transportation-mobility`, `automotive`, `oil-gas`, `mining`, `space-technology`, `aviation`, `maritime`, `beauty-personal-care`, `fitness-sports`, `hr-recruitment`, `government`, `cybersecurity`, `telecommunications`, `nonprofits`, `home-services`, `veterinary`, `environmental-technology`.

**Spec gap — resolve this way:** the 111-product list covers 23 industries. `home-services`, `veterinary` and `environmental-technology` have no products. Register them with `status: 'planned'`. Show them in the industry explorer as "In development" with 0 prototypes and a working "Suggest a product" action (opens the interest form, type = *I have a related software idea*, industry prefilled). Portfolio stats read: "23 industries live · 3 in development". Do not invent products for them unless instructed.

### 5.4 Distinctiveness and integrity checks (automated)
- No product name contains any word from its `reference` (case-insensitive), and no reference string appears in any HTML, JS output, meta tag or alt text.
- Primary colours across all products are distinct (minimum colour distance threshold; document the metric).
- Within an industry, no two products share the same `(shell, landing.composition)` pair or the same `typeStyle`.
- Every product has a non-empty `story.problem`, `story.solution`, ≥2 `story.outcomes` and 3–6 `demoTour` steps that point to real view keys.
- WCAG contrast: text/background and button text/primary ≥ 4.5:1; large text ≥ 3:1.
- Every product defines ≥4 app views, of which ≥1 is `custom` (product-specific, not a stock module with new data).
- `check_pages.py`: each product's HTML title, meta description, `<h1>` brand name and canonical URL match the registry.

---

## 6. DESIGN SYSTEM, THEMING AND IDENTITY

### 6.1 Tailwind token mechanism
- `src/styles/tailwind.css`: `@import "tailwindcss";` then an `@theme` block that **resets the default palette** (`--color-*: initial;`) and defines only semantic tokens that read CSS variables, e.g. `--color-brand: var(--brand-primary)`, `--color-brand-2: var(--brand-secondary)`, `--color-surface: var(--brand-surface)`, `--color-canvas: var(--brand-bg)`, `--color-ink: var(--brand-text)`, `--color-muted: var(--brand-muted)`, `--color-line: var(--brand-border)`, plus status colours (`--color-ok`, `--color-warn`, `--color-danger`, `--color-info`) per product. Also set `--font-sans` to the Arial stack, a deliberate spacing/radius/shadow scale, and remove anything off-system.
- Each product's `theme.css` sets those variables on `body[data-product="<slug>"]` (and `[data-mode="dark"]` where relevant). So the same utility classes (`bg-brand`, `text-ink`, `border-line`) give every product its own colours.
- Repeated component patterns (buttons, inputs, table cells, nav items, badges) are extracted with `@layer components` / `@utility` in `product-base.css`, so the HTML stays readable and consistent rather than 40-class soup.
- The CSS build scans all HTML and JS so only used utilities ship. Output goes to `assets/css/`; compiled CSS is minified.

### 6.2 Visual direction per industry (starting points, not fixed)
Healthcare: clinical blue, white, muted teal · Agriculture: forest green, cream, earth brown · Construction: charcoal, safety orange, off-white · Real estate: navy, warm ivory, gold · Beauty: muted rose, cream, plum · Space: midnight navy, white, restrained cyan (dark console) · Mining: graphite, copper, muted yellow · Maritime: ocean blue, white, deep navy · Cybersecurity: near-black console, signal colours used sparingly. Restrained, professional palettes.

### 6.3 Typography — Arial only
- One font family for the whole repository: `Arial, "Helvetica Neue", Helvetica, "Liberation Sans", sans-serif`. The fallbacks exist only for machines without Arial (e.g. Linux CI, where Liberation Sans matches Arial's metrics).
- Set once as `--font-sans` in `@theme`; `--font-serif` and `--font-mono` are reset so they can't be used. Products may not override the family.
- Numbers and codes (IDs, coordinates, logs) also use Arial, with `tabular-nums` where columns align.
- No web fonts of any kind: no Google/Adobe/Bunny fonts, no `@font-face`, no font files.
- Products differ through their `typeStyle`: type scale, weights (400/700), letter-spacing, line-height, label casing, density. Not through different fonts.

### 6.4 Brand marks
Original Arial wordmarks or a simple hand-drawn SVG symbol + Arial wordmark per product. Never resemble the reference company's logo, name, colours or layout.

### 6.5 Craft: it must look human-designed, not AI-generated or templated
Tailwind makes the "generic AI landing page" very easy to produce. Avoid it deliberately. **Banned patterns** (checked by `scripts/lint.py` where machine-checkable, and in every self-review):
- Gradients of any kind (`bg-linear-*`, `bg-radial-*`, `bg-conic-*`, `from-*/via-*/to-*`, gradient text), `backdrop-blur` glass panels, glows, coloured drop-shadows, blurred blobs, noise/mesh backgrounds.
- Default Tailwind look: indigo/violet/purple accents, slate-on-white everything, `rounded-2xl`/`rounded-3xl` on every element, `shadow-xl` cards floating on grey.
- The stock layout: centred hero with a pill badge ("✨ New"), two pill buttons, then three identical icon-in-a-circle feature cards, then a testimonial carousel, then a pricing table. Do not use this as a default for any page.
- Emoji used as icons or decoration; sparkle icons; "AI-powered" badges on everything; filler words ("seamless", "revolutionize", "unleash", "supercharge", "next-generation", "elevate").
- Lorem ipsum, fake testimonials presented as real people, fake customer logos, stock photos of people.
- Animated counters, parallax, floating elements, scroll-jacking.

**What a skilled human designer does instead:**
- Starts from content and the user's task, then picks a grid. Uses asymmetric, editorial layouts where they fit; varies section rhythm.
- Uses a strict spacing scale, aligned baselines and consistent column edges. Hairline borders and white space separate content more than shadows do.
- Writes specific, plain copy in the product's voice (industry vocabulary, real-looking numbers, units, timestamps, IDs).
- Designs real data density: tables with aligned numbers, status chips with meaning, timestamps, empty states that tell you what to do.
- Small radius (0–6px) chosen per product, used consistently. Colour used for meaning (status, selection, primary action), not decoration.
- Illustrations, where used, are simple, original SVG diagrams relevant to the domain (a floor plan, a route, a field grid, an orbit), not generic blobs or people.

---

## 7. APPLICATION SHELLS AND MODULES (the reusable foundation)

**Shells** (layout frames, written as HTML patterns + small JS): left sidebar (collapsible), top nav, icon rail, split list/map, dark operations console, mobile device frame (for consumer mobile-first apps), workspace tabs, consumer website. Every shell has: product nav, contextual header (title + description + actions), user/persona menu, "Reset demo data", "Exit demo", "Express interest", and the demo banner.

**Modules** (`assets/js/modules/`, framework-free, themeable via tokens, each exporting a `mount(element, options)` function and cleaning up after itself):
- `records-workspace` — searchable/filterable/sortable table, responsive card view on mobile, detail drawer/page, create/edit form with validation, status changes, empty state.
- `scheduler` — day/week calendar, availability, booking flow with conflict detection.
- `pipeline` — kanban stages; move via drag **and** keyboard-accessible buttons.
- `map-ops` — schematic SVG/canvas map with assets moving on a simulated clock (no tile APIs or API keys), selection, side panel.
- `telemetry` — live-updating time series (hand-written SVG via `core/chart.js`), thresholds, alarm list with acknowledge.
- `orbit-view` — 2D ground-track/orbit plot computed from simple orbital parameters; pass predictions.
- `assistant` — simulated AI chat/triage with deterministic scripted outputs, clearly labelled "Simulated AI output".
- `catalogue` — product/listing grid, detail page, cart/selection, simulated checkout.
- `feed` — activity feed with reactions/comments.
- `inbox` — tickets/conversations, macros, assignment, status.
- `ledger` — invoices/payments/payroll tables with simulated actions.
- `inspection` — checklists, defects pinned on a plan image, sign-off.
- `analytics` — KPI cards + meaningful charts tied to the product's data.
- `builder` — visual configuration (e.g. campaign flow, site massing, route plan).

Modules are a starting point, not the product. Each product composes 4–7 views from modules **plus at least one custom view** that expresses what makes that product unique.

**Routing inside an app:** `app.html` uses hash routes (`#/overview`, `#/claims/CLM-1042`), with working back/forward buttons, deep links and a focus move to the new view's heading for screen readers.

**Guided demo tour:** every app shows a dismissible "Try this" panel (reopenable from the header) listing the product's `demoTour` steps. Each step links to its view and ticks off when the visitor completes it. The last step shows the outcome signal and the "Express interest" action.

**Demo state:** each product has a deterministic `seed.js` (fictional, seeded generator, globally diverse names/places) and a `store.js` (a small observable store: state, actions, subscribe). State persists to `sessionStorage` under `demo:<slug>` (wrapped in try/catch), so created records survive navigation and reloads. "Reset demo data" restores the seed.

**Rendering:** landing pages are complete static HTML (readable without JS, good for SEO). Apps render views with JS using `<template>` elements or small render functions; always escape data before inserting it into HTML (no unsanitised `innerHTML` with data). Load the chart module and heavy modules only on views that need them (dynamic `import()`).

---

## 8. DEMO ACCESS AND SIMULATION RULES

- `demos/<slug>/login.html`: branded screen with prefilled demo credentials and a one-click "Enter demo" button. Client-side validation; wrong input shows proper errors. No real passwords, no external auth.
- Entering the demo sets `sessionStorage` key `demo:<slug>:session`; `app.html` redirects to `login.html` when it's absent. "Exit demo" clears it. This is a simulated login and is labelled as such.
- Persona switcher where the product has multiple roles (e.g. patient/clinician, shipper/carrier, rider/driver).
- A persistent, unobtrusive banner in every app: "Demo environment · simulated data".
- **Regulated domains:** never perform or imply real medical, financial, insurance, legal or payment transactions. Label every such action "Simulated — no real transaction". No card number, bank account, national ID or real credential inputs anywhere.
- **Health and mental-health products:** no real diagnosis or therapeutic advice; scripted outputs only; show "Not medical advice. In an emergency, contact local emergency services." in assistant/symptom/chat views.
- **Password-manager product:** fictional vault items only; inputs labelled demo; never encourage entering real secrets.
- No real third-party integrations and no fake claims of them. Integrations appear as clearly simulated connectors.
- **Locale realism:** products whose references operate in East Africa (ids 19, 20, 21, 50) use East African context (UGX/KES, mobile-money-style simulated wallets, local place names).

---

## 9. MAIN PORTFOLIO SITE (`index.html` connects everything)

The root `index.html` is the front door to all 111 prototypes. It should feel like a **high-end design studio's portfolio or an exhibition catalogue**: numbered works (No. 001–111), considered typography, generous white space, and every prototype one click away.

**Palette:** Primary `#60432F` · Secondary `#8A674B` · Background `#F4EFE6` · Surface `#FFFDF8` · Border `#E5D9C9` · Text `#30251D` · Muted `#817467`. Editorial and premium: hairline borders, restrained shadows, Arial with hierarchy through size, weight, spacing and colour. No gradients, no heavy rounding, no decorative clutter.

**Homepage sections:**
1. **Navigation** — wordmark, Prototypes, Industries, About, Contact, search, a prominent "Explore Products" action. Accessible mobile menu.
2. **Hero** — headline "Explore Ideas. Experience Solutions. Discover What's Possible." + supporting copy, a prominent search (goes to `prototypes.html?q=`), "Explore Industries" and "Explore All Prototypes" actions, and an original typographic index of the collection (e.g. a compact grid of the real product wordmarks grouped by industry, each a link). No illustrations of people, no AI imagery.
3. **Statistics** — computed from the registry: prototypes, live industries, AI-first, AI-enhanced, traditional.
4. **Industry explorer** — all 26 industries: name, custom SVG icon, prototype count, description, accent colour, link to `industries.html?i=<slug>`.
5. **Selected works** — featured prototypes in a portfolio layout (one large case + smaller ones, varied, not a uniform grid). Each shows the preview, number, name, industry, the problem it solves in one line, AI classification, "View prototype" and "Express interest".
6. **Complete index** (also the full page `prototypes.html`) — every product as a portfolio card linking to its folder, `demos/<slug>/`. Search across name, tagline, description, longDescription, keywords, features and industry (hand-written `core/search.js`, fuzzy + prefix); filters for industry (multi), AI-first, AI-enhanced, traditional, featured; sort A–Z, by number and by industry; clear filters; result count; state synced to the URL query string; pagination (24/page) or "Load more"; a designed empty state with suggestions; fully keyboard accessible. A list/grid toggle is welcome.
7. **Call to action** — express interest in a prototype, request a customised solution, submit a new idea, discuss collaboration (each opens the interest form with the matching type).
8. **Footer** — studio/platform info, industry links, contact placeholders, privacy, terms, social placeholders (non-linked labels until real; no dead links).

**Industry view** `industries.html?i=<slug>`: industry intro, its products (directory filters applied), related industries. Without `?i`, show all 26.

**Product cards** use real previews (section 14) and a consistent frame across the portfolio, even though each product has its own brand.

---

## 10. PRODUCT LANDING PAGES (`demos/<slug>/index.html`)

Each landing page is hand-written HTML following its assigned **composition** (section 5.1) with product-specific copy and visuals. Include: product nav, hero with a clear value proposition, **"The problem"** (from `story.problem`: who is affected and what it costs), **"How we solve it"** (from `story.solution`), **outcome signals** (from `story.outcomes`, labelled "Illustrative demo figures"), a live interface preview (real markup with seed data styled like the app, not a blurry image), features, benefits, target customers, "how it works", call to action, "Launch demo"/"Log in", "Express interest", and a footer with a small "Part of the [Portfolio] collection" link back to `/index.html`. Full `<head>`: title, meta description, canonical, Open Graph tags, favicon in the product's colours.

For products with `buildStatus !== 'complete'`, the landing page exists but the demo action reads "Prototype in build — register interest" (a working action). Portfolio cards show an "In build" badge. This is the only acceptable intermediate state.

---

## 11. INTEREST AND REQUEST SYSTEM (static, no backend)

The site is fully static, so there is **no API and no database**. The interest form collects the visitor's details in the browser, then hands them off as a **prefilled message** that the visitor sends themselves by email or WhatsApp. Nothing is stored anywhere.

**`assets/js/core/interest-form.js`, used by `interest.html` and the modal:**
- Entry points: portfolio cards, product landing pages, product app shells, homepage CTA, `interest.html`. Opening from a product auto-fills product + industry (`?product=<slug>&type=<type>` or modal options) and records the source page.
- Fields: full name, email, phone (optional), organisation (optional), country (select), interested product (optional — general enquiries allowed), industry, interest type, message.
- Interest types: `PROTOTYPE` (interested in this prototype), `CUSTOMISED` (customised version), `SIMILAR` (develop a similar solution), `IDEA` (related software idea), `PARTNERSHIP`.
- Validation rules live in `data/interest-rules.json` (required fields, max lengths, email pattern, allowed types, country list) and are applied by `assets/js/core/validate-interest.js`. Inline errors, accessible error summary.
- The contact details come from **one config file, `assets/js/config.js`**: `contactEmail`, `whatsappNumber` (international format, digits only, optional), `studioName`. Placeholders such as `hello@example.com` until the human fills them in; log this under "Needs human input".
- On a valid submit, show a **review screen** with the formatted message (subject line + body including all fields, product name, industry, interest type and source page) and three actions:
  1. **Send by email** — a `mailto:` link with subject and body prefilled (URL-encoded, kept under ~1,800 characters; trim the message with a note if needed).
  2. **Send on WhatsApp** — a `https://wa.me/<number>?text=` link with the same text, shown only when `whatsappNumber` is set.
  3. **Copy message** — copies the text to the clipboard (with a visible fallback textarea if the Clipboard API is unavailable).
- **Never fake success.** The page must not say "received" or "submitted", because nothing was sent. Wording like: "Your message is ready. Send it by email or WhatsApp and we'll get back to you." Below it, show the contact email in plain text for visitors without an email app.

---

## 12. QUALITY BAR

- Strong hierarchy, consistent spacing scale, well-designed tables (sticky headers, sortable, responsive card fallback), professional forms, clear empty/loading (skeleton)/success/error states.
- Responsive at 375, 768, 1024, 1440: navigation collapses, sidebars become off-canvas, tables adapt, dialogs fit mobile.
- Accessibility: semantic HTML, landmarks, skip link, labelled controls, visible focus, full keyboard operation of every module (including kanban and map selection), native `<dialog>` or properly managed focus traps, WCAG AA contrast, `prefers-reduced-motion` respected.
- Motion: subtle and purposeful only (sidebar collapse, menu/dialog transitions, hover states, loading indicators).
- Performance: minified compiled CSS, `defer`/module scripts, lazy-loaded charts and heavy modules, WebP previews with `width`/`height` and `loading="lazy"`, no product loads another product's code.
- Engineering: valid HTML (checked by `scripts/lint.py`), no console errors or warnings, no broken links, meaningful metadata on every page, sitemap and robots, no inline event handler attributes (`onclick=`), no unsanitised HTML insertion.

---

## 13. TESTING AND VERIFICATION

All commands are Python scripts (no npm). All must pass before any gate:

- `python3 scripts/serve.py` — local static server (standard-library `http.server` with correct MIME types for `.js`, `.json`, `.webp`, `.svg`) on `http://localhost:8080`, plus Tailwind standalone CLI in `--watch` mode. Prints the local URL.
- `python3 scripts/build_css.py` — runs the Tailwind standalone CLI to compile and minify all CSS into `assets/css/`; fails on errors.
- `python3 scripts/lint.py` — HTML checks on every file using `html.parser` (unclosed or mis-nested tags, duplicate ids, missing `lang`/`title`/`alt`/labels, `<img>` without width/height); design checks (banned classes/patterns from 6.5, any font other than Arial, `@font-face`, external font URLs, Tailwind CDN script, emoji in UI text, `href="#"`, inline `on*=` handlers); JS checks (no `innerHTML`/`insertAdjacentHTML` with unescaped data outside the escape helper, no `eval`/`new Function`, no imports from outside the repo, no cross-product imports); repo checks (**fails if `package.json`, `node_modules/`, a lockfile, or any framework name appears in an import**).
- `python3 scripts/check_registry.py` — registry shape, counts, distinctiveness, contrast (WCAG maths in Python), reference-name leaks, demo-tour view keys.
- `python3 scripts/check_pages.py` — page-vs-registry checks (title, meta description, `<h1>`, canonical) and identical portfolio nav/footer.
- `python3 scripts/test_browser.py` — starts the local server, opens `tests/runner.html` headless with **Playwright for Python**, and fails if any test fails. The runner itself is plain JS and also works by opening `http://localhost:8080/tests/runner.html` in any browser. It covers:
  - unit tests of the JS core (search, router, store, validate-interest, chart maths, escape helper)
  - portfolio: every homepage section, search by description/keyword, every filter, sort, clear, pagination, empty state, industry views, interest form (valid, invalid, prefilled product/type from the URL, correct `mailto:` and `wa.me` links, copy fallback, no "submitted" wording)
  - **every product:** landing loads with no console errors and no `reference` text; computed font is Arial; login → app works; every view renders; **its hero-workflow spec** (`demos/<slug>/e2e.spec.js`, plain JS using the tiny helpers in `tests/helpers.js`: `visit`, `click`, `fill`, `press`, `expectText`, `expectCount`) passes; demo tour completes; reset restores the seed
  - axe accessibility checks (vendored `axe.min.js`) on the homepage, directory, and one landing + one app view per product, at 375 and 1440 widths
  - the runner publishes results on `window.__TEST_RESULTS__` so the Python script can read them
- `python3 scripts/check_links.py` — crawl every internal link and asset; fail on any 404.
- `python3 scripts/previews.py` — Playwright for Python captures each complete product's landing/app at 1280×800 into `assets/img/product-previews/<slug>.webp`.
- `python3 scripts/sitemap.py` — regenerates `sitemap.xml` from the registry.
- `python3 scripts/verify.py` — runs all of the above in order (except `serve.py`) and prints a pass/fail summary.

If Playwright for Python cannot be installed in the agent's environment, run the static checks anyway, log the browser-test gap under "Needs human input", and keep `tests/runner.html` complete so a human can run it in a normal browser.

---

## 14. PRODUCT PREVIEWS

Portfolio cards use real screenshots generated by `python3 scripts/previews.py` from each product's own UI, with a consistent frame treatment. Fallback when no image exists: a small HTML/CSS miniature built from the product's wordmark, palette and a simplified outline of its shell (no image). Never the same image for multiple products; no photos of real people.

---

## 15. DEFINITION OF DONE

### Per product (all must be true before `buildStatus: 'complete'`)
1. Original name, Arial brand mark, palette, type style; passes distinctiveness, Arial-only and craft checks (6.5).
2. Spec card in `docs/products/<slug>.md`, including problem, solution, outcomes and demo tour.
3. `demos/<slug>/index.html`, `login.html`, `app.html` exist and match the registry.
4. Landing page with the assigned composition, problem/solution/outcomes sections, product-specific copy and live preview.
5. Guided demo tour works: every step links to a real view and can be completed.
6. Demo login / one-click access works; persona switcher where relevant.
7. 4–7 working views incl. ≥1 custom view; realistic fictional seed data.
8. Hero workflow works end-to-end (create/change something → reflected elsewhere) and its e2e spec passes.
9. Search/filter/detail in record views; empty, loading, error, success states.
10. Responsive at 375/768/1440; keyboard-operable; axe clean.
11. Interest action on landing and in the app shell, prefilled with the product.
12. No dead buttons, no console errors, no `reference` text rendered.
13. Preview image generated.

### Project acceptance
All 111 products `complete`, each in its own folder with its own HTML files; root `index.html` connects to every product; 26 industries registered (23 live, 3 in development as per 5.3); search covers names, descriptions and keywords; industry and AI filters work; the interest form produces correct prefilled email/WhatsApp messages and never claims a message was sent; the site is 100% static (no server code, no database); responsive layouts and navigation work; `python3 scripts/verify.py` passes; the repo contains no `package.json`, `node_modules` or framework code; the site runs from any static web server.

---

## 16. THE 111 PRODUCTS

Reference names describe **functionality only**. They go in the internal `reference` field and must **never** appear in product names, UI copy, metadata, alt text, file names visible to users, or branding. Create completely original names that are not existing well-known software brands and are not derivatives of the reference names. The hints below are minimum functional scope; expand per product. Suggested AI classification shown where obvious; decide the rest using: **AI-first** = AI is the core value; **AI-enhanced** = conventional product with meaningful AI features; **traditional** = no AI dependency.

**Healthcare & medical technology**
1. Epic MyChart — patient portal: results, records, messages, appointments, prescriptions refill request (simulated)
2. Teladoc Health — virtual visit booking, waiting room, simulated video consult, visit summary
3. Zocdoc — find & book doctors by specialty, location, insurance and availability
4. Abridge — ambient scribe: simulated consult transcript → structured clinical note *(AI-first)*
5. Ada Health — guided symptom assessment → possible causes + care-level suggestion, strong disclaimers *(AI-first)*
6. Doximity — clinician network: directory, professional feed, secure messaging
7. DrChrono — practice EHR: charting, scheduling, billing codes, patient intake

**Mental health & personal wellness**
8. Wysa — scripted CBT-style chat companion, mood journal, exercises *(AI-first)*
9. Headspace — guided meditation library, courses, streaks
10. Calm — sleep stories & soundscapes player, mood check-ins
11. BetterHelp — therapist matching questionnaire, messaging, session scheduling

**Insurance**
12. Lemonade — conversational quote → policy, instant claim chat *(AI-first)*
13. Guidewire — core P&C suite: policy admin, billing, claims centre
14. Applied Epic — agency management: clients, policies, renewals, commissions
15. Tractable — photo-based vehicle damage assessment → repair estimate *(AI-first)*
16. Shift Technology — claims fraud detection: risk scores, alerts, investigation cases *(AI-first)*

**Agriculture**
17. John Deere Operations Center — field map, machine telemetry, field operations log
18. Cropin — plot-level crop monitoring, vegetation index maps, yield forecast
19. Apollo Agriculture — smallholder onboarding, input-credit packages, field-agent app
20. Pula — parametric crop insurance: rainfall index, triggers, simulated payouts
21. DigiFarm — farmer mobile services: market prices, input loans, advisory (USSD-style flow)

**Construction**
22. Procore — project management: RFIs, submittals, daily logs, budget
23. Autodesk Forma — early-stage site massing and sun/wind/noise analysis
24. PlanRadar — defects and tasks pinned on floor plans, reports
25. Buildots — planned-vs-actual progress tracking by floor and element *(AI-first)*
26. Buildertrend — residential builder: schedule, client portal, change orders, selections

**Real estate**
27. Zillow — map-based property search, listing detail, saved homes, value estimate
28. AppFolio — property management: units, tenants, rent roll, maintenance requests
29. CoStar — commercial real-estate analytics: comps, market stats, availability
30. Matterport — virtual tour viewer (floor-plan walkthrough), measurements, tags

**Retail & e-commerce**
31. Shopify — merchant admin: products, orders, customers, storefront preview
32. Amazon Seller Central — marketplace seller: listings, inventory health, pricing, fulfilment
33. Faire — wholesale marketplace: retailers discover brands, place opening orders
34. Lightspeed — POS: register checkout, multi-store inventory
35. Klaviyo — email/SMS marketing: segments, flow builder, campaign analytics
36. Gorgias — e-commerce helpdesk: ticket inbox, macros, order context

**Restaurants & food services**
37. Toast — restaurant POS: table service, order entry, kitchen display
38. OpenTable — diner reservations: search, availability, booking
39. SevenRooms — reservation book & guest CRM: floor plan, guest profiles
40. Deliverect — delivery channel aggregator: unified orders, menu sync
41. MarketMan — inventory & purchasing: counts, recipe costing, purchase orders
42. Uber Eats — consumer food delivery: browse, cart, live order tracking

**Logistics & supply chain**
43. Flexport — freight forwarding: shipments, containers, customs documents, milestones
44. project44 — multimodal visibility: tracking, predicted ETAs, exceptions
45. Samsara — fleet telematics: live vehicles, safety events, driver hours
46. Onfleet — last-mile dispatch: tasks, driver assignment, routes, proof of delivery
47. ShipStation — order shipping: batch labels, carrier rate comparison, tracking
48. Uber Freight — load board: shippers post, carriers book, rates

**Transportation & mobility**
49. Uber — ride-hailing: request, fare estimate, driver match, trip
50. SafeBoda — motorcycle taxi & delivery app with simulated wallet (East Africa)
51. Moovit — public-transit trip planner: lines, stops, live arrivals
52. Waze — community navigation: routes, hazard reports, live traffic
53. BlaBlaCar — long-distance carpooling: offer/find rides, seats, profiles

**Automotive**
54. AutoLeap — repair shop: estimates, repair orders, customer approvals
55. CDK Global — dealership management: inventory, deal desk, service lane
56. CARFAX — vehicle history report by VIN lookup
57. Carvana — online car buying: browse, 360° view, finance calculator, simulated checkout
58. Mitchell 1 — repair information: diagnostic procedures, wiring diagrams, labour times

**Oil & gas**
59. SLB Delfi — subsurface & well planning: well logs, trajectory, reservoir view
60. Enverus — energy market intelligence: well data, rig activity, analytics
61. AVEVA — process HMI: plant schematic, tags, alarms, trends
62. Cognite Data Fusion — industrial data contextualisation: asset hierarchy, time series, relationships
63. Quorum Software — upstream accounting: production volumes, revenue distribution, leases

**Mining**
64. Seequent Leapfrog — geological modelling: drillholes, cross-sections, ore body
65. Hexagon MinePlan — mine planning: pit phases, production schedule, haulage
66. MineSense — ore-sorting sensor telemetry: grade per shovel bucket, ore/waste routing

**Space technology**
67. Planet Insights — satellite imagery catalogue: area of interest, time-series change detection
68. NASA Worldview — Earth-observation layer browser with date slider
69. Slingshot Aerospace — space situational awareness: object catalogue, conjunction alerts
70. Gpredict — satellite pass prediction and ground tracks
71. Kratos OpenSpace — ground segment: stations, contact schedule, virtual modems

**Aviation**
72. ForeFlight — pilot EFB: flight planning, route map, weather, weight & balance
73. FlightAware — flight tracker: live flights, airport boards, history
74. Cirium — aviation analytics: on-time performance, schedules, fleets
75. AMOS — aircraft MRO: work orders, components, airworthiness directives
76. SITA — airport operations: passenger processing, gate allocation, baggage

**Maritime**
77. MarineTraffic — vessel tracking map, port calls
78. Windward — maritime risk: dark activity, sanctions risk scoring *(AI-first)*
79. ZeroNorth — voyage optimisation: speed/fuel trade-off, emissions
80. Veson — chartering: voyage estimates, fixtures, voyage P&L
81. Navis N4 — container terminal operations: yard plan, berth schedule, crane moves
82. DNV ShipManager — fleet technical management: surveys, certificates, maintenance

**Beauty & personal care**
83. Fresha — salon booking marketplace + appointment calendar + checkout
84. Phorest — salon management: client retention, marketing, staff rota
85. YouCam Makeup — virtual try-on on an illustrated face model, shade matching *(AI-enhanced)*

**Fitness & sports**
86. Strava — activity feed, routes, segments, kudos
87. TrainingPeaks — coach planning: training calendar, load/fitness chart
88. Garmin Connect — wearable data: steps, sleep, heart rate, energy
89. WHOOP — recovery, strain and sleep scoring, journal
90. Mindbody — studio class booking and memberships
91. TeamSnap — team management: roster, schedule, availability, chat
92. Hudl — game video analysis: tagging, playlists, stats

**HR & recruitment**
93. Workday — HCM: employee records, org chart, time off, payroll overview
94. Deel — global payroll & contractors: country onboarding, contracts, invoices
95. Greenhouse — ATS: jobs, pipeline, scorecards, interviews
96. LinkedIn Recruiter — candidate sourcing: search, projects, outreach

**Government & public sector**
97. Granicus — government communications & meetings: agendas, notifications, records
98. OpenGov — public budgeting & transparency portal
99. Tyler Technologies — permits & licensing, case management
100. SeeClickFix — citizen issue reporting map, status tracking

**Cybersecurity**
101. CrowdStrike — endpoint detection & response: detections, process tree, containment
102. Wiz — cloud security posture: inventory, risk graph, toxic combinations
103. Okta — identity & SSO admin: users, apps, MFA policies, system log
104. Cloudflare — edge network: DNS, WAF rules, traffic analytics
105. 1Password — password manager vault: items, sharing, security health (fictional items only)

**Telecommunications**
106. Amdocs — telco BSS: billing, plans, customer care
107. Nokia Network Management — network operations: topology, alarms, KPIs
108. Salesforce Communications Cloud — telco CRM: quote, order, product catalogue

**Nonprofits & social impact**
109. Givebutter — fundraising pages, events, simulated donation flow
110. Bloomerang — donor CRM: retention, engagement, communications
111. Benevity — corporate giving & volunteering: matched gifts, volunteer events

---

## 17. STAGE 1 — FOUNDATION (START HERE)

1. **Plan.** Write `docs/ARCHITECTURE.md`: file structure, registry, Tailwind token system, shells/modules, demo state and routing, demo login, search, interest system, testing, deployment. Note any spec conflicts and your resolutions in `docs/DECISIONS.md`.
2. **Scaffold.** No `package.json`. Create every Python script from section 13; `scripts/get_tailwind.py` (downloads the pinned Tailwind v4 standalone CLI into `tools/`) and the token system (default palette disabled, Arial only); `scripts/get_vendor.py` for `axe.min.js`; `requirements-dev.txt` (Playwright for Python); the browser test runner in `tests/`; local dev server with CSS watch (`python3 scripts/serve.py`); `.editorconfig`, `.gitignore` (ignores `tools/`, `dist/`, `__pycache__/`, `.venv/`). If the Tailwind binary cannot be downloaded in your environment, log it under "Needs human input", write the CSS source anyway, and continue.
3. **Registry for all 111 + 26.** Typedefs, validation, industries, and complete metadata for every product: original name, slug, tagline, problem/solution/outcomes story, demo tour, descriptions, keywords, AI classification, theme, brand mark, features, benefits, customers, landing composition, shell, planned views, hero workflow, demo user. `buildStatus: 'planned'`. Generate `docs/PRODUCTS.md` (brand sheet table: id, name, industry, AI class, problem in one line, shell, composition, type style, primary/secondary) and a spec card per product in `docs/products/<slug>.md`. All distinctiveness and contrast checks pass.
4. **Main portfolio — complete.** `index.html` with every section in section 9, `prototypes.html`, `industries.html`, `interest.html`, about, contact, privacy, terms, 404, sitemap, robots.
5. **Interest system — complete.** Form, modal entry points, validation, review screen, `mailto:` / WhatsApp / copy hand-off, `assets/js/config.js` with placeholder contact details.
6. **Product framework.** Product-base styles and token theming, landing composition patterns, demo login + guard, all shells, module library v1 with an internal gallery page `dev/modules.html` (excluded from the sitemap and portfolio), demo banner, reset, tour, hash router. For all 111 products, create the folder with a landing page built from its registry data and composition, a login page, and an `app.html` that shows the "Prototype in build" state.
7. **Tests.** Everything in section 13 that applies now passes; product e2e runs for all products but only asserts landing + metadata for `planned` products.
8. **Self-review gate (section 18.2), then continue straight to the Pilot.** Write `docs/reviews/stage-1.md`: what was built, commands run and results, screenshots (homepage, directory, 3 landing pages from different industries, module gallery, at 375 and 1440), self-review findings and fixes, and any adjustments to the batch plan.

**Batch plan (111 products = pilot + 11 batches):**

| Batch | Products | Count |
|---|---|---|
| Pilot | 1, 70, 83 (patient portal, satellite tracker, salon booking — deliberately contrasting) | 3 |
| 1 | 2–7 healthcare, 8–11 mental health | 10 |
| 2 | 12–16 insurance, 17–21 agriculture | 10 |
| 3 | 22–26 construction, 27–30 real estate | 9 |
| 4 | 31–36 retail, 37–42 restaurants | 12 |
| 5 | 43–48 logistics, 49–53 transportation | 11 |
| 6 | 54–58 automotive, 59–63 oil & gas, 64–66 mining | 13 |
| 7 | 67–69, 71 space, 72–76 aviation | 9 |
| 8 | 77–82 maritime, 84–85 beauty | 8 |
| 9 | 86–92 fitness, 93–96 HR | 11 |
| 10 | 97–100 government, 101–105 cybersecurity | 9 |
| 11 | 106–108 telecom, 109–111 nonprofits | 6 |
| | **Total** | **111** |

---

## 18. AUTONOMOUS EXECUTION — RUN EVERYTHING, REVIEW YOURSELF, REPORT ONCE

### 18.1 Order of work (no pauses between stages)
1. Stage 1 — Foundation (section 17)
2. Pilot — products 1, 70, 83. Before scaling, check that the shared shells and modules produce three products that look and behave like unrelated companies built them, and that none of them looks templated or AI-generated (6.5). Refactor the foundation now if they don't, and log the changes.
3. Batches 1–11 (table in section 17)
4. Final QA (section 18.4)
5. Static hosting prep (section 18.5)
6. Final report (section 18.6). **This is the only point where you stop.**

### 18.2 Self-review at every gate (Stage 1, Pilot, each batch)
You are your own reviewer. At the end of each stage:

1. **Verify:** run `python3 scripts/verify.py` (CSS build, lint, registry and page checks, browser tests incl. full e2e for all completed products — not only this batch — link check, previews). All must pass.
2. **Independent review:** if your tool supports sub-agents, start a separate reviewer sub-agent that did not build the batch. Give it this section, section 6.5 and the per-product Definition of Done, and have it review the batch's screenshots, code and running pages. If sub-agents aren't available, do the review yourself as a separate pass, re-reading the checklist rather than relying on memory.
3. **Review checklist, for each product in the batch:**
   - Is the problem → solution → proof story specific to this product and obvious within two minutes?
   - Does the guided demo tour work end to end, and does the hero workflow change data that shows up in other views?
   - Does it look like a different company built it compared with its industry siblings and all completed products (palette, layout, landing composition, type style, information architecture, custom view)?
   - Would a senior designer believe a skilled human designed it? Check it against every banned pattern in 6.5.
   - Is it Arial only? No dead buttons? No console errors? No reference names rendered?
   - Is it responsive at 375/768/1440, keyboard-operable and axe-clean?
   - Is the quality equal to or better than the pilot products?
4. **Fix loop:** fix every finding, add a check that would have caught it where possible, then re-run verification. Repeat up to 3 rounds per batch.
5. **Record:** write `docs/reviews/batch-<N>.md` with the per-product DoD table (pass/fail per item), commands and results, a screenshot grid (landing + main view at 1440, one view at 375), findings, fixes, and anything still open. Update PROGRESS.md and the registry `buildStatus`. Regenerate the sitemap. Commit.
6. **Continue** to the next batch immediately.

### 18.3 When something is blocked
- Never stop the run for a blocker. If a product can't meet its Definition of Done after 3 fix rounds, leave it `in-progress`, log exactly what is missing and why in PROGRESS.md and the batch review, and continue. Come back to every open item during Final QA.
- Anything that needs the human (real contact email and WhatsApp number, final domain for canonical URLs, design taste calls) is logged under "Needs human input" in PROGRESS.md and worked around with placeholders.
- Never create cloud resources, buy anything, deploy, or use real credentials.

### 18.4 Final QA (after Batch 11)
1. Registry: exactly 111 products and 26 industries (23 live, 3 in development). All products `complete`, each with its own folder and HTML files, all linked from `index.html`. Resolve any remaining `in-progress` items now.
2. Full `python3 scripts/verify.py`, including all 111 hero workflows and demo tours.
3. Portfolio walk-through: homepage, directory (search by description and by keyword, every filter, sort, clear, pagination, empty state), every industry view, interest form (valid, invalid, email/WhatsApp/copy hand-off).
4. Sweep for: any font other than Arial, any banned pattern from 6.5, unclear problem/solution stories, rendered reference names, dead buttons/links, console errors or warnings, unsanitised HTML insertion, unused code, images without alt or dimensions, missing metadata, contrast failures, missing reduced-motion handling.
5. Distinctiveness audit: contact sheets of all 111 landing pages and all 111 main app views, grouped by industry, in `docs/qa/`. Fix any two products that look interchangeable or templated.
6. Performance: total CSS size, JS loaded by the homepage, a landing page and the three heaviest apps; confirm no product loads another product's code.
7. Fix everything and re-run until green.

### 18.5 Static hosting prep (no deploying)
Keep this simple: the output is a folder of static files.
- `python3 scripts/build.py` produces a clean `dist/` folder of only the files to serve (HTML, compiled CSS, JS, JSON data, icons, images, sitemap, robots, 404), with asset versioning (`?v=<short hash>` on CSS/JS URLs). No tests, scripts or `src/` in `dist/`. Copying the repo's served files to a host as-is must also work.
- All internal links and asset paths work when the site is served from the domain root. Canonical URLs and the sitemap use a `siteUrl` placeholder from one place (`data/site.json`), logged under "Needs human input".
- Include a small `dist/.htaccess` (custom 404, correct MIME types for `.js` and `.json`, basic caching) for Apache/cPanel hosts; other hosts simply ignore it.
- `docs/DEPLOYMENT.md`: how to upload `dist/` to a static host (cPanel/FTP, GitHub Pages, Netlify or Cloudflare Pages drag-and-drop, any nginx/Apache folder); how to set the contact email, WhatsApp number and site URL; how to rebuild after changes. One page, plain steps.
- Run the browser tests against `dist/` served by `python3 scripts/serve.py --dir dist`.

### 18.6 Final report — then STOP
Write `docs/FINAL_REPORT.md` and summarise it in your last message:
- Each project acceptance criterion (section 15) with pass/fail and evidence (test names, screenshots, file paths).
- Totals: complete / in-progress out of 111, with reasons for anything not complete.
- Where to look first: links to the contact sheets, each batch review, and 10 products you consider strongest and 10 weakest, with why.
- All decisions taken without the human (from DECISIONS.md), especially any that changed the spec.
- "Needs human input" items (contact email, WhatsApp number, site URL) and the exact upload steps.
- How to run the project locally with no npm: `python3 scripts/get_tailwind.py` (once), `python3 scripts/serve.py`, open the printed local URL. Also: how to run the tests (`pip install -r requirements-dev.txt`, `python3 -m playwright install chromium`, `python3 scripts/verify.py`, or open `/tests/runner.html` in a browser).

**BUILD THE ACTUAL CLICKABLE PROTOTYPES (STATIC FILES ONLY). DO NOT JUST DESCRIBE THEM. DO NOT STOP UNTIL THE FINAL REPORT. DO NOT CLAIM COMPLETION WITHOUT VERIFICATION.**