# No. 024 Snaglist

> Pin every defect to the drawing it belongs to.

| | |
|---|---|
| Industry | Construction |
| AI | Traditional |
| Shell / composition | icon-rail / split-hero |
| Type style / radius / density | uppercase-labels / sm / comfortable |
| Palette | primary `#B42318`, secondary `#4B5563`, background `#F7F5F5`, text `#281B1A` (light) |
| Brand mark | symbol+wordmark: "Snaglist" + pin-square |
| Demo user | Olusegun Bello, Site manager (one-click) |
| Personas | Site manager, Subcontractor |
| Build status | complete |

## The problem
Snag lists live in spreadsheets with photos on someone's phone. Trades fix the wrong door, and handover slips by weeks.

## How we solve it
Drop a pin on the floor plan, describe the defect, assign the trade and track it to verified, then hand the report to the client.

## Outcome signals (illustrative demo figures)
- **98% vs 71%**: Snags closed before handover
- **−44%**: Return visits per trade
- **10 min vs 2 days**: Report preparation

## Hero workflow
Pin a defect on the Level 2 plan, assign it to the joinery trade, and see it in Snags, under Joinery in Trades and in the Report.

## Demo tour
1. Drop a pin on apartment 2.04 (`#/plan`)
2. Assign it to Joinery (`#/plan`)
3. See the joiner's open list (`#/trades`)
4. Preview the handover report (`#/report`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `plan` | Plan | inspection | Floor plan with pinned defects. |
| `snags` | Snags | records-workspace | All defects with trade and status. |
| `trades` | Trades | custom | Open snags per subcontractor. |
| `report` | Report | custom | Handover report by floor. |

## Features
- **Plan pins**: Defects placed on the drawing.
- **Trade assignment**: Each snag goes to one subcontractor.
- **Status tracking**: Open, fixed, verified.
- **Reports**: Handover report per floor.

## Built for
Main contractors, Developers, Facility managers

<!-- notes -->
