# No. 052 Tailback

> Routes that know about the crash two junctions ahead.

| | |
|---|---|
| Industry | Transportation & mobility |
| AI | AI-enhanced: Re-routing on live reports (simulated) |
| Shell / composition | console-dark / map-led |
| Type style / radius / density | compact / md / compact |
| Palette | primary `#4CC9F0`, secondary `#F72585`, background `#0E1416`, text `#E8ECED` (dark) |
| Brand mark | wordmark: "tailback" |
| Demo user | Kofi Mensah, Driver (one-click) |
| Personas | Driver |
| Build status | planned |

## The problem
Drivers sit in queues behind incidents that other drivers saw ten minutes earlier but had no easy way to report.

## How we solve it
Drivers report hazards in one tap, reports are confirmed by others, and routes re-plan around them.

## Outcome signals (illustrative demo figures)
- **9 min**: Time saved per re-route
- **74%**: Hazards confirmed by 2+ drivers
- **1**: Report taps

## Hero workflow
Report a crash on the ring road; the route re-plans around it and the report appears in Reports with confirmations.

## Demo tour
1. Start the drive to Westgate (`#/drive`)
2. Report a crash ahead (`#/report`)
3. See it listed and confirmed (`#/reports`)
4. Check time saved (`#/stats`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `drive` | Drive | map-ops | Route and traffic on the map. |
| `report` | Report | custom | Report a hazard. |
| `reports` | Reports | records-workspace | Hazards near your route. |
| `stats` | My drives | analytics | Time saved and reports made. |

## Features
- **Live traffic**: Road speeds by segment.
- **One-tap reports**: Crash, police, hazard, closure.
- **Confirmations**: Others confirm or clear.
- **Re-routing**: New route when ahead is blocked.

## Built for
Navigation providers, Road authorities, Fleet operators

<!-- notes -->
