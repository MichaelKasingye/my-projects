# No. 102 Faultgraph

> The risks that matter are combinations. See them as a graph.

| | |
|---|---|
| Industry | Cybersecurity |
| AI | AI-enhanced: Attack path ranking (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | tabular-data / sm / compact |
| Palette | primary `#7CFFB2`, secondary `#B39DDB`, background `#0E1611`, text `#E8EDEA` (dark) |
| Brand mark | wordmark: "faultgraph" |
| Demo user | Mina Park, Cloud security engineer (one-click) |
| Personas | Cloud security engineer |
| Build status | planned |

## The problem
Cloud teams get 10,000 posture findings and fix them by severity, while the real risk is one public VM with an admin role and a known vulnerability.

## How we solve it
Resources, identities and findings are joined into a graph, and combinations that create an attack path are ranked first.

## Outcome signals (illustrative demo figures)
- **12 vs 10,000**: Findings to fix first
- **9 this month**: Attack paths closed
- **minutes vs weeks**: Time to triage

## Hero workflow
Break the attack path by removing the admin role from the public VM in the graph, and see the issue resolve and posture improve.

## Demo tour
1. Open the top issue (`#/issues`)
2. Explore the graph (`#/graph`)
3. Remove the admin role (`#/graph`)
4. See posture improve (`#/posture`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `issues` | Issues | records-workspace | Toxic combinations ranked. |
| `graph` | Risk graph | custom | Graph of the selected issue. |
| `inventory` | Inventory | records-workspace | Cloud resources. |
| `posture` | Posture | analytics | Issues over time. |

## Features
- **Inventory**: Every cloud resource across accounts.
- **Risk graph**: Resources linked by access and exposure.
- **Toxic combinations**: Exposure + identity + vulnerability.
- **Remediation**: Fix steps and owners.

## Built for
Cloud platform teams, Security teams, Compliance

<!-- notes -->
