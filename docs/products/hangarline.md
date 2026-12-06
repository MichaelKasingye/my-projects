# No. 075 Hangarline

> Work orders, components and directives for every tail.

| | |
|---|---|
| Industry | Aviation |
| AI | Traditional |
| Shell / composition | sidebar / enterprise |
| Type style / radius / density | compact / none / compact |
| Palette | primary `#5C677D`, secondary `#E07A5F`, background `#F5F6F7`, text `#1E2024` (light) |
| Brand mark | monogram: "HL" |
| Demo user | Ivo Petrović, Maintenance controller (one-click) |
| Personas | Maintenance controller, Engineer |
| Build status | planned |

## The problem
Maintenance controllers track directives and component hours in spreadsheets, and an overdue inspection can ground an aircraft unexpectedly.

## How we solve it
Every tail shows its due items, components with remaining life and directive status, and work orders close the loop with sign-off.

## Outcome signals (illustrative demo figures)
- **0 vs 3 per quarter**: Unplanned groundings
- **100%**: Directive compliance
- **same shift**: Work order close-out

## Hero workflow
Create a work order for the AD due on 9H-ART, sign it off, and see the directive marked Complied and the tail turn green.

## Demo tour
1. Find the amber tail (`#/fleet`)
2. Open the due directive (`#/directives`)
3. Sign off the work order (`#/workorders`)
4. See the tail back to green (`#/fleet`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `fleet` | Fleet | custom | Tails with due items. |
| `workorders` | Work orders | pipeline | Work orders by stage. |
| `components` | Components | records-workspace | Hours and cycles remaining. |
| `directives` | Directives | records-workspace | AD compliance. |

## Features
- **Fleet status**: Every tail with due items.
- **Work orders**: Tasks, parts and sign-off.
- **Components**: Hours and cycles remaining.
- **Directives**: Applicability and compliance.

## Built for
Regional airlines, MRO shops, Business aviation

<!-- notes -->
