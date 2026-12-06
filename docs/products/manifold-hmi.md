# No. 061 Manifold

> Plant schematic, live tags and alarms the operator can trust.

| | |
|---|---|
| Industry | Oil & gas |
| AI | Traditional |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | large-numerals / none / compact |
| Palette | primary `#7FBCE6`, secondary `#FF9F1C`, background `#0E1316`, text `#E8EBED` (dark) |
| Brand mark | wordmark: "MANIFOLD" |
| Demo user | Arjun Pillai, Panel operator (one-click) |
| Personas | Operator |
| Build status | planned |

## The problem
Control room operators face hundreds of alarms per shift on cluttered screens and miss the one that matters.

## How we solve it
A calm schematic in greys where only abnormal values get colour, with prioritised alarms and one-click trends.

## Outcome signals (illustrative demo figures)
- **6 vs 42**: Alarms per operator hour
- **14 s**: Time to acknowledge priority 1
- **1 vs 5**: Screens to diagnose

## Hero workflow
Acknowledge the high-level alarm on separator V-101, open the valve to bring the level down, and watch the trend recover.

## Demo tour
1. See V-101 level rising (`#/schematic`)
2. Acknowledge the high-level alarm (`#/alarms`)
3. Open LV-101 to 70% (`#/schematic`)
4. Watch the level trend recover (`#/trends`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `schematic` | Schematic | custom | Separator train with live values. |
| `alarms` | Alarms | records-workspace | Active alarms by priority. |
| `trends` | Trends | telemetry | Tag trends. |
| `tags` | Tags | records-workspace | Tag browser. |

## Features
- **Schematic**: Vessels, pumps and valves with live values.
- **Alarms**: Prioritised, with acknowledge and shelve.
- **Trends**: Any tag over the last hour.
- **Tag browser**: Search tags by unit.

## Built for
Gas processing plants, Refineries, Pipeline operators

<!-- notes -->
