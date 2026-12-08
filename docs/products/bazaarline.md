# No. 032 Bazaarline

> Listings, stock and pricing for marketplace sellers.

| | |
|---|---|
| Industry | Retail & e-commerce |
| AI | AI-enhanced: Repricing suggestions within margin floor (simulated) |
| Shell / composition | workspace-tabs / metrics-led |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#B65C14`, secondary `#264653`, background `#F7F6F5`, text `#28201A` (light) |
| Brand mark | symbol+wordmark: "bazaarline" + awning |
| Demo user | Kenji Watanabe, Marketplace manager (one-click) |
| Personas | Seller |
| Build status | complete |

## The problem
Marketplace sellers lose the buy box to a rival a few cents cheaper and run out of stock on their best seller without warning.

## How we solve it
A console that shows each listing's price position, days of stock left and fulfilment health, with repricing rules that keep margin intact.

## Outcome signals (illustrative demo figures)
- **71% vs 48%**: Buy-box share
- **1 vs 9 per quarter**: Stock-outs on top 20 SKUs
- **held at 22%**: Margin after repricing

## Hero workflow
Apply a repricing rule to the steel water bottle, win the buy box, and see the share rise in Overview.

## Demo tour
1. Find the SKU that lost the buy box (`#/pricing`)
2. Apply a repricing rule with a margin floor (`#/pricing`)
3. See buy-box share move (`#/overview`)
4. Plan a restock (`#/inventory`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `overview` | Overview | analytics | Sales, buy-box share and account health. |
| `listings` | Listings | records-workspace | Listings with quality scores. |
| `inventory` | Inventory | custom | Days of cover per SKU. |
| `pricing` | Pricing | custom | Price position and repricing rules. |

## Features
- **Listings**: Quality score and missing attributes.
- **Inventory health**: Days of cover and restock dates.
- **Pricing**: Your price against the lowest offer.
- **Fulfilment**: Late shipments and defect rate.

## Built for
Marketplace sellers, Brand aggregators, Distributors

<!-- notes -->
