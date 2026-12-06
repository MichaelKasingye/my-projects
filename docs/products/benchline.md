# No. 065 Benchline

> Pit phases, schedule and haulage, planned together.

| | |
|---|---|
| Industry | Mining |
| AI | Traditional |
| Shell / composition | sidebar / metrics-led |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#8C421F`, secondary `#C2A83E`, background `#F7F6F5`, text `#281F1A` (light) |
| Brand mark | symbol+wordmark: "BENCHLINE" + benches |
| Demo user | Pedro Alves, Senior mine planner (one-click) |
| Personas | Mine planner |
| Build status | planned |

## The problem
Planners schedule pit phases in one tool and size the truck fleet in a spreadsheet, so plans promise tonnes the fleet cannot haul.

## How we solve it
Phases, schedule and haulage are planned together, so moving a phase immediately shows if the trucks can keep up.

## Outcome signals (illustrative demo figures)
- **12 vs 2**: Plan iterations per week
- **before approval**: Haulage shortfalls caught
- **±3%**: Strip ratio variance

## Hero workflow
Pull Phase 3 forward one quarter, see the haulage shortfall appear, add two trucks and save the scenario.

## Demo tour
1. Read the pit phases (`#/phases`)
2. Pull Phase 3 forward a quarter (`#/schedule`)
3. See the haulage shortfall (`#/haulage`)
4. Save the scenario (`#/scenarios`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `phases` | Phases | custom | Pit phases on a section. |
| `schedule` | Schedule | custom | Tonnes by quarter per phase. |
| `haulage` | Haulage | analytics | Truck hours needed vs available. |
| `scenarios` | Scenarios | records-workspace | Saved plan scenarios. |

## Features
- **Pit phases**: Phase shells with tonnes and grade.
- **Schedule**: Tonnes by period and destination.
- **Haulage**: Truck hours needed vs available.
- **Scenarios**: Compare plans side by side.

## Built for
Open-pit mines, Mining engineers, Consultants

<!-- notes -->
