# No. 034 Till & Tally

> Checkout and stock across every store.

| | |
|---|---|
| Industry | Retail & e-commerce |
| AI | Traditional |
| Shell / composition | icon-rail / product-shot |
| Type style / radius / density | large-numerals / sm / compact |
| Palette | primary `#1C5D99`, secondary `#E9C46A`, background `#F5F6F7`, text `#1A2128` (light) |
| Brand mark | wordmark: "Till & Tally" |
| Demo user | Luca Bianchi, Store manager, Canal St (one-click) |
| Personas | Store associate, Store manager |
| Build status | complete |

## The problem
A customer wants a size that is out of stock, the clerk cannot see the other store's shelves, and the sale walks out of the door.

## How we solve it
A register that shows stock at every location, so the clerk can sell from another store and transfer the item in two taps.

## Outcome signals (illustrative demo figures)
- **31 per week**: Sales saved by transfer
- **38 s**: Average checkout
- **99.2%**: Stock count accuracy

## Hero workflow
Ring up a jacket that is sold out here, request it from the Northside store, complete the sale and see the transfer and stock update.

## Demo tour
1. Add the Waxed Jacket M to the basket (`#/register`)
2. Check stock at other stores (`#/stock`)
3. Take a simulated payment (`#/register`)
4. See the transfer created (`#/transfers`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `register` | Register | custom | Basket, totals and simulated payment. |
| `stock` | Stock | records-workspace | On-hand by location. |
| `transfers` | Transfers | pipeline | Transfers between stores. |
| `sales` | Sales | analytics | Takings by store and hour. |

## Features
- **Register**: Scan, discount and take payment (simulated).
- **Multi-store stock**: On-hand per location.
- **Transfers**: Move stock between stores.
- **End of day**: Takings and variance per till.

## Built for
Fashion chains, Bike shops, Specialty retailers

<!-- notes -->
