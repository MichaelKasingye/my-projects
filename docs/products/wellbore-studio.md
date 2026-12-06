# No. 059 Wellbore Studio

> Logs, trajectory and reservoir in one subsurface view.

| | |
|---|---|
| Industry | Oil & gas |
| AI | AI-enhanced: Log facies interpretation (simulated) |
| Shell / composition | console-dark / product-shot |
| Type style / radius / density | uppercase-labels / none / compact |
| Palette | primary `#C9E265`, secondary `#E07A5F`, background `#14160E`, text `#ECEDE8` (dark) |
| Brand mark | symbol+wordmark: "WELLBORE" + bore |
| Demo user | Siobhan Carey, Geoscientist (one-click) |
| Personas | Geologist, Drilling engineer |
| Build status | planned |

## The problem
Geologists and drilling engineers pass well plans back and forth as files, and a trajectory that misses the sweet spot is found after drilling starts.

## How we solve it
Logs, reservoir layers and the planned trajectory share one view, so a target change is checked against the reservoir before anyone drills.

## Outcome signals (illustrative demo figures)
- **3 vs 11**: Plan iterations per well
- **+14%**: Net pay intersected
- **4 days vs 3 weeks**: Planning cycle

## Hero workflow
Lower the landing point of well K-14 by 12 m, see it enter the sand in the section and the net pay rise in Targets.

## Demo tour
1. Open well K-14 (`#/wells`)
2. Read the gamma-ray track (`#/logs`)
3. Lower the landing point 12 m (`#/section`)
4. Compare net pay (`#/targets`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `section` | Section | custom | Reservoir cross-section with trajectory. |
| `logs` | Logs | custom | Log tracks by depth. |
| `wells` | Wells | records-workspace | Planned and drilled wells. |
| `targets` | Targets | analytics | Pay intersected per plan. |

## Features
- **Well logs**: Gamma, resistivity and porosity tracks.
- **Trajectory**: Build, hold and land on the target.
- **Reservoir section**: Layers along the well path.
- **Target checks**: Distance to sweet spot and offsets.

## Built for
Operators, Drilling contractors, Subsurface consultants

<!-- notes -->
