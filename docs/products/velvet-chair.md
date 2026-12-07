# No. 083 Velvet Chair

> Book the chair you want, with the stylist you trust.

| | |
|---|---|
| Industry | Beauty & personal care |
| AI | Traditional |
| Shell / composition | consumer-web / consumer-app |
| Type style / radius / density | display-heavy / none / comfortable |
| Palette | primary `#9E3D5C`, secondary `#6B705C`, background `#F7F5F6`, text `#281A1F` (light) |
| Brand mark | wordmark: "Velvet Chair" |
| Demo user | Leonie Brandt, Client (one-click) |
| Personas | Client, Salon |
| Build status | complete |

## The problem
Clients DM salons to book and wait hours for a reply, while salons double-book stylists from three channels and lose 12% of slots to no-shows.

## How we solve it
Clients book a real slot with a chosen stylist, the calendar prevents double bookings, and checkout and reminders happen in the same place.

## Outcome signals (illustrative demo figures)
- **0 vs 4 per week**: Double bookings
- **5% vs 12%**: No-shows
- **40 s vs 3 h**: Time to book

## Hero workflow
Book a balayage with Noor at 14:00; the slot is blocked in the salon calendar, a second booking at the same time is refused, and the appointment appears in My appointments.

## Demo tour
1. Open Atelier Nouveau (`#/discover`)
2. Book a balayage with Noor at 14:00 (`#/book`)
3. See it on the salon calendar (`#/calendar`)
4. Check out after the visit (`#/checkout`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `discover` | Discover | catalogue | Salons and treatments. |
| `book` | Book | custom | Choose service, stylist and slot. |
| `calendar` | Salon calendar | scheduler | Stylist day view. |
| `checkout` | Checkout | custom | Simulated checkout. |
| `appointments` | My appointments | records-workspace | Your bookings. |

## Features
- **Salon pages**: Every service with its length and price, and the stylists who do it.
- **Real availability**: Only times where your stylist is free for the whole treatment are offered.
- **Stylist calendar**: The salon’s diary, shared with online booking, refuses overlapping appointments.
- **Checkout on the day**: Services, take-home products and a tip, settled after the visit (simulated).

## Built for
Hair salons, Barbers, Nail and brow studios

<!-- notes -->
