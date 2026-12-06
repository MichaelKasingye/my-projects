# No. 072 Crosswind

> Plan the route, check the weather, balance the aircraft.

| | |
|---|---|
| Industry | Aviation |
| AI | AI-enhanced: Weather briefing summary (scripted) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | uppercase-labels / sm / compact |
| Palette | primary `#0A344D`, secondary `#E0A458`, background `#F5F6F7`, text `#1A2328` (light) |
| Brand mark | symbol+wordmark: "CROSSWIND" + windsock |
| Demo user | Captain Lena Fischer, Private pilot (one-click) |
| Personas | Pilot |
| Build status | planned |

## The problem
Pilots plan with paper charts, three weather sites and a weight and balance spreadsheet, and errors creep in between them.

## How we solve it
Route, weather and weight & balance are calculated together, so a change in fuel or passengers updates the whole plan.

## Outcome signals (illustrative demo figures)
- **12 min vs 45**: Pre-flight planning
- **before taxi**: W&B out-of-limits caught
- **1 vs 3**: Weather sources checked

## Hero workflow
Add a rear passenger in Weight & balance, see the CG move outside the envelope, reduce baggage to fix it and see the nav log fuel update.

## Demo tour
1. Review the route to EGTK (`#/route`)
2. Check weather at destination (`#/weather`)
3. Add a rear passenger (`#/wb`)
4. See fuel in the nav log (`#/navlog`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `route` | Route | custom | Route with waypoints and legs. |
| `weather` | Weather | records-workspace | METARs along the route. |
| `wb` | Weight & balance | custom | Loading and CG envelope. |
| `navlog` | Nav log | custom | Legs, headings and fuel. |

## Features
- **Route map**: Waypoints, airspace and distance.
- **Weather**: METARs and winds along the route.
- **Weight & balance**: CG envelope with live check.
- **Nav log**: Legs, headings and fuel.

## Built for
Private pilots, Flight schools, Charter operators

<!-- notes -->
