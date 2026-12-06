# No. 053 Seatshare

> Long trips, shared seats, split costs.

| | |
|---|---|
| Industry | Transportation & mobility |
| AI | Traditional |
| Shell / composition | consumer-web / editorial |
| Type style / radius / density | standard / md / comfortable |
| Palette | primary `#248381`, secondary `#E9C46A`, background `#F5F7F7`, text `#1A2828` (light) |
| Brand mark | symbol+wordmark: "Seatshare" + seats |
| Demo user | Julien Faure, Passenger (one-click) |
| Personas | Passenger, Driver |
| Build status | planned |

## The problem
Drivers do long trips with empty seats while travellers pay high train fares, and nobody wants to ride with a stranger they know nothing about.

## How we solve it
Drivers publish trips with seats and a contribution, passengers book with verified profiles and ratings, and both see the trip details.

## Outcome signals (illustrative demo figures)
- **−62% vs train**: Cost per traveller
- **2.7**: Seats filled per trip
- **97%**: Trips with rated profiles

## Hero workflow
Book a seat from Lyon to Geneva with Inès; the seat count drops on the trip and the booking appears in My trips.

## Demo tour
1. Search Lyon → Geneva on Friday (`#/find`)
2. Book a seat with Inès (`#/find`)
3. Offer your own return ride (`#/offer`)
4. Check My trips (`#/trips`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `find` | Find a ride | custom | Search trips by city and date. |
| `offer` | Offer a ride | custom | Publish a trip with seats. |
| `trips` | My trips | records-workspace | Booked and offered trips. |
| `profile` | Profile | custom | Your profile and ratings. |

## Features
- **Offer a ride**: Route, time, seats, price.
- **Find a ride**: Search by city and date.
- **Profiles**: Verified ID (simulated), ratings, preferences.
- **Seat booking**: Request or instant booking.

## Built for
Carpool platforms, Employers, Universities

<!-- notes -->
