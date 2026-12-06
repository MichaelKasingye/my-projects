# No. 088 Pulsegrid

> Steps, sleep, heart and energy from your wearable.

| | |
|---|---|
| Industry | Fitness & sports |
| AI | AI-enhanced: Energy score from sleep and stress (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | large-numerals / md / comfortable |
| Palette | primary `#00C2A8`, secondary `#FF9F68`, background `#0E1615`, text `#E8EDEC` (dark) |
| Brand mark | wordmark: "PULSEGRID" |
| Demo user | Nina Petrova, Wearer (one-click) |
| Personas | Wearer |
| Build status | planned |

## The problem
Wearable owners collect months of data but see only today's numbers, so they never spot the slow trend in sleep or resting heart rate.

## How we solve it
Daily data in context of the last weeks, with trends highlighted and a simple energy score built from sleep and stress.

## Outcome signals (illustrative demo figures)
- **64%**: Members viewing weekly trends
- **within 3 days**: Resting HR trend alerts
- **4.6**: Goals met per week

## Hero workflow
Raise the step goal to 10,000, sync a simulated walk, and see the ring and goal streak update.

## Demo tour
1. Read today's energy (`#/today`)
2. Check last night's sleep (`#/sleep`)
3. Raise the step goal (`#/goals`)
4. Sync a walk and see the ring (`#/today`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `today` | Today | custom | Today's rings and numbers. |
| `heart` | Heart | telemetry | Live heart rate. |
| `sleep` | Sleep | custom | Sleep stages by night. |
| `goals` | Goals | records-workspace | Daily goals. |

## Features
- **Today**: Steps, energy and heart rate now.
- **Sleep**: Stages and score per night.
- **Heart**: Resting and live heart rate.
- **Goals**: Daily goals and streaks.

## Built for
Wearable brands, Corporate wellness, Insurers

<!-- notes -->
