# No. 051 Farestage

> The fastest way across town on buses, trams and trains.

| | |
|---|---|
| Industry | Transportation & mobility |
| AI | AI-enhanced: Arrival prediction (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | uppercase-labels / sm / comfortable |
| Palette | primary `#0057B8`, secondary `#FFB703`, background `#F5F6F7`, text `#1A2128` (light) |
| Brand mark | symbol+wordmark: "FARESTAGE" + roundel |
| Demo user | Mateo Rossi, Rider (one-click) |
| Personas | Rider |
| Build status | planned |

## The problem
Riders check three operator apps to plan a trip with a change, miss connections when a tram is late and give up on transit for a taxi.

## How we solve it
One planner across operators with live arrivals and a journey that re-plans when a connection is at risk.

## Outcome signals (illustrative demo figures)
- **−36%**: Missed connections
- **7.4**: Trips planned per user per week
- **5 of 5**: Operators covered

## Hero workflow
Plan from Harbour Gate to University, save the journey, and see the disruption alert on the saved line.

## Demo tour
1. Plan Harbour Gate → University (`#/plan`)
2. Save the fastest option (`#/plan`)
3. Check the T2 line diagram (`#/lines`)
4. See it in Saved with alerts (`#/saved`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `plan` | Plan | custom | Plan a journey between two stops. |
| `lines` | Lines | custom | Line diagrams and stops. |
| `arrivals` | Arrivals | telemetry | Live departures at a stop. |
| `saved` | Saved | records-workspace | Saved journeys and alerts. |

## Features
- **Trip planner**: Fastest, fewest changes, least walking.
- **Lines**: Route maps and timetables.
- **Live arrivals**: Next departures at your stop.
- **Alerts**: Disruptions on saved lines.

## Built for
Transit agencies, Cities, Employers with commuter programmes

<!-- notes -->
