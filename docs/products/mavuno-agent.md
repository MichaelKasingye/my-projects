# No. 019 Mavuno Agent

> Inputs on credit, enrolled at the farm gate.

| | |
|---|---|
| Industry | Agriculture |
| AI | AI-enhanced: Credit-limit suggestion from farm profile (scripted) |
| Shell / composition | mobile-frame / consumer-app |
| Type style / radius / density | standard / md / comfortable |
| Palette | primary `#8A4B1F`, secondary `#2F7D4F`, background `#F7F6F5`, text `#28201A` (light) |
| Brand mark | symbol+wordmark: "Mavuno" + sprout |
| Demo user | Brian Otieno, Field agent, Kakamega (one-click) |
| Personas | Field agent |
| Build status | complete |

## The problem
Smallholder farmers cannot get seed and fertiliser on credit because lenders have no data on them, and agents still enrol farmers on paper forms.

## How we solve it
Agents enrol farmers on a phone, the app suggests a package the farmer can afford and repayments are tracked through simulated mobile money.

## Outcome signals (illustrative demo figures)
- **6 min vs 2 days**: Enrolment time
- **92%**: Repayment rate
- **+38%**: Yield on enrolled plots

## Hero workflow
Enrol a new farmer, choose the 1-acre maize package, and see the farmer in Farmers and the first instalment in Repayments.

## Demo tour
1. Check today's visits (`#/today`)
2. Enrol Wanjiku Mwangi (`#/enrol`)
3. Choose a package she can afford (`#/enrol`)
4. See her first instalment due (`#/repayments`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `today` | Today | custom | Agent's visits and deliveries. |
| `enrol` | Enrol farmer | custom | Step-by-step enrolment. |
| `farmers` | Farmers | records-workspace | Enrolled farmers and their packages. |
| `repayments` | Repayments | ledger | Instalments by farmer (KES). |

## Features
- **Farmer enrolment**: ID-free profile, plot size and GPS point.
- **Package builder**: Seed, fertiliser and advice sized to the plot.
- **Repayment tracker**: Instalments paid by mobile money (simulated).
- **Agent day plan**: Visits and deliveries for today.

## Built for
Agri-lenders, Input distributors, Farmer cooperatives

<!-- notes -->
