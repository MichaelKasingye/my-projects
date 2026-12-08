# No. 028 Tenantry

> Units, tenants, rent and repairs for residential managers.

| | |
|---|---|
| Industry | Real estate |
| AI | Traditional |
| Shell / composition | sidebar / metrics-led |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#2C6E63`, secondary `#9C6644`, background `#F5F7F7`, text `#1A2826` (light) |
| Brand mark | monogram: "Tn" |
| Demo user | Tomasz Wiśniewski, Property manager (one-click) |
| Personas | Property manager |
| Build status | complete |

## The problem
Property managers chase rent in one system and repairs in another, so a tenant withholding rent over a leak shows up as just a late payment.

## How we solve it
Each unit shows its tenant, rent status and open repairs together, with maintenance requests dispatched to vendors and tracked to closed.

## Outcome signals (illustrative demo figures)
- **2.3 vs 6.8**: Days to close a repair
- **96%**: Rent collected by the 5th
- **−9**: Vacancy days per turn

## Hero workflow
Dispatch a leak request to a plumber, close it, and see the unit's red badge clear in Units and the work-order count drop in Portfolio.

## Demo tour
1. Find the unit with a red badge (`#/units`)
2. Assign the leak to a plumber (`#/maintenance`)
3. Move it to Closed (`#/maintenance`)
4. Check open work orders (`#/portfolio`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `portfolio` | Portfolio | analytics | Occupancy, collections and open work orders. |
| `units` | Units | custom | Building stack view of every unit. |
| `rent` | Rent roll | ledger | Charges and payments this month. |
| `maintenance` | Maintenance | pipeline | Requests from new to closed. |

## Features
- **Rent roll**: Charges, payments and balances per unit.
- **Maintenance**: Requests with priority, vendor and cost.
- **Tenants**: Tenant, rent status and open repairs per unit.
- **Vacancies**: Units coming up and days vacant.

## Built for
Residential property managers, Housing associations, Build-to-rent operators

<!-- notes -->
