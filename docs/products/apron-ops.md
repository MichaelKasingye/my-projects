# No. 076 Apron Ops

> Gates, passengers and bags, in one airport view.

| | |
|---|---|
| Industry | Aviation |
| AI | AI-enhanced: Gate re-allocation suggestion (simulated) |
| Shell / composition | topnav / split-hero |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#00798C`, secondary `#EDAE49`, background `#F5F7F7`, text `#1A2628` (light) |
| Brand mark | symbol+wordmark: "Apron Ops" + apron |
| Demo user | Kemal Aydın, Airport ops controller (one-click) |
| Personas | Ops controller |
| Build status | planned |

## The problem
A late inbound flight cascades into gate conflicts, crowded check-in and lost bags because each team sees only its own system.

## How we solve it
Gates, passenger flow and bags share one operational view, so a delay reallocates gates and alerts baggage before conflicts happen.

## Outcome signals (illustrative demo figures)
- **0 vs 7 per day**: Gate conflicts
- **2.1 vs 5.4**: Mishandled bags per 1,000
- **9 min**: Queue time at security

## Hero workflow
Accept the suggested move of a delayed flight to gate B7; the conflict clears, and baggage gets the new gate.

## Demo tour
1. Spot the gate conflict at B4 (`#/gates`)
2. Move NV 418 to B7 (`#/gates`)
3. See the baggage update (`#/bags`)
4. Read the disruption log (`#/disruptions`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `gates` | Gates | custom | Gate chart with conflicts. |
| `pax` | Passengers | telemetry | Queue lengths at check-in and security. |
| `bags` | Baggage | records-workspace | Bags by flight. |
| `disruptions` | Disruptions | feed | Delays and actions. |

## Features
- **Gate chart**: Flights on stands over time.
- **Passenger flow**: Check-in and security queues.
- **Baggage**: Bags by flight and status.
- **Disruptions**: Delays and their knock-on effects.

## Built for
Airports, Ground handlers, Airline station managers

<!-- notes -->
