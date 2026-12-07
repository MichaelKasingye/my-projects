# No. 018 Canopy Index

> Know how every plot is growing before you walk it.

| | |
|---|---|
| Industry | Agriculture |
| AI | AI-enhanced: Stress detection from index trend (simulated); Yield forecast model (simulated) |
| Shell / composition | icon-rail / product-shot |
| Type style / radius / density | large-numerals / none / comfortable |
| Palette | primary `#456419`, secondary `#7A4E2D`, background `#F6F7F5`, text `#22281A` (light) |
| Brand mark | symbol+wordmark: "Canopy Index" + canopy |
| Demo user | Ananya Kulkarni, Agronomist (one-click) |
| Personas | Agronomist, Field officer |
| Build status | complete |

## The problem
Agribusinesses sourcing from thousands of plots learn about crop stress when the harvest comes in short. Field officers can only visit a fraction of plots.

## How we solve it
Vegetation index per plot every five days, with stressed plots flagged for a scouting visit and a yield forecast that updates as the season moves.

## Outcome signals (illustrative demo figures)
- **87%**: Stressed plots caught early
- **±6% vs ±21%**: Yield forecast error
- **2.4× more targeted**: Scouting visits per officer

## Hero workflow
Open a stressed plot, raise a scouting task, record the finding as aphids, and see the region forecast adjust.

## Demo tour
1. Find a red plot in the grid (`#/plots`)
2. Compare its trend to the crop curve (`#/trend`)
3. Raise and complete a scouting task (`#/scouting`)
4. Check the updated forecast (`#/forecast`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `plots` | Plot grid | custom | Vegetation index per plot. |
| `trend` | Plot trend | custom | A plot's index against its crop curve. |
| `scouting` | Scouting | records-workspace | Scouting tasks and findings. |
| `forecast` | Forecast | analytics | Yield forecast by region. |

## Features
- **Plot grid**: Vegetation index per plot, coloured by health.
- **Index trend**: Each plot against its crop curve.
- **Scouting tasks**: Send an officer to a flagged plot.
- **Yield forecast**: Tonnage by region with confidence.

## Built for
Seed and input companies, Food processors, Agricultural lenders

<!-- notes -->
