# No. 054 Liftbay

> Estimates customers approve from their phone.

| | |
|---|---|
| Industry | Automotive |
| AI | AI-enhanced: Recommended services from mileage (scripted) |
| Shell / composition | sidebar / split-hero |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#C1121F`, secondary `#003049`, background `#F7F5F5`, text `#281A1B` (light) |
| Brand mark | symbol+wordmark: "Liftbay" + lift |
| Demo user | Ahmed Rahimi, Service advisor (one-click) |
| Personas | Service advisor, Customer |
| Build status | planned |

## The problem
Service advisors spend the day phoning customers for approval while cars sit on lifts. Unapproved work blocks bays and techs wait.

## How we solve it
Estimates are sent as a link with photos and line items; customers approve item by item and the repair order updates instantly.

## Outcome signals (illustrative demo figures)
- **22 min vs 3 h**: Approval turnaround
- **+$186**: Average approved ticket
- **−31%**: Bay idle time

## Hero workflow
Send the brake estimate to the customer, approve two of three lines in the customer view, and see the repair order and bay update.

## Demo tour
1. Open bay 3 on the board (`#/bays`)
2. Send estimate E-3307 to the customer (`#/estimates`)
3. Approve two lines as the customer (`#/approve`)
4. Move the repair order to In progress (`#/orders`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `bays` | Bay board | custom | Cars by bay and status. |
| `estimates` | Estimates | records-workspace | Estimates awaiting approval. |
| `approve` | Customer view | custom | What the customer sees on their phone. |
| `orders` | Repair orders | pipeline | Repair orders by stage. |

## Features
- **Estimates**: Parts, labour and fees.
- **Digital approvals**: Customer approves per line.
- **Repair orders**: Bay, tech and status.
- **Bay board**: Which car is where.

## Built for
Independent garages, Tyre and service centres, Fleet workshops

<!-- notes -->
