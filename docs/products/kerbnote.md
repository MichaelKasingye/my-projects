# No. 100 Kerbnote

> Report it on the map. Watch it get fixed.

| | |
|---|---|
| Industry | Government & public sector |
| AI | AI-enhanced: Duplicate report detection (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | display-heavy / md / comfortable |
| Palette | primary `#E8A317`, secondary `#264653`, background `#F7F7F5`, text `#28241A` (light) |
| Brand mark | wordmark: "kerbnote" |
| Demo user | Grace Thompson, Resident (one-click) |
| Personas | Resident, Crew lead |
| Build status | planned |

## The problem
Residents report potholes by phone and never hear back, so they stop reporting, and cities lose sight of problems.

## How we solve it
Residents pin issues on a map with a photo; crews receive them by type and every status change is visible to the reporter.

## Outcome signals (illustrative demo figures)
- **100% vs 40%**: Reports with location
- **3.2 vs 11**: Median days to close
- **71%**: Reporters who report again

## Hero workflow
Report a broken street light on Elm Avenue, move it through the crew queue to Fixed, and see the pin turn green.

## Demo tour
1. Browse issues on the map (`#/map`)
2. Report a broken street light (`#/report`)
3. Move it to Fixed in the crew queue (`#/crews`)
4. See its status (`#/requests`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `map` | Map | custom | Reported issues on the map. |
| `report` | Report | custom | Report a new issue. |
| `requests` | Requests | records-workspace | All requests and status. |
| `crews` | Crews | pipeline | Crew work queue. |

## Features
- **Map reports**: Pin, category and note.
- **Status tracking**: Received, assigned, fixed.
- **Crew queue**: Requests by type and area.
- **Duplicates**: Similar nearby reports merged.

## Built for
Cities, Public works departments, Utilities

<!-- notes -->
