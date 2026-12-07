# No. 017 Furrow Ops

> Every field, machine and pass on one map.

| | |
|---|---|
| Industry | Agriculture |
| AI | AI-enhanced: Idle-time and overlap detection (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | tabular-data / sm / compact |
| Palette | primary `#2E5E2A`, secondary `#8B5E34`, background `#F5F7F5`, text `#1B281A` (light) |
| Brand mark | symbol+wordmark: "Furrow" + furrows |
| Demo user | Gareth Pryce, Farm manager (one-click) |
| Personas | Farm manager, Operator |
| Build status | complete |

## The problem
Farm managers piece together what happened in each field from operator notes and machine displays. Missed overlaps and idle machines cost fuel and seed.

## How we solve it
A field map with live machine positions and an automatic operations log, so the manager sees coverage, idle time and inputs per field.

## Outcome signals (illustrative demo figures)
- **3.1% vs 8.4%**: Overlap on spraying passes
- **−22%**: Idle engine hours
- **100%**: Field records complete

## Hero workflow
Send a spraying job for Long Acre to a sprayer; it appears on the map, in the machine list and in the Operations log when complete.

## Demo tour
1. Select a moving tractor on the map (`#/map`)
2. Check its fuel and engine hours (`#/machines`)
3. Send a spraying job for Long Acre (`#/plans`)
4. See the new entry in the Operations log (`#/log`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `map` | Field map | map-ops | Fields and machines moving on the simulated clock. |
| `machines` | Machines | telemetry | Live telemetry per machine. |
| `log` | Operations log | records-workspace | Every pass recorded per field. |
| `plans` | Work plans | custom | Assign a job to a machine and operator. |

## Features
- **Field map**: Boundaries, crops and current operations.
- **Machine telemetry**: Location, fuel, speed and engine hours.
- **Operations log**: Every pass with product, rate and area.
- **Work plans**: Send a job to an operator.

## Built for
Arable farms, Contractors, Farm management companies

<!-- notes -->
