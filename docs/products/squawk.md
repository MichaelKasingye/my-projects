# No. 073 Squawk

> Every flight in the sky, and when it will land.

| | |
|---|---|
| Industry | Aviation |
| AI | AI-enhanced: Landing time prediction (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | large-numerals / sm / compact |
| Palette | primary `#FFD166`, secondary `#118AB2`, background `#16130E`, text `#EDECE8` (dark) |
| Brand mark | wordmark: "squawk" |
| Demo user | Yusuf Ali, Traveller (one-click) |
| Personas | Traveller |
| Build status | planned |

## The problem
People meeting a flight refresh airline sites that show the scheduled time, not the real one, and wait an hour at arrivals.

## How we solve it
Live positions with predicted landing time and airport boards that update as flights move.

## Outcome signals (illustrative demo figures)
- **±4 min**: Arrival prediction error
- **1,200 live**: Flights tracked
- **every 5 s**: Board refresh

## Hero workflow
Track flight NV 418 from the board, set an arrival alert, and see it in My alerts with its predicted landing time.

## Demo tour
1. Watch flights on the live map (`#/live`)
2. Find NV 418 on the board (`#/board`)
3. Set an arrival alert (`#/flight`)
4. See it in My alerts (`#/alerts`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `live` | Live map | map-ops | Flights on the simulated clock. |
| `board` | Airport board | custom | Arrivals and departures. |
| `flight` | Flight | custom | Detail for the selected flight. |
| `alerts` | My alerts | records-workspace | Flights you are tracking. |

## Features
- **Live map**: Flights moving on a map.
- **Airport boards**: Arrivals and departures.
- **Flight detail**: Altitude, speed and route.
- **Alerts**: Gate and delay notifications.

## Built for
Travellers, Airports, Ground handlers

<!-- notes -->
