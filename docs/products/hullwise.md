# No. 082 Hullwise

> Surveys, certificates and maintenance for every hull.

| | |
|---|---|
| Industry | Maritime |
| AI | Traditional |
| Shell / composition | sidebar / editorial |
| Type style / radius / density | tight-headlines / sm / comfortable |
| Palette | primary `#2B4370`, secondary `#D17A22`, background `#F5F6F7`, text `#1A1F28` (light) |
| Brand mark | symbol+wordmark: "Hullwise" + hull |
| Demo user | Erik Johansson, Technical superintendent (one-click) |
| Personas | Superintendent |
| Build status | planned |

## The problem
Superintendents track certificates and surveys in spreadsheets, and an expired certificate detains a ship in port for days.

## How we solve it
Each vessel shows certificates with expiry, surveys due and planned maintenance jobs, with the fleet ranked by what is due soonest.

## Outcome signals (illustrative demo figures)
- **0 vs 2 per year**: Port state detentions
- **−88%**: Overdue maintenance jobs
- **100%**: Certificate renewals on time

## Hero workflow
Renew the expiring safety certificate on MV Polar Wren, and see the vessel drop down the fleet risk list.

## Demo tour
1. Find the vessel at the top of the list (`#/fleet`)
2. Renew its safety certificate (`#/certificates`)
3. Complete a maintenance job (`#/maintenance`)
4. Check the survey calendar (`#/surveys`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `fleet` | Fleet | custom | Vessels ranked by what is due. |
| `certificates` | Certificates | records-workspace | Certificates and expiry. |
| `maintenance` | Maintenance | pipeline | Planned jobs by stage. |
| `surveys` | Surveys | scheduler | Survey calendar. |

## Features
- **Certificates**: Expiry and renewal status.
- **Surveys**: Annual, intermediate and special.
- **Maintenance**: Planned jobs by running hours.
- **Fleet view**: What is due, ship by ship.

## Built for
Ship managers, Ship owners, Class surveyors

<!-- notes -->
