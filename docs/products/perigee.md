# No. 070 Perigee

> Know exactly when every satellite rises over your station.

| | |
|---|---|
| Industry | Space technology |
| AI | Traditional |
| Shell / composition | console-dark / editorial |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#4FD1C5`, secondary `#F6AD55`, background `#0E1615`, text `#E8EDED` (dark) |
| Brand mark | symbol+wordmark: "PERIGEE" + orbit |
| Demo user | Mikael Strand, Ground station operator (one-click) |
| Personas | Station operator |
| Build status | planned |

## The problem
Ground station operators work out pass times from orbital data by hand or with desktop tools, and miss short contact windows.

## How we solve it
Perigee computes ground tracks and upcoming passes from orbital elements, with each pass's elevation profile and one click to schedule it.

## Outcome signals (illustrative demo figures)
- **0 vs 4 per week**: Passes missed
- **5 min vs 1 h**: Time to plan a day of contacts
- **12**: Satellites tracked

## Hero workflow
Pick the next pass of AURORA-2 over the station, view its sky track, schedule it, and see it in Schedule and on the pass list.

## Demo tour
1. Select AURORA-2 on the map (`#/tracks`)
2. Find its next pass (`#/passes`)
3. Open the sky view (`#/sky`)
4. Schedule the pass (`#/schedule`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `tracks` | Ground tracks | orbit-view | Live positions and ground tracks. |
| `passes` | Passes | custom | Upcoming passes over the station. |
| `sky` | Sky view | custom | Polar plot of a pass. |
| `schedule` | Schedule | records-workspace | Booked passes. |
| `satellites` | Satellites | records-workspace | Tracked satellites and their elements. |

## Features
- **Ground tracks**: Live sub-satellite points on a world map.
- **Pass predictions**: Rise, peak elevation and set.
- **Polar plot**: Azimuth and elevation of the pass.
- **Schedule**: Book passes for the station.

## Built for
University ground stations, Satellite operators, Amateur radio clubs

<!-- notes -->
