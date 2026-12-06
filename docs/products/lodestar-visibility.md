# No. 044 Lodestar

> Where every shipment is, and when it will really arrive.

| | |
|---|---|
| Industry | Logistics & supply chain |
| AI | AI-first: Predicted ETA (simulated); Exception detection (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | uppercase-labels / sm / compact |
| Palette | primary `#126D75`, secondary `#F18F01`, background `#F5F7F7`, text `#1A2728` (light) |
| Brand mark | symbol+wordmark: "LODESTAR" + star4 |
| Demo user | Rafael Costa, Transport planner (one-click) |
| Personas | Shipper |
| Build status | planned |

## The problem
Shippers learn a truck is late when the warehouse calls, and ocean ETAs from carriers are off by days, so dock teams and customers are caught out.

## How we solve it
Live positions across modes with predicted ETAs and exceptions raised as soon as a shipment drifts, so customers are told before they ask.

## Outcome signals (illustrative demo figures)
- **±2.4 h vs ±19 h**: ETA accuracy
- **83%**: Exceptions caught early
- **−90%**: Check calls

## Hero workflow
Resolve a late-truck exception by notifying the consignee with the new ETA; the shipment and the exception list update.

## Demo tour
1. Select a delayed truck on the map (`#/map`)
2. Open its exception (`#/exceptions`)
3. Notify the consignee of the new ETA (`#/exceptions`)
4. See carrier performance (`#/performance`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `map` | Map | map-ops | Shipments moving on the simulated clock. |
| `shipments` | Shipments | records-workspace | All shipments with predicted ETA. |
| `exceptions` | Exceptions | custom | Open exceptions to resolve. |
| `performance` | Performance | analytics | Carrier on-time and ETA accuracy. |

## Features
- **Live map**: Road, rail and ocean positions.
- **Predicted ETA**: Compared with the carrier's promise.
- **Exceptions**: Late, dwell, temperature, route deviation.
- **Customer updates**: Notify the consignee in one click.

## Built for
Manufacturers, Retailers, 3PLs

<!-- notes -->
