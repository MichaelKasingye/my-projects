# No. 079 Trimline

> The right speed for every voyage, in fuel and in CO₂.

| | |
|---|---|
| Industry | Maritime |
| AI | AI-enhanced: Fuel curve from noon reports (simulated); Weather routing (simulated) |
| Shell / composition | icon-rail / product-shot |
| Type style / radius / density | large-numerals / sm / comfortable |
| Palette | primary `#08838B`, secondary `#FF5A5F`, background `#F5F7F7`, text `#1A2728` (light) |
| Brand mark | symbol+wordmark: "Trimline" + trim |
| Demo user | Anders Holm, Fleet operator (one-click) |
| Personas | Operator |
| Build status | planned |

## The problem
Ships race at full speed to wait at anchor for days, burning fuel and emitting CO₂ for nothing.

## How we solve it
Each voyage shows the fuel and emissions for every speed against the berth time, so the master sails at the speed that arrives just in time.

## Outcome signals (illustrative demo figures)
- **−6.2%**: Fuel per voyage
- **−128 t**: CO₂ per voyage
- **−31 h**: Anchorage waiting

## Hero workflow
Slow MV Kestrel Bay to 11.5 knots, see fuel and CO₂ drop while still meeting berth time, and send the instruction to the master.

## Demo tour
1. Open voyage KB-2207 (`#/voyages`)
2. Drag speed to 11.5 knots (`#/optimise`)
3. Send the instruction (`#/optimise`)
4. See fleet emissions update (`#/emissions`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `voyages` | Voyages | records-workspace | Active voyages. |
| `optimise` | Optimise | custom | Speed slider with fuel and CO₂. |
| `emissions` | Emissions | analytics | Fleet emissions and intensity. |
| `instructions` | Instructions | feed | Speed instructions sent. |

## Features
- **Speed vs fuel**: Curve for this ship and draught.
- **Arrival window**: Berth time and waiting.
- **Emissions**: CO₂ and intensity rating.
- **Instructions**: Send speed to the master.

## Built for
Ship operators, Charterers, Ship managers

<!-- notes -->
