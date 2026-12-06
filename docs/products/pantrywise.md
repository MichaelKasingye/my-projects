# No. 041 Pantrywise

> Know what every plate costs and what to order next.

| | |
|---|---|
| Industry | Restaurants & food services |
| AI | AI-enhanced: Suggested order quantities (simulated) |
| Shell / composition | topnav / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#5C6B2E`, secondary `#A0522D`, background `#F7F7F5`, text `#25281A` (light) |
| Brand mark | symbol+wordmark: "Pantrywise" + jar |
| Demo user | Henrik Dahl, Head chef (one-click) |
| Personas | Chef, Manager |
| Build status | planned |

## The problem
Chefs order by gut feel, food cost drifts from 28% to 34% without anyone noticing, and nobody knows which dish lost money when butter went up.

## How we solve it
Counts feed par levels and suggested orders, and recipe costs update with every supplier price change so margins are visible per dish.

## Outcome signals (illustrative demo figures)
- **29.1% vs 33.8%**: Food cost
- **45 min vs 3 h**: Weekly count time
- **100%**: Waste logged

## Hero workflow
Record a butter price rise, see the margin on the Brioche pain perdu drop in Recipes, then raise a purchase order from the suggestion.

## Demo tour
1. Update the butter price (`#/prices`)
2. See Brioche pain perdu margin fall (`#/recipes`)
3. Raise the suggested dairy order (`#/orders`)
4. Check stock against par (`#/stock`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `stock` | Stock | records-workspace | Items with on-hand and par. |
| `recipes` | Recipes | custom | Plate cost and margin. |
| `orders` | Purchase orders | ledger | Orders to suppliers. |
| `prices` | Price watch | analytics | Supplier price movements. |

## Features
- **Counts**: Count by storage area on a phone.
- **Recipe costing**: Plate cost and margin per dish.
- **Purchase orders**: Suggested from pars.
- **Price watch**: Supplier price changes.

## Built for
Restaurants, Cafés, Multi-site food groups

<!-- notes -->
