# No. 101 Halberd

> See the attack chain. Contain the host. In minutes.

| | |
|---|---|
| Industry | Cybersecurity |
| AI | AI-enhanced: Detection grouping and severity (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | uppercase-labels / none / compact |
| Palette | primary `#FF4D4D`, secondary `#FFD166`, background `#160E0E`, text `#EDE8E8` (dark) |
| Brand mark | symbol+wordmark: "HALBERD" + halberd |
| Demo user | Aleksander Nowak, SOC analyst (one-click) |
| Personas | SOC analyst |
| Build status | planned |

## The problem
Security analysts get thousands of endpoint alerts and need ten tools to understand one, while an attacker moves laterally in under two hours.

## How we solve it
Detections arrive grouped with their full process tree, so an analyst sees what ran, from where, and contains the host in one action.

## Outcome signals (illustrative demo figures)
- **14 min vs 4 h**: Mean time to contain
- **38:1**: Alerts grouped into detections
- **6**: Hosts contained this week

## Hero workflow
Open the critical detection, trace the encoded PowerShell in the process tree, contain the host and see it marked Contained.

## Demo tour
1. Open the critical detection (`#/detections`)
2. Trace the process tree (`#/tree`)
3. Contain the host (`#/tree`)
4. See it in Hosts (`#/hosts`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `detections` | Detections | records-workspace | Detections by severity. |
| `tree` | Process tree | custom | Process tree for a detection. |
| `hosts` | Hosts | records-workspace | Endpoints and sensor status. |
| `activity` | Activity | analytics | Detections and containment over time. |

## Features
- **Detections**: Severity, technique and host.
- **Process tree**: Parent, child and command line.
- **Containment**: Isolate a host from the network (simulated).
- **Hosts**: Sensor status and history.

## Built for
Security operations centres, MSSPs, IT teams

<!-- notes -->
