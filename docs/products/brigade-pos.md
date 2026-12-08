# No. 037 Brigade POS

> Table service from the floor to the pass.

| | |
|---|---|
| Industry | Restaurants & food services |
| AI | Traditional |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | large-numerals / sm / compact |
| Palette | primary `#F26B38`, secondary `#9BC1BC`, background `#16100E`, text `#EDE9E8` (dark) |
| Brand mark | wordmark: "BRIGADE" |
| Demo user | Marisol Vega, Server (one-click) |
| Personas | Server, Kitchen |
| Build status | complete |

## The problem
Servers write orders on pads, walk them to the kitchen and re-key them at a terminal. Courses fire at the wrong time and mains die under the lamp.

## How we solve it
Orders are entered at the table by course and fired to the right station, and the kitchen display shows ticket times so the pass stays in control.

## Outcome signals (illustrative demo figures)
- **14 min vs 22**: Ticket time, mains
- **−61%**: Re-fired dishes
- **2.6 vs 2.1**: Table turns, Friday

## Hero workflow
Seat table 12, enter two mains, fire the course, and watch the ticket appear on the kitchen display and bump when ready.

## Demo tour
1. Open table 12 on the floor (`#/floor`)
2. Add two mains and fire (`#/order`)
3. Bump the ticket in the kitchen (`#/kitchen`)
4. See covers in Sales (`#/sales`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `floor` | Floor | custom | Table map with status. |
| `order` | Order | custom | Enter an order by course. |
| `kitchen` | Kitchen display | custom | Tickets by station. |
| `sales` | Sales | analytics | Covers and takings tonight. |

## Features
- **Table map**: Covers, status and time seated.
- **Order by course**: Hold and fire per course.
- **Kitchen display**: Tickets by station with timers.
- **Close out**: Split checks and tips (simulated).

## Built for
Full-service restaurants, Bistros, Hotel restaurants

<!-- notes -->
