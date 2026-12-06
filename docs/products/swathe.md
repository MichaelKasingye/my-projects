# No. 067 Swathe

> Draw an area. See what changed.

| | |
|---|---|
| Industry | Space technology |
| AI | AI-enhanced: Change detection between scenes (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#0E5D87`, secondary `#C17C74`, background `#F5F7F7`, text `#1A2328` (light) |
| Brand mark | symbol+wordmark: "Swathe" + swath |
| Demo user | Johanna Berg, Geospatial analyst (one-click) |
| Personas | Analyst |
| Build status | planned |

## The problem
Analysts monitoring a site download scene after scene and compare them by eye, missing a new building or cleared forest for weeks.

## How we solve it
Draw an area once, get every new scene in a timeline, and have changes between dates outlined automatically.

## Outcome signals (illustrative demo figures)
- **1 day vs 3 weeks**: Time to detect change
- **−85%**: Scenes reviewed by eye
- **40**: Areas monitored per analyst

## Hero workflow
Compare two dates over the Delta Port area, confirm a detected change, and see the alert marked Confirmed.

## Demo tour
1. Open the Delta Port area (`#/aoi`)
2. Pick scenes from June and October (`#/scenes`)
3. Review the outlined change (`#/change`)
4. Confirm the alert (`#/alerts`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `aoi` | Areas | custom | Your areas of interest. |
| `scenes` | Scenes | custom | Scene timeline for an area. |
| `change` | Change | custom | Compare two dates. |
| `alerts` | Alerts | records-workspace | Change alerts. |

## Features
- **Area of interest**: Draw on the map.
- **Scene catalogue**: Scenes by date and cloud cover.
- **Change detection**: Differences outlined between dates.
- **Alerts**: New change notifications.

## Built for
Agriculture analysts, Insurers, Government agencies

<!-- notes -->
