# No. 038 Dinewell

> Find a table tonight, not a phone number.

| | |
|---|---|
| Industry | Restaurants & food services |
| AI | Traditional |
| Shell / composition | consumer-web / consumer-app |
| Type style / radius / density | tight-headlines / md / comfortable |
| Palette | primary `#A4161A`, secondary `#335C67`, background `#F7F5F5`, text `#281A1B` (light) |
| Brand mark | symbol+wordmark: "Dinewell" + plate |
| Demo user | Oskar Nilsson, Diner (one-click) |
| Personas | Diner |
| Build status | complete |

## The problem
Diners call three restaurants to find a table for six on Saturday, and restaurants spend their afternoon prep time answering the phone.

## How we solve it
Search shows only restaurants with a real table at that time for that party, and booking takes one tap with a confirmation.

## Outcome signals (illustrative demo figures)
- **45 s vs 12 min**: Time to book
- **−58%**: Phone bookings handled by staff
- **6% vs 14%**: No-shows with reminder

## Hero workflow
Search for 6 people at 19:30 Saturday, book Casa Lumbre, and see the reservation in My bookings and the slot taken.

## Demo tour
1. Search for 6 people on Saturday (`#/search`)
2. Open Casa Lumbre (`#/restaurant`)
3. Book the 19:30 slot (`#/restaurant`)
4. See it in My bookings (`#/bookings`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `search` | Find a table | custom | Restaurants with tables at your time. |
| `restaurant` | Restaurant | custom | Menu highlights and slots. |
| `bookings` | My bookings | records-workspace | Upcoming and past reservations. |
| `favourites` | Favourites | catalogue | Saved restaurants. |

## Features
- **Search by slot**: Party size, time and area.
- **Real availability**: Slots from the restaurant's book.
- **One-step booking**: Confirm with your name and phone.
- **Reminders**: A day-before reminder to confirm or cancel.

## Built for
Independent restaurants, Restaurant groups, City dining guides

<!-- notes -->
