# No. 087 Taperwise

> Plan the block, watch the load, peak on race day.

| | |
|---|---|
| Industry | Fitness & sports |
| AI | AI-enhanced: Load projection from planned workouts (simulated) |
| Shell / composition | sidebar / metrics-led |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#1C6EAC`, secondary `#F25C54`, background `#F5F6F7`, text `#1A2228` (light) |
| Brand mark | symbol+wordmark: "TAPERWISE" + taper |
| Demo user | Coach Daniel Roy, Endurance coach (one-click) |
| Personas | Coach |
| Build status | planned |

## The problem
Coaches plan in spreadsheets and can't see an athlete heading for overtraining until they get injured or sick.

## How we solve it
Planned workouts feed a load model so the coach sees fitness, fatigue and form before and after every change to the plan.

## Outcome signals (illustrative demo figures)
- **24 vs 12**: Athletes per coach
- **in advance**: Overreaching weeks flagged
- **+8 on target**: Race-day form

## Hero workflow
Add a VO2 interval session to Saturday, and watch fatigue rise and race-day form change on the load chart.

## Demo tour
1. Open athlete Mira Jensen (`#/athletes`)
2. Add VO2 intervals to Saturday (`#/calendar`)
3. See the load chart change (`#/load`)
4. Build a new workout (`#/builder`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `athletes` | Athletes | records-workspace | Your athletes and compliance. |
| `calendar` | Calendar | custom | Planned workouts by week. |
| `load` | Load chart | custom | Fitness, fatigue and form. |
| `builder` | Workout builder | builder | Build interval sessions. |

## Features
- **Training calendar**: Planned and completed workouts.
- **Load chart**: Fitness, fatigue and form.
- **Workout builder**: Intervals by zone.
- **Athlete list**: Compliance per athlete.

## Built for
Endurance coaches, Triathlon clubs, National federations

<!-- notes -->
