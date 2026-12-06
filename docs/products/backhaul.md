# No. 107 Backhaul

> Topology, alarms and KPIs for the network operations centre.

| | |
|---|---|
| Industry | Telecommunications |
| AI | AI-enhanced: Alarm correlation (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | uppercase-labels / none / compact |
| Palette | primary `#3DDC97`, secondary `#FF6F59`, background `#0E1612`, text `#E8EDEB` (dark) |
| Brand mark | symbol+wordmark: "BACKHAUL" + links |
| Demo user | Ibrahim Sow, NOC engineer (one-click) |
| Personas | NOC engineer |
| Build status | planned |

## The problem
NOC engineers see 300 alarms when one fibre cut takes down 40 sites, and they chase symptoms instead of the root cause.

## How we solve it
Alarms are correlated on the topology so the root-cause link is highlighted, and a ticket is opened for that link, not for 40 sites.

## Outcome signals (illustrative demo figures)
- **1 root vs 300**: Alarms per incident
- **52 min vs 3 h**: Mean time to repair
- **0**: Duplicate tickets

## Hero workflow
Find the root-cause fibre cut on the topology, open one ticket, resolve it, and watch the 38 site alarms clear.

## Demo tour
1. See the red link on the topology (`#/topology`)
2. Open a ticket for the root cause (`#/topology`)
3. Resolve the ticket (`#/tickets`)
4. Watch alarms clear (`#/alarms`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `topology` | Topology | custom | Sites and links with alarms. |
| `alarms` | Alarms | records-workspace | Correlated alarms. |
| `kpis` | KPIs | telemetry | Live KPIs. |
| `tickets` | Tickets | pipeline | Incident tickets. |

## Features
- **Topology**: Sites and links with status.
- **Alarms**: Correlated by root cause.
- **KPIs**: Throughput, latency, availability.
- **Tickets**: Opened from the root cause.

## Built for
Mobile operators, ISPs, Utilities with networks

<!-- notes -->
