# No. 027 Porchlight

> Homes for sale, on the map, with an honest estimate.

| | |
|---|---|
| Industry | Real estate |
| AI | AI-enhanced: Value estimate from comparables (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | tight-headlines / sm / comfortable |
| Palette | primary `#1B4D89`, secondary `#C9A227`, background `#F5F6F7`, text `#1A2128` (light) |
| Brand mark | symbol+wordmark: "Porchlight" + porch |
| Demo user | Elif Yilmaz, Buyer (one-click) |
| Personas | Buyer |
| Build status | complete |

## The problem
Buyers flick between listing sites and spreadsheets, and estimates feel like guesses because nobody shows the comparable sales behind them.

## How we solve it
Search on a map, open a listing with its estimate and the five comparables it was built from, and keep a shortlist that updates.

## Outcome signals (illustrative demo figures)
- **23 vs 61**: Listings viewed before shortlist
- **74%**: Estimate within 5% of sale
- **52%**: Saved-search alerts opened

## Hero workflow
Save a listing from the map, request a viewing, and see it on your Saved homes list with the viewing time.

## Demo tour
1. Select a listing on the map (`#/search`)
2. Read the estimate and its comparables (`#/listing`)
3. Save the home and book a viewing (`#/listing`)
4. Check Saved homes (`#/saved`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `search` | Search | map-ops | Listings on the map. |
| `listing` | Listing | custom | Listing detail with estimate and comparables. |
| `saved` | Saved homes | records-workspace | Your shortlist. |
| `estimate` | Estimate a home | custom | Get an estimate for any address. |

## Features
- **Map search**: Draw your area, filter by price and beds.
- **Listing detail**: Photos replaced by floor plan sketches, facts and history.
- **Estimate with comps**: The five sales behind the number.
- **Saved homes**: Shortlist with price change alerts.

## Built for
Property portals, Brokerages, Mortgage lenders

<!-- notes -->
