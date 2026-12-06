# No. 077 Bearing

> Vessels on the map, port calls in the log.

| | |
|---|---|
| Industry | Maritime |
| AI | AI-enhanced: ETA estimation from speed and route (simulated) |
| Shell / composition | split-map / map-led |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#0A4A8F`, secondary `#E9A23B`, background `#F5F6F7`, text `#1A2128` (light) |
| Brand mark | symbol+wordmark: "Bearing" + compass |
| Demo user | Sanne de Vries, Ship agent (one-click) |
| Personas | Ship agent |
| Build status | planned |

## The problem
Agents and traders phone ports to learn when a ship will arrive, and port call history is scattered across emails.

## How we solve it
Live vessel positions with destination, ETA and a port call log, searchable by vessel or port.

## Outcome signals (illustrative demo figures)
- **10 s**: Time to find a vessel
- **complete for 12 months**: Port call history
- **−70%**: ETA queries by phone

## Hero workflow
Add MV Coral Dawn to My fleet from the map and see its arrival logged in Port calls when it reaches Rotterdam.

## Demo tour
1. Select MV Coral Dawn on the map (`#/map`)
2. Open its profile (`#/vessel`)
3. Add it to My fleet (`#/vessel`)
4. See its port call (`#/calls`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `map` | Map | map-ops | Vessels on the simulated clock. |
| `vessel` | Vessel | custom | Vessel profile and voyage. |
| `calls` | Port calls | records-workspace | Arrivals and departures. |
| `fleet` | My fleet | records-workspace | Vessels you watch. |

## Features
- **Live map**: Vessels coloured by type.
- **Vessel profile**: Flag, size, destination, ETA.
- **Port calls**: Arrivals and departures by port.
- **Fleets**: Your watchlist of vessels.

## Built for
Ship agents, Commodity traders, Port authorities

<!-- notes -->
