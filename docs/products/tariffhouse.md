# No. 106 Tariffhouse

> Plans, bills and care for every subscriber.

| | |
|---|---|
| Industry | Telecommunications |
| AI | AI-enhanced: Bill-change explanation (scripted) |
| Shell / composition | sidebar / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#31509A`, secondary `#F28F3B`, background `#F5F5F7`, text `#1A1E28` (light) |
| Brand mark | wordmark: "TARIFFHOUSE" |
| Demo user | Funmi Adebayo, Care agent (one-click) |
| Personas | Care agent |
| Build status | planned |

## The problem
Care agents can't explain a bill spike without opening four systems, so calls run long and customers churn after a surprise charge.

## How we solve it
Each subscriber shows plan, usage and bill lines together, with a bill-shock explanation and plan change applied in one step.

## Outcome signals (illustrative demo figures)
- **4.5 min vs 11**: Average handling time
- **88%**: Bill-shock calls resolved first time
- **−23%**: Churn after plan change

## Hero workflow
Explain a roaming bill spike for a caller, move her to a plan with roaming included, and see next month's estimate drop in Billing.

## Demo tour
1. Open the caller's account (`#/care`)
2. Read the bill explanation (`#/care`)
3. Change her plan (`#/care`)
4. See the new estimate (`#/billing`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `care` | Care desk | custom | Subscriber, usage and bill explanation. |
| `subscribers` | Subscribers | records-workspace | All subscribers. |
| `plans` | Plans | catalogue | Plan catalogue. |
| `billing` | Billing | ledger | Bills and line items. |

## Features
- **Subscribers**: Accounts, lines and usage.
- **Plan catalogue**: Plans and add-ons.
- **Billing**: Bill runs and line items.
- **Care**: Explain a bill, change a plan.

## Built for
Mobile operators, MVNOs, Broadband providers

<!-- notes -->
