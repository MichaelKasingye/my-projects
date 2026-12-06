# No. 064 Lodeview

> Drillholes to ore body, section by section.

| | |
|---|---|
| Industry | Mining |
| AI | AI-enhanced: Implicit surface interpolation (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | display-heavy / none / compact |
| Palette | primary `#D08A4E`, secondary `#8EB8C9`, background `#16120E`, text `#EDEAE8` (dark) |
| Brand mark | symbol+wordmark: "Lodeview" + lode |
| Demo user | Thandiwe Ndlovu, Resource geologist (one-click) |
| Personas | Geologist |
| Build status | planned |

## The problem
Geologists redraw sections by hand when new assays arrive, and the resource model lags drilling by weeks.

## How we solve it
Drillholes, assays and the ore outline share one model; adding a hole redraws every section and updates tonnes and grade.

## Outcome signals (illustrative demo figures)
- **10 min vs 2 weeks**: Model update after new assays
- **0**: Sections redrawn by hand
- **+1 category**: Resource confidence

## Hero workflow
Add new hole LV-031 with its assays; the ore outline extends in Section and contained metal rises in Resource.

## Demo tour
1. Read section 4500N (`#/section`)
2. Add hole LV-031 (`#/holes`)
3. See the ore outline extend (`#/section`)
4. Check tonnes and grade (`#/resource`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `section` | Section | custom | Cross-section with drillholes and ore outline. |
| `holes` | Drillholes | records-workspace | Holes and intervals. |
| `assays` | Assays | custom | Grade log for a hole. |
| `resource` | Resource | analytics | Tonnes and grade. |

## Features
- **Drillholes**: Collars, surveys and intervals.
- **Cross-sections**: Any azimuth through the model.
- **Ore body**: Outline above cut-off grade.
- **Resource table**: Tonnes and grade by category.

## Built for
Exploration companies, Mine geology teams, Consultants

<!-- notes -->
