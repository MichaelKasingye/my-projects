# No. 062 Assetweave

> Connect every sensor, document and work order to the asset it belongs to.

| | |
|---|---|
| Industry | Oil & gas |
| AI | AI-enhanced: Tag-to-asset matching suggestions (simulated) |
| Shell / composition | workspace-tabs / enterprise |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#2D6A44`, secondary `#D68C45`, background `#F5F7F6`, text `#1A281F` (light) |
| Brand mark | symbol+wordmark: "Assetweave" + weave |
| Demo user | Leah Goldberg, Reliability engineer (one-click) |
| Personas | Reliability engineer |
| Build status | planned |

## The problem
Engineers hunting for why a pump tripped search five systems: historian, maintenance, documents, P&IDs and email. It takes a day.

## How we solve it
Every tag, document and work order is linked to its asset, so one search opens the pump with its trend, last work order and datasheet.

## Outcome signals (illustrative demo figures)
- **4 min vs 1 day**: Time to assemble asset context
- **96%**: Tags linked to assets
- **1 vs 5**: Systems searched

## Hero workflow
Confirm three suggested tag links for pump P-2201; the tags appear under the pump in Explorer and coverage rises.

## Demo tour
1. Open pump P-2201 in Explorer (`#/explorer`)
2. Confirm suggested tag links (`#/matching`)
3. See the pump's new time series (`#/series`)
4. Check coverage in Data quality (`#/quality`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `explorer` | Explorer | custom | Asset hierarchy with linked data. |
| `series` | Time series | telemetry | Sensor data for the selected asset. |
| `matching` | Matching | records-workspace | Suggested tag-to-asset links. |
| `quality` | Data quality | analytics | Coverage of linked data. |

## Features
- **Asset hierarchy**: Site, system, equipment.
- **Time series**: Sensor data per asset.
- **Relationships**: Documents and work orders linked.
- **Matching**: Suggested links to confirm.

## Built for
Oil and gas operators, Utilities, Manufacturers

<!-- notes -->
