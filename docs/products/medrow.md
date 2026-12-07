# No. 003 Medrow

> Find the right doctor, with a real slot, this week.

| | |
|---|---|
| Industry | Healthcare & medical technology |
| AI | Traditional |
| Shell / composition | split-map / map-led |
| Type style / radius / density | display-heavy / md / comfortable |
| Palette | primary `#7B3F78`, secondary `#E7B8D9`, background `#F7F5F7`, text `#241A23` (light) |
| Brand mark | symbol+wordmark: "Medrow" + pin |
| Demo user | Priya Raman, Patient (one-click) |
| Personas | Patient |
| Build status | complete |

## The problem
Finding a specialist who takes your insurance and has a free slot means calling five offices. Half the slots listed online are already gone.

## How we solve it
One search that filters on insurance and live availability, with the map, the slots and the booking on the same screen.

## Outcome signals (illustrative demo figures)
- **3 min vs 45 min**: Time to booked appointment
- **0 vs 5**: Calls made by patient
- **61%**: Slots filled from cancellations

## Hero workflow
Filter for a dermatologist in-network, book a Thursday slot, and see it in My bookings and removed from the doctor's calendar.

## Demo tour
1. Filter to dermatology and your insurance (`#/search`)
2. Open a doctor profile (`#/doctor`)
3. Book a slot (`#/doctor`)
4. Check it in My bookings (`#/bookings`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `search` | Find a doctor | custom | Map and list of doctors with live slots. |
| `doctor` | Doctor profile | custom | Profile, accepted insurance and the week's slots. |
| `bookings` | My bookings | records-workspace | Booked appointments and their status. |
| `alerts` | Slot alerts | feed | Earlier slots offered from cancellations. |

## Features
- **Insurance-first search**: Only doctors who accept your plan are shown.
- **Real slots**: Availability comes from the practice calendar, not a contact form.
- **Map and list together**: See distance and next available slot side by side.
- **Cancellation alerts**: Get offered earlier slots when someone cancels.

## Built for
Independent practices, Multi-site specialist groups, Health plans offering a provider finder

<!-- notes -->
