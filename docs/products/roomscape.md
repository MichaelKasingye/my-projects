# No. 030 Roomscape

> Walk a property from the floor plan, room by room.

| | |
|---|---|
| Industry | Real estate |
| AI | AI-enhanced: Room measurement estimation (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | display-heavy / sm / comfortable |
| Palette | primary `#E8C547`, secondary `#6CA6C1`, background `#16140E`, text `#EDECE8` (dark) |
| Brand mark | symbol+wordmark: "Roomscape" + door |
| Demo user | Noor Al-Sayed, Listing agent (one-click) |
| Personas | Agent, Viewer |
| Build status | complete |

## The problem
Remote buyers and tenants book viewings for properties they rule out in thirty seconds, wasting agents' afternoons.

## How we solve it
A floor-plan walkthrough with room views, measurements and tags, so people visit only the places that already fit.

## Outcome signals (illustrative demo figures)
- **1 in 3 vs 1 in 9**: Viewings that lead to offers
- **6.5 h**: Agent hours saved per listing
- **27%**: Remote offers

## Hero workflow
Walk into the kitchen, add a tag on the oven, and see it in Tags and as a marker on the plan.

## Demo tour
1. Walk from the hall into the kitchen (`#/tour`)
2. Tag the oven with a note (`#/tour`)
3. Measure the living room wall (`#/measure`)
4. Review all tags (`#/tags`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `tour` | Tour | custom | Walk the floor plan room by room. |
| `measure` | Measure | custom | Measure walls and openings. |
| `tags` | Tags | records-workspace | Tags left on the tour. |
| `spaces` | Spaces | catalogue | Every room with its size, ceiling and tags. |

## Features
- **Plan walkthrough**: Move between rooms on the plan.
- **Room view**: Simple drawn elevation per room.
- **Measure**: Click two points for a distance.
- **Tags**: Notes on appliances and finishes.

## Built for
Estate agents, Holiday rental hosts, Facilities teams

<!-- notes -->
