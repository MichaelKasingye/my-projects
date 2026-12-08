# No. 026 Gablework

> Build schedules and client decisions for custom homes.

| | |
|---|---|
| Industry | Construction |
| AI | Traditional |
| Shell / composition | topnav / editorial |
| Type style / radius / density | standard / md / comfortable |
| Palette | primary `#2F6261`, secondary `#C08457`, background `#F5F7F7`, text `#1A2828` (light) |
| Brand mark | symbol+wordmark: "Gablework" + gable |
| Demo user | Rachel Kim, Project manager (one-click) |
| Personas | Builder, Client |
| Build status | complete |

## The problem
Custom home clients change their minds by text message. Builders absorb unpriced changes and late tile choices hold up the whole schedule.

## How we solve it
Clients choose finishes and approve priced change orders in a portal, and every decision updates the schedule and the contract price.

## Outcome signals (illustrative demo figures)
- **0 vs 9 per home**: Unpriced changes
- **94%**: Selections on time
- **+3.8 pts**: Margin protected

## Hero workflow
As the client, choose the upgraded kitchen tile and approve the change order; the contract price and schedule update.

## Demo tour
1. Open the Okafor residence (`#/jobs`)
2. Pick the kitchen tile as the client (`#/selections`)
3. Approve the change order (`#/changes`)
4. See the schedule hold cleared (`#/schedule`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `jobs` | Jobs | records-workspace | Homes under construction. |
| `schedule` | Schedule | custom | Phases on a timeline with selection deadlines. |
| `selections` | Selections | catalogue | Finish choices for the client. |
| `changes` | Change orders | records-workspace | Priced changes awaiting signature. |

## Features
- **Schedule**: Phases with dependencies and selection deadlines.
- **Selections**: Clients pick finishes with price differences.
- **Change orders**: Priced, signed, added to the contract.
- **Client portal**: Selections, change orders to sign and the schedule.

## Built for
Custom home builders, Remodelers, Design-build firms

<!-- notes -->
