# No. 056 Odolog

> The story of a car, from its VIN.

| | |
|---|---|
| Industry | Automotive |
| AI | AI-enhanced: Odometer inconsistency detection (simulated) |
| Shell / composition | topnav / story |
| Type style / radius / density | display-heavy / sm / comfortable |
| Palette | primary `#0B6499`, secondary `#E36414`, background `#F5F6F7`, text `#1A2328` (light) |
| Brand mark | symbol+wordmark: "Odolog" + odo |
| Demo user | Liam O'Connor, Buyer (one-click) |
| Personas | Buyer, Dealer |
| Build status | planned |

## The problem
Used-car buyers can't tell if the odometer was rolled back or the car was in a flood, and find out after paying.

## How we solve it
Enter a VIN and get a timeline of owners, accidents, services and odometer readings, with any inconsistencies flagged.

## Outcome signals (illustrative demo figures)
- **100% of seeded cases**: Odometer rollbacks flagged
- **6 s**: Report time
- **1 in 7**: Buyers walking away from bad cars

## Hero workflow
Run a report for a VIN, find the odometer rollback in the chart, and see the report saved in My reports with a flag.

## Demo tour
1. Run VIN 1HGBH41JXMN109186 (`#/lookup`)
2. Read the history timeline (`#/report`)
3. Spot the odometer rollback (`#/odometer`)
4. Find the saved report (`#/reports`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `lookup` | VIN lookup | custom | Enter a VIN to run a report. |
| `report` | Report | custom | History timeline and flags. |
| `odometer` | Odometer | custom | Readings over time. |
| `reports` | My reports | records-workspace | Reports you ran. |

## Features
- **VIN decode**: Make, model, engine, plant.
- **Timeline**: Owners, services and events in order.
- **Odometer check**: Readings plotted with anomalies.
- **Title flags**: Salvage, flood, lemon.

## Built for
Car buyers, Dealers, Lenders

<!-- notes -->
