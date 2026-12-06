# Progress

| Stage | Status | Review |
|---|---|---|
| Stage 1: Foundation | complete (verify passed) | [reviews/stage-1.md](reviews/stage-1.md) |
| Pilot (1, 70, 83) | not started | |
| Batches 1-11 | not started | |
| Final QA | not started | |
| Static hosting prep | not started | |

Products complete: 0 / 111.

## Needs human input
- **Contact email**: `assets/js/config.js` `contactEmail` is `hello@example.com`. Then run `python3 scripts/build_portfolio.py` (the static pages print it).
- **WhatsApp number**: `assets/js/config.js` `whatsappNumber` is empty, so the WhatsApp option is hidden.
- **Site URL** for canonical links and the sitemap: `data/site.json` `siteUrl` is `https://www.example.com`. Then run `python3 scripts/scaffold.py`, `python3 scripts/build_portfolio.py` and `python3 scripts/sitemap.py`.
- **Portfolio name**: "Proofroom" is a placeholder (`config.js` `studioName`, `data/site.json` `siteName`).
- **Social links** in the footer are labels ("coming soon") until real profiles exist.

## Open items
- None.
