# No. 055 Forecourt DMS

> Inventory, deals and service for the dealership.

| | |
|---|---|
| Industry | Automotive |
| AI | Traditional |
| Shell / composition | workspace-tabs / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#283D3B`, secondary `#C44536`, background `#F5F7F7`, text `#1D2524` (light) |
| Brand mark | monogram: "FC" |
| Demo user | Natalia Ivanova, Sales manager (one-click) |
| Personas | Sales manager, Service advisor |
| Build status | planned |

## The problem
Dealers work deals on paper worksheets and calculators, and the service lane cannot see which customers are in-market for a new car.

## How we solve it
Inventory, deal structuring and service visits share one customer record, so a service customer with an ageing car can be shown a deal.

## Outcome signals (illustrative demo figures)
- **14 min vs 45**: Deal desk time
- **23 per month**: Service-to-sales leads
- **41 vs 58**: Days in stock

## Hero workflow
Structure a 60-month deal on a stock SUV, send it to the customer and see the deal in the pipeline and the car marked Pending.

## Demo tour
1. Find stock SUV F2219 (`#/inventory`)
2. Pick a 60-month term (`#/desk`)
3. Save the deal (`#/desk`)
4. Move it to Signed (`#/deals`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `inventory` | Inventory | records-workspace | Vehicles in stock. |
| `desk` | Deal desk | custom | Payment grid by term and down payment. |
| `service` | Service lane | scheduler | Today's service appointments. |
| `deals` | Deals | pipeline | Deals by stage. |

## Features
- **Inventory**: Stock with days in stock and cost.
- **Deal desk**: Payments across terms and down payments (simulated).
- **Service lane**: Check-in and advisor queue.
- **Customers**: Vehicles, visits and deals.

## Built for
Franchise dealers, Used-car dealers, Dealer groups

<!-- notes -->
