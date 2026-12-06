# No. 063 Tallyrock

> Production volumes to owner payments, reconciled.

| | |
|---|---|
| Industry | Oil & gas |
| AI | Traditional |
| Shell / composition | sidebar / editorial |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#344E41`, secondary `#BC6C25`, background `#F5F7F6`, text `#1D2521` (light) |
| Brand mark | symbol+wordmark: "Tallyrock" + tally |
| Demo user | Brenda Okafor, Revenue accountant (one-click) |
| Personas | Revenue accountant |
| Build status | planned |

## The problem
Revenue accountants rebuild owner distributions in spreadsheets every month, and a decimal error in one lease underpays hundreds of owners.

## How we solve it
Volumes flow from wells to leases to owners with interests applied automatically, and every payment traces back to the barrel.

## Outcome signals (illustrative demo figures)
- **3 days vs 9**: Monthly close
- **0 vs 18**: Owner payment errors
- **4,212**: Statements generated

## Hero workflow
Correct a misallocated volume on the Hollis 3H well, rerun distribution, and see owner amounts and the close task update.

## Demo tour
1. Find the flagged Hollis 3H volume (`#/volumes`)
2. Correct it (`#/volumes`)
3. Rerun distribution (`#/distribution`)
4. Mark the task done (`#/close`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `volumes` | Volumes | records-workspace | Monthly volumes by well. |
| `leases` | Leases | records-workspace | Leases and owner interests. |
| `distribution` | Distribution | custom | Revenue split for a lease. |
| `close` | Month close | pipeline | Close tasks by stage. |

## Features
- **Volumes**: Oil, gas and water by well.
- **Leases**: Owners and decimal interests.
- **Distribution**: Revenue split by owner.
- **Statements**: Owner statements per month.

## Built for
Independent operators, Royalty companies, Accounting firms

<!-- notes -->
