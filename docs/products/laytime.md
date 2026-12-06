# No. 080 Laytime

> Estimate the voyage, fix the ship, track the P&L.

| | |
|---|---|
| Industry | Maritime |
| AI | Traditional |
| Shell / composition | workspace-tabs / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#1D2F57`, secondary `#E63946`, background `#F5F6F7`, text `#1A1F28` (light) |
| Brand mark | wordmark: "LAYTIME" |
| Demo user | Sofia Papadakis, Chartering manager (one-click) |
| Personas | Chartering manager |
| Build status | planned |

## The problem
Chartering teams estimate voyages in spreadsheets, then lose track of costs after fixing, so a profitable estimate turns into a loss.

## How we solve it
The estimate becomes the fixture and then the live voyage P&L, so every port cost and delay is compared with what was assumed.

## Outcome signals (illustrative demo figures)
- **10 min vs 1 h**: Estimate time
- **tracked daily**: Voyage P&L variance
- **0**: Demurrage claims missed

## Hero workflow
Raise the freight rate in an estimate until TCE beats the target, fix it, and see the fixture and its P&L appear.

## Demo tour
1. Open the Santos → Qingdao estimate (`#/estimate`)
2. Adjust freight to $28.50/t (`#/estimate`)
3. Fix the voyage (`#/estimate`)
4. Track its P&L (`#/pnl`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `estimate` | Estimate | custom | Voyage estimate calculator. |
| `fixtures` | Fixtures | records-workspace | Fixed voyages. |
| `pnl` | Voyage P&L | custom | Estimate vs actual by line. |
| `laytime` | Laytime | ledger | Laytime and demurrage statements. |

## Features
- **Estimates**: Freight, bunkers, port costs.
- **Fixtures**: Terms agreed per voyage.
- **Voyage P&L**: Estimate vs actual.
- **Laytime**: Time counted and demurrage.

## Built for
Ship owners, Charterers, Commodity traders

<!-- notes -->
