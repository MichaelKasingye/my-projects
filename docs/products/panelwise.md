# No. 015 Panelwise

> From photos to a repair estimate in minutes.

| | |
|---|---|
| Industry | Insurance |
| AI | AI-first: Damage detection per panel (simulated); Repair vs replace suggestion (simulated); Estimate drafting |
| Shell / composition | topnav / product-shot |
| Type style / radius / density | display-heavy / sm / comfortable |
| Palette | primary `#B7791F`, secondary `#1F2933`, background `#F7F6F5`, text `#28221A` (light) |
| Brand mark | symbol+wordmark: "Panelwise" + panel |
| Demo user | Ruth Abebe, Motor adjuster (one-click) |
| Personas | Adjuster |
| Build status | complete |

## The problem
Motor claims wait three to five days for an appraiser to inspect a car with a dented door. Customers are without a car and the insurer pays for rentals.

## How we solve it
Panelwise reads the customer's photos, marks each damaged panel with a repair-or-replace call and drafts an estimate the adjuster approves.

## Outcome signals (illustrative demo figures)
- **12 min vs 4 days**: Photo to estimate
- **78%**: Estimates approved unchanged
- **−2.6**: Rental days per claim

## Hero workflow
Run the assessment on claim MC-2087, switch the rear door to Replace, approve the estimate and see the claim move to Approved.

## Demo tour
1. Open claim MC-2087 (`#/queue`)
2. Run the photo assessment (`#/assess`)
3. Change the rear door to Replace (`#/estimate`)
4. Approve and check cycle time (`#/performance`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `queue` | Claims queue | records-workspace | Incoming motor claims with photos. |
| `assess` | Assessment | custom | Vehicle outline with detected damage per panel. |
| `estimate` | Estimate | custom | Parts, labour and paint, line by line. |
| `performance` | Performance | analytics | Cycle time and approval rates. |

## Features
- **Guided photo capture**: Eight angles with framing hints.
- **Panel map**: Damage marked on a vehicle outline with severity.
- **Estimate builder**: Parts, labour and paint calculated per panel.
- **Adjuster review**: Accept, change or send for physical inspection.

## Built for
Motor insurers, Fleet operators, Body-shop networks

<!-- notes -->
