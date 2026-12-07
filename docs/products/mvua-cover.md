# No. 020 Mvua Cover

> Crop cover that pays when the rain does not come.

| | |
|---|---|
| Industry | Agriculture |
| AI | AI-enhanced: Rainfall estimation per area (simulated) |
| Shell / composition | topnav / story |
| Type style / radius / density | display-heavy / sm / comfortable |
| Palette | primary `#1F6F8B`, secondary `#B5651D`, background `#F5F7F7`, text `#1A2528` (light) |
| Brand mark | symbol+wordmark: "Mvua" + drops |
| Demo user | Grace Njeri, Programme manager (one-click) |
| Personas | Programme manager |
| Build status | complete |

## The problem
Farmers in drought years lose a season's income, and traditional crop insurance needs a field inspection that never reaches remote villages.

## How we solve it
Cover tied to a rainfall index per area: when rainfall stays under the trigger, every enrolled farmer is paid without a claim.

## Outcome signals (illustrative demo figures)
- **5 days vs never**: Payout after trigger
- **4,800**: Farmers covered per area
- **0**: Claims filed by farmers

## Hero workflow
Advance the season clock until Kitui East crosses the trigger, approve the payout run, and see farmers' payouts in Payouts.

## Demo tour
1. Compare areas this season (`#/areas`)
2. Advance the rainfall days for Kitui East (`#/rainfall`)
3. Approve the payout run (`#/payouts`)
4. Check a farmer's policy (`#/farmers`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `areas` | Areas | custom | Rainfall index per area this season. |
| `rainfall` | Rainfall index | telemetry | Daily rainfall against the trigger. |
| `payouts` | Payouts | ledger | Calculated payouts per area and farmer. |
| `farmers` | Enrolled farmers | records-workspace | Policies by farmer. |

## Features
- **Rainfall index**: Daily rainfall per area against the trigger line.
- **Triggers**: Deficit thresholds per growth stage.
- **Payouts**: Calculated per farmer, sent by mobile money (simulated).
- **Enrolment**: Bundled with seed purchase.

## Built for
Insurers and reinsurers, Seed companies, Government programmes

<!-- notes -->
