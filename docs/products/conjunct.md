# No. 069 Conjunct

> Every close approach, ranked by what it means for your fleet.

| | |
|---|---|
| Industry | Space technology |
| AI | AI-first: Collision probability estimation (simulated); Manoeuvre recommendation (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | uppercase-labels / none / compact |
| Palette | primary `#FF6B6B`, secondary `#4ECDC4`, background `#160E0E`, text `#EDE8E8` (dark) |
| Brand mark | symbol+wordmark: "CONJUNCT" + conj |
| Demo user | Ewa Zielinska, Flight dynamics lead (one-click) |
| Personas | Flight dynamics |
| Build status | planned |

## The problem
Satellite operators receive dozens of conjunction warnings a week and can't tell which need a manoeuvre, so they either waste fuel or take risks.

## How we solve it
Each approach gets a collision probability, a plot of the encounter and a recommended action, so the team decides in minutes.

## Outcome signals (illustrative demo figures)
- **3 vs 41 per week**: Alerts needing a decision
- **68%**: Manoeuvres avoided
- **12 min vs 6 h**: Decision time

## Hero workflow
Open the high-risk alert for SAT-ORION-3, plan a 0.12 m/s manoeuvre, and see probability drop and the decision recorded.

## Demo tour
1. Open the red alert (`#/alerts`)
2. Read the encounter geometry (`#/encounter`)
3. Plan a small manoeuvre (`#/encounter`)
4. See the decision recorded (`#/decisions`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `alerts` | Alerts | records-workspace | Conjunction alerts by risk. |
| `encounter` | Encounter | custom | Closest approach geometry. |
| `catalogue` | Catalogue | records-workspace | Tracked objects. |
| `decisions` | Decisions | pipeline | Decisions by stage. |

## Features
- **Object catalogue**: Satellites and debris with orbits.
- **Conjunction alerts**: Time, miss distance and probability.
- **Encounter plot**: Relative geometry at closest approach.
- **Decisions**: Accept risk or plan a manoeuvre.

## Built for
Satellite operators, Space agencies, Insurers

<!-- notes -->
