# No. 078 Darkwater

> Find the ships that switch off.

| | |
|---|---|
| Industry | Maritime |
| AI | AI-first: Dark-activity detection (simulated); Risk scoring with reasons (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | uppercase-labels / none / compact |
| Palette | primary `#F25B58`, secondary `#70C1B3`, background `#160E0E`, text `#EDE8E8` (dark) |
| Brand mark | wordmark: "DARKWATER" |
| Demo user | Hamid Karimi, Sanctions analyst (one-click) |
| Personas | Compliance analyst |
| Build status | planned |

## The problem
Compliance teams screen vessels against lists, but sanctions evasion hides in behaviour: AIS gaps, loitering and transfers at sea.

## How we solve it
Behaviour is analysed per voyage and each vessel gets a risk score with the specific events behind it, ready for a compliance decision.

## Outcome signals (illustrative demo figures)
- **3.4× vs list screening**: Risky vessels caught
- **6 min vs 1 h**: Review time per vessel
- **−58%**: False alarms

## Hero workflow
Review the voyage of the highest-risk tanker, see the 41-hour AIS gap, escalate it and find it in Decisions.

## Demo tour
1. Open the highest-risk vessel (`#/screen`)
2. Find the AIS gap on its voyage (`#/voyage`)
3. Escalate to compliance (`#/voyage`)
4. Track the decision (`#/decisions`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `screen` | Screening | records-workspace | Vessels by risk score. |
| `voyage` | Voyage | custom | Track with dark periods and transfers. |
| `decisions` | Decisions | pipeline | Compliance decisions by stage. |
| `trends` | Trends | analytics | Dark activity by region. |

## Features
- **Risk scores**: 0–100 with contributing events.
- **Dark activity**: AIS gaps on a voyage track.
- **Ship-to-ship**: Transfers at sea detected.
- **Decisions**: Clear, escalate, or block.

## Built for
Banks financing trade, Insurers, Commodity traders

<!-- notes -->
