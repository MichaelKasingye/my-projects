# No. 045 Tachyline

> Vehicles, drivers and safety events, live.

| | |
|---|---|
| Industry | Logistics & supply chain |
| AI | AI-enhanced: Event classification (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | large-numerals / none / compact |
| Palette | primary `#5DD39E`, secondary `#F4D35E`, background `#0E1612`, text `#E8EDEB` (dark) |
| Brand mark | symbol+wordmark: "tachyline" + tacho |
| Demo user | Dmitri Volkov, Fleet safety manager (one-click) |
| Personas | Fleet manager |
| Build status | planned |

## The problem
Fleet managers learn about harsh braking from insurance claims, and drivers run out of legal hours mid-route because nobody saw it coming.

## How we solve it
Live vehicle telemetry with safety events flagged for coaching and hours-of-service countdowns before drivers hit their limits.

## Outcome signals (illustrative demo figures)
- **2.1 vs 5.8**: Harsh events per 1,000 km
- **0 vs 6 per month**: Hours violations
- **−17%**: Idle fuel

## Hero workflow
Review a harsh-braking event, assign coaching to the driver, and see the session in Coaching and the event marked Coached.

## Demo tour
1. Watch live telemetry (`#/fleet`)
2. Review a harsh braking event (`#/safety`)
3. Assign coaching (`#/safety`)
4. Check drivers near their limit (`#/hours`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `fleet` | Fleet | telemetry | Live speed and fuel per vehicle. |
| `safety` | Safety | records-workspace | Safety events to review. |
| `hours` | Hours | custom | Drive time remaining per driver. |
| `coaching` | Coaching | pipeline | Coaching sessions by stage. |

## Features
- **Live fleet**: Speed, location and engine state.
- **Safety events**: Harsh braking, speeding, phone use.
- **Coaching**: Assign and track coaching sessions.
- **Hours of service**: Drive time left per driver.

## Built for
Trucking fleets, Field service fleets, Bus operators

<!-- notes -->
