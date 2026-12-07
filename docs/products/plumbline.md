# No. 025 Plumbline

> What was built, against what was planned, floor by floor.

| | |
|---|---|
| Industry | Construction |
| AI | AI-first: Element completion from site captures (simulated); Delay forecasting (simulated) |
| Shell / composition | console-dark / metrics-led |
| Type style / radius / density | large-numerals / none / compact |
| Palette | primary `#F2A93B`, secondary `#5DA9E9`, background `#16130E`, text `#EDEBE8` (dark) |
| Brand mark | symbol+wordmark: "PLUMBLINE" + plumb |
| Demo user | Carmen Ibarra, Project director (one-click) |
| Personas | Project director |
| Build status | complete |

## The problem
Progress reports come from a superintendent's walk and a gut feel. Delays on one floor surface only when the next trade cannot start.

## How we solve it
Weekly site captures are compared element by element with the schedule, so every floor shows what is done, behind or blocked.

## Outcome signals (illustrative demo figures)
- **−90%**: Progress reporting effort
- **76%**: Delays caught 2+ weeks early
- **−11 days**: Schedule slip on pilot jobs

## Hero workflow
Process the new capture for Level 5, see drywall flagged as behind, raise a delay and move it to Recovery planned.

## Demo tour
1. Process the latest Level 5 capture (`#/captures`)
2. Read Level 5 in the heatmap (`#/floors`)
3. Move the drywall delay to Recovery planned (`#/delays`)
4. Compare trades (`#/trades`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `floors` | Floors | custom | Completion heatmap by floor and element. |
| `captures` | Captures | records-workspace | Site capture sessions. |
| `delays` | Delays | pipeline | Flagged delays by stage. |
| `trades` | Trades | analytics | Progress per subcontractor. |

## Features
- **Floor heatmap**: Completion by element type per floor.
- **Element status**: Walls, ducts, pipes, boards.
- **Delay forecast**: Which trades will be blocked next.
- **Trade reports**: Weekly progress per subcontractor.

## Built for
General contractors, Developers, Lenders' monitors

<!-- notes -->
