# No. 049 Kerb

> A ride, a fair price, a driver on the way.

| | |
|---|---|
| Industry | Transportation & mobility |
| AI | AI-enhanced: Matching and ETA (simulated) |
| Shell / composition | mobile-frame / consumer-app |
| Type style / radius / density | tight-headlines / md / comfortable |
| Palette | primary `#1A1A1A`, secondary `#2EC4B6`, background `#F6F6F6`, text `#212121` (light) |
| Brand mark | wordmark: "kerb" |
| Demo user | Sara Lindqvist, Rider (one-click) |
| Personas | Rider, Driver |
| Build status | planned |

## The problem
People waiting at the kerb do not know when a car will come or what it will cost, and drivers circle looking for riders.

## How we solve it
Upfront fares and live matching show the driver approaching on the map, with the trip and receipt in one flow.

## Outcome signals (illustrative demo figures)
- **4 min**: Wait to pickup
- **0**: Fare surprises
- **−21%**: Driver idle time

## Hero workflow
Request a ride to the station, get matched, complete the trip and see the receipt in Trips.

## Demo tour
1. Choose the Central Station (`#/ride`)
2. Request a Standard ride (`#/ride`)
3. Follow the trip to drop-off (`#/trip`)
4. Find the receipt (`#/trips`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `ride` | Ride | custom | Pick a destination and see fares. |
| `trip` | Trip | custom | Driver approaching and trip progress. |
| `trips` | Trips | records-workspace | Past trips and receipts. |
| `driver` | Driver mode | custom | Accept requests as a driver. |

## Features
- **Upfront fare**: Price shown before you book.
- **Matching**: Nearest suitable driver.
- **Live trip**: Driver and route on the map.
- **Receipts**: Every trip with route and fare.

## Built for
Ride-hailing operators, Taxi cooperatives, Corporate travel

<!-- notes -->
