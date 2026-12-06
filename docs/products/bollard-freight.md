# No. 043 Bollard Freight

> Every container, customs file and milestone for your imports.

| | |
|---|---|
| Industry | Logistics & supply chain |
| AI | AI-enhanced: Document checks against shipment data (simulated) |
| Shell / composition | sidebar / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#0F405E`, secondary `#E76F51`, background `#F5F6F7`, text `#1A2328` (light) |
| Brand mark | symbol+wordmark: "Bollard" + bollard |
| Demo user | Ingrid Bakker, Logistics manager (one-click) |
| Personas | Importer, Forwarder |
| Build status | planned |

## The problem
Importers track shipments in email threads with forwarders and brokers. A missing commercial invoice holds a container at port and demurrage runs at $300 a day.

## How we solve it
One shipment record with its containers, document checklist and milestones, so missing paperwork is flagged before the vessel arrives.

## Outcome signals (illustrative demo figures)
- **1 vs 14 per quarter**: Containers held for documents
- **−$41k per quarter**: Demurrage paid
- **−80%**: Status emails to forwarder

## Hero workflow
Upload the missing commercial invoice on shipment BF-7731; the hold clears, customs moves to Filed and the milestone updates.

## Demo tour
1. Open shipment BF-7731 (`#/shipments`)
2. Upload the missing commercial invoice (`#/shipment`)
3. See the customs entry move to Filed (`#/customs`)
4. Check holds this month (`#/overview`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `shipments` | Shipments | records-workspace | All shipments and their status. |
| `shipment` | Shipment file | custom | Containers, documents and milestones. |
| `customs` | Customs | pipeline | Customs entries by stage. |
| `overview` | Overview | analytics | Transit times and holds. |

## Features
- **Shipments**: Origin, destination, mode and parties.
- **Containers**: Seal, weight and last event.
- **Customs documents**: Checklist with uploads (simulated).
- **Milestones**: Booked to delivered, with dates.

## Built for
Importers, Exporters, Freight forwarders

<!-- notes -->
