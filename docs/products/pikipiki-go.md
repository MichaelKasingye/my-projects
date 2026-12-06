# No. 050 Pikipiki Go

> Boda rides and deliveries, paid from your wallet.

| | |
|---|---|
| Industry | Transportation & mobility |
| AI | Traditional |
| Shell / composition | mobile-frame / split-hero |
| Type style / radius / density | display-heavy / md / comfortable |
| Palette | primary `#00875A`, secondary `#F4A300`, background `#F5F7F7`, text `#1A2823` (light) |
| Brand mark | wordmark: "pikipiki" |
| Demo user | Aisha Nakato, Passenger (one-click) |
| Personas | Passenger, Rider |
| Build status | planned |

## The problem
Riders haggle over fares on every boda trip and carry cash, while passengers worry about helmets and safety.

## How we solve it
Fixed fares, trained riders with helmets, and a simulated wallet topped up by mobile money, for rides and parcel deliveries.

## Outcome signals (illustrative demo figures)
- **0**: Fare disputes
- **−90%**: Cash handled per rider
- **38 min**: Parcel delivery time

## Hero workflow
Top up the wallet by simulated mobile money, book a ride from Kabalagala to Wandegeya, and see the fare deducted in Wallet.

## Demo tour
1. Top up UGX 20,000 (`#/wallet`)
2. Book a ride to Wandegeya (`#/ride`)
3. Send a parcel to Ntinda (`#/send`)
4. Check your wallet (`#/wallet`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `home` | Home | custom | Ride or send, wallet balance. |
| `ride` | Ride | custom | Book a boda ride. |
| `send` | Send | custom | Send a parcel. |
| `wallet` | Wallet | ledger | Top-ups and payments (UGX). |

## Features
- **Ride**: Fixed fare, rider ETA.
- **Send**: Parcel pickup and drop-off.
- **Wallet**: Top up and pay in UGX (simulated).
- **Safety**: Rider ID, helmet check, share trip.

## Built for
Urban commuters, Small businesses sending parcels, Rider cooperatives

<!-- notes -->
