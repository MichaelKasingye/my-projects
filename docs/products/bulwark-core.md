# No. 013 Bulwark Core

> Policy, billing and claims for P&C carriers, on one record.

| | |
|---|---|
| Industry | Insurance |
| AI | Traditional |
| Shell / composition | workspace-tabs / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#1F3A5F`, secondary `#B08D57`, background `#F5F6F7`, text `#1A2028` (light) |
| Brand mark | monogram: "BC" |
| Demo user | Marcus Feld, Underwriter (one-click) |
| Personas | Underwriter, Claims adjuster, Billing clerk |
| Build status | complete |

## The problem
Carriers run policy, billing and claims on separate systems, so an adjuster cannot see that a policy lapsed for non-payment until after paying a claim.

## How we solve it
One account record where policy terms, invoices and open claims are visible together, with checks that stop payments on lapsed cover.

## Outcome signals (illustrative demo figures)
- **0 vs 23 per quarter**: Claims paid on lapsed policies
- **1 day vs 6**: Endorsement turnaround
- **1 vs 4**: Screens per task

## Hero workflow
Add a vehicle by endorsement, see the premium recalculate, and find the new installment in Billing and on the account.

## Demo tour
1. Open the Hartwell Logistics account (`#/accounts`)
2. Endorse a new vehicle onto the policy (`#/policy`)
3. See the new installment in Billing (`#/billing`)
4. Check a claim's coverage status (`#/claims`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `accounts` | Accounts | records-workspace | Insured accounts and their policies. |
| `policy` | Policy admin | custom | Policy terms and endorsements with premium recalculation. |
| `billing` | Billing | ledger | Invoices, installments and delinquency. Billing clerks record payments. |
| `claims` | Claims centre | records-workspace | Claims with a coverage check against the policy term and payment status. |
| `desk` | Underwriting desk | analytics | Premium, loss ratio and open work. |

## Features
- **Account view**: Policies, billing and claims for one insured.
- **Endorsements**: Change cover mid-term with premium recalculated.
- **Billing plans**: Installments, delinquencies and cancellations.
- **Claims centre**: FNOL, reserves, payments and coverage checks.

## Built for
Regional P&C carriers, Mutual insurers, Specialty commercial lines

<!-- notes -->
