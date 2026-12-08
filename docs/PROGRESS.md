# Progress

| Stage | Status | Review |
|---|---|---|
| Stage 1: Foundation | complete (verify passed) | [reviews/stage-1.md](reviews/stage-1.md) |
| Pilot (1, 70, 83) | complete (verify passed, independent review done, foundation refactored) | [reviews/pilot.md](reviews/pilot.md) |
| Batch 1 (2–11) | complete (verify passed, independent review, 1 fix round) | [reviews/batch-1.md](reviews/batch-1.md) |
| Batch 2 (12–21) | complete (verify passed, independent review, 1 fix round) | [reviews/batch-2.md](reviews/batch-2.md) |
| Batch 3 (22–30) | complete (verify passed, independent review, 1 fix round) | [reviews/batch-3.md](reviews/batch-3.md) |
| Batches 4–11 | not started | |
| Final QA | not started | |
| Static hosting prep | not started | |

Products complete: 32 / 111 (pilot 1, 70, 83; Batch 1: 2–11; Batch 2: 12–21; Batch 3: 22–30).

## Needs human input
- **Contact email**: `assets/js/config.js` `contactEmail` is `hello@example.com`. After changing it, run `python3 scripts/build_portfolio.py` (the static pages print it).
- **WhatsApp number**: `assets/js/config.js` `whatsappNumber` is empty, so the WhatsApp option is hidden.
- **Site URL** for canonical links and the sitemap: `data/site.json` `siteUrl` is `https://www.example.com`. After changing it, run `python3 scripts/scaffold.py`, `python3 scripts/build_portfolio.py` and `python3 scripts/sitemap.py`.
- **Portfolio name**: "Proofroom" is a placeholder (`config.js` `studioName`, `data/site.json` `siteName`).
- **Social links** in the footer are labels ("coming soon") until real profiles exist.
- **Design taste call**: the landings share one section vocabulary in eight compositions (see the open items in reviews/pilot.md).

## Open items (to revisit in Final QA)
- Pilot review findings 3 (per-product scheduler/records styling), 7 (Perigee map labels), 14 (login styling), 15, 17, 18 and 19 (Perigee 375 cards). See [reviews/pilot.md](reviews/pilot.md).
- Batch 2 open items: empty canvas at 1440 on Furrow Work plans and Corvid Impact. See [reviews/batch-2.md](reviews/batch-2.md).
- Batch 3 open items: Gablework landing repeats two hero outcomes; small chart axis text at 375 (Quadrant market). See [reviews/batch-3.md](reviews/batch-3.md).
- Batch 1 open items: chart axis text is tiny on small charts at 375 (shared chart scaling); Nightjar preview shows an empty mix. See [reviews/batch-1.md](reviews/batch-1.md).
