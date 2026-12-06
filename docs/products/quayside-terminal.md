# No. 081 Quayside

> Yard, berths and cranes, moving together.

| | |
|---|---|
| Industry | Maritime |
| AI | AI-enhanced: Yard slot suggestion (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | compact / none / compact |
| Palette | primary `#FFA62B`, secondary `#8AB0AB`, background `#16120E`, text `#EDEBE8` (dark) |
| Brand mark | symbol+wordmark: "QUAYSIDE" + crane |
| Demo user | Wei Zhang, Yard planner (one-click) |
| Personas | Terminal planner |
| Build status | planned |

## The problem
Terminal planners juggle berth windows and yard space on whiteboards, so cranes wait for trucks and ships leave late.

## How we solve it
Berth schedule, yard blocks and crane work queues on one console, with moves per hour tracked against the vessel plan.

## Outcome signals (illustrative demo figures)
- **31 vs 24**: Crane moves per hour
- **−40%**: Vessel departure delays
- **−22%**: Re-handles in yard

## Hero workflow
Assign a new discharge move to yard block C3, complete it, and see moves-per-hour rise and the block fill increase.

## Demo tour
1. Find block C3 in the yard (`#/yard`)
2. Check the berth window for Sea Lantern (`#/berths`)
3. Complete the next discharge move (`#/moves`)
4. Watch crane productivity (`#/cranes`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `yard` | Yard | custom | Blocks and stacks by fill. |
| `berths` | Berths | custom | Berth schedule. |
| `cranes` | Cranes | telemetry | Moves per hour by crane. |
| `moves` | Move list | records-workspace | Work queue of container moves. |

## Features
- **Berth schedule**: Vessels on the quay over time.
- **Yard plan**: Blocks and stacks by fill.
- **Crane queues**: Moves per crane.
- **Gate**: Truck appointments.

## Built for
Container terminals, Port operators, Inland depots

<!-- notes -->
