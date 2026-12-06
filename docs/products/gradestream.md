# No. 066 Gradestream

> Grade measured in every bucket, before it goes to the wrong place.

| | |
|---|---|
| Industry | Mining |
| AI | AI-first: Grade estimation from sensor signal (simulated); Routing decision (simulated) |
| Shell / composition | icon-rail / split-hero |
| Type style / radius / density | large-numerals / sm / compact |
| Palette | primary `#9C7A00`, secondary `#3D405B`, background `#F7F7F5`, text `#28251A` (light) |
| Brand mark | symbol+wordmark: "Gradestream" + stream |
| Demo user | Isabel Fuentes, Grade control geologist (one-click) |
| Personas | Grade controller |
| Build status | planned |

## The problem
Mines send ore to the waste dump and waste to the mill because grade is estimated from blast-hole samples, not measured as it is dug.

## How we solve it
Sensors on the shovel read grade per bucket, and each truck is routed to mill, stockpile or waste from what it actually carries.

## Outcome signals (illustrative demo figures)
- **+7.8%**: Ore recovered from waste
- **−12%**: Dilution to mill
- **per truck, live**: Routing decisions

## Hero workflow
Override a marginal load from waste to stockpile, and see recovered copper rise in Reconciliation and the load relabelled.

## Demo tour
1. Watch bucket grades arrive (`#/live`)
2. Find the marginal truck (`#/routing`)
3. Override it to stockpile (`#/routing`)
4. See recovered metal (`#/recon`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `live` | Live shovel | telemetry | Bucket grade stream. |
| `routing` | Routing | custom | Trucks and their destination decisions. |
| `loads` | Loads | records-workspace | Every truck load with grade. |
| `recon` | Reconciliation | analytics | Measured vs planned grade. |

## Features
- **Bucket grade**: Grade per bucket as it is loaded.
- **Truck routing**: Mill, stockpile or waste by load.
- **Shovel telemetry**: Sensor health and throughput.
- **Reconciliation**: Measured vs planned grade.

## Built for
Copper and nickel mines, Zinc operations, Mine operators

<!-- notes -->
