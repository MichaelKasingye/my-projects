# No. 071 Groundloop

> Stations, contacts and modems for the whole ground segment.

| | |
|---|---|
| Industry | Space technology |
| AI | Traditional |
| Shell / composition | workspace-tabs / enterprise |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#3E7CB1`, secondary `#DB504A`, background `#F5F6F7`, text `#1A2228` (light) |
| Brand mark | symbol+wordmark: "groundloop" + loop |
| Demo user | Ama Darko, Network controller (one-click) |
| Personas | Network controller |
| Build status | planned |

## The problem
Ground networks book antennas in spreadsheets and configure modems by hand before each pass, so contacts fail on a wrong frequency.

## How we solve it
A contact schedule tied to stations and virtual modem profiles, so each pass is configured automatically and conflicts are visible.

## Outcome signals (illustrative demo figures)
- **0.4% vs 3.1%**: Failed contacts
- **0 min vs 12**: Configuration time per pass
- **+19%**: Antenna utilisation

## Hero workflow
Resolve a contact conflict by moving a pass to the Svalbard-2 antenna, and see the conflict cleared on the timeline.

## Demo tour
1. Find the red conflict on the timeline (`#/timeline`)
2. Move the pass to SVB-2 (`#/timeline`)
3. Check the modem profile (`#/modems`)
4. Watch antenna health (`#/health`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `timeline` | Contacts | custom | Contacts per antenna on a timeline. |
| `stations` | Stations | records-workspace | Antennas and status. |
| `modems` | Modems | records-workspace | Virtual modem profiles. |
| `health` | Health | telemetry | Antenna health telemetry. |

## Features
- **Stations**: Antenna status and health.
- **Contact schedule**: Passes per antenna on a timeline.
- **Virtual modems**: Profiles by mission.
- **Conflicts**: Overlapping bookings flagged.

## Built for
Ground station networks, Satellite operators, Defence programmes

<!-- notes -->
