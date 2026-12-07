# No. 016 Corvid Risk

> See the fraud rings, not just the claims.

| | |
|---|---|
| Industry | Insurance |
| AI | AI-first: Risk scoring with reason codes (simulated); Entity resolution across claims (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | uppercase-labels / none / compact |
| Palette | primary `#E4572E`, secondary `#7FB7BE`, background `#16100E`, text `#EDE9E8` (dark) |
| Brand mark | symbol+wordmark: "CORVID" + beak |
| Demo user | Viktor Halloran, SIU investigator (one-click) |
| Personas | Investigator |
| Build status | complete |

## The problem
Organised fraud is spread across claims that each look normal. Investigators review alerts one by one and miss the shared phone numbers and addresses.

## How we solve it
Every claim is scored with reasons, and linked entities are drawn as a network so investigators open one case for the whole ring.

## Outcome signals (illustrative demo figures)
- **41% vs 9%**: Alert precision
- **6 this month**: Ring cases opened
- **$1.9 M quarter**: Leakage prevented

## Hero workflow
Open the shared-phone ring in the link graph, create a case from it, and see the alerts marked In case and the case in the pipeline.

## Demo tour
1. Open the highest-scored alert (`#/alerts`)
2. Explore the shared phone number in the graph (`#/graph`)
3. Create a case for the ring (`#/graph`)
4. Move the case to Investigating (`#/cases`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `alerts` | Alerts | records-workspace | Scored claims with reasons. |
| `graph` | Link graph | custom | Entities shared across claims. |
| `cases` | Cases | pipeline | Investigation cases by stage. |
| `impact` | Impact | analytics | Precision, leakage and case outcomes. |

## Features
- **Scored queue**: Claims ranked by risk with the top three reasons.
- **Link graph**: Shared phones, addresses and repairers drawn as a network.
- **Cases**: Group alerts, add notes and set outcomes.
- **Feedback loop**: Outcomes tune future scores.

## Built for
Motor and property insurers, SIU teams, Health payers

<!-- notes -->
