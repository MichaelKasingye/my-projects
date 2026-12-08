# No. 039 Covers & Co

> The reservation book that remembers every guest.

| | |
|---|---|
| Industry | Restaurants & food services |
| AI | AI-enhanced: Table suggestion from guest preferences (scripted) |
| Shell / composition | sidebar / editorial |
| Type style / radius / density | uppercase-labels / none / comfortable |
| Palette | primary `#264E36`, secondary `#B5838D`, background `#F5F7F6`, text `#1A2820` (light) |
| Brand mark | wordmark: "Covers & Co" |
| Demo user | Camille Durand, Host (one-click) |
| Personas | Host, Manager |
| Build status | complete |

## The problem
Hosts seat regulars without knowing it is their anniversary or that they hate the window table, and the best guests feel like strangers.

## How we solve it
Each booking carries the guest's profile, visits and notes, and the floor plan helps the host seat them where they will be happiest.

## Outcome signals (illustrative demo figures)
- **38% vs 24%**: Repeat-guest share
- **92%**: Notes captured per visit
- **+17%**: Average spend, tagged regulars

## Hero workflow
Seat the Achebe party at the suggested booth on the floor plan; the booking turns Seated and the guest profile logs the visit.

## Demo tour
1. Open the 20:00 Achebe booking (`#/book`)
2. Read their profile notes (`#/guests`)
3. Seat them on the floor plan (`#/floor`)
4. See repeat guests tonight (`#/insights`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `book` | Book | records-workspace | Tonight's reservations. |
| `floor` | Floor plan | custom | Seat guests on the plan. |
| `guests` | Guests | records-workspace | Guest profiles. |
| `insights` | Insights | analytics | Covers, repeat guests and spend. |

## Features
- **Reservation book**: Tonight by time with party sizes.
- **Floor plan**: Tables, sections and seating status.
- **Guest profiles**: Visits, spend, allergies, preferences.
- **Service notes**: Shared between host and floor.

## Built for
Fine dining, Hospitality groups, Members' clubs

<!-- notes -->
