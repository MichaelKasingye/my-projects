# No. 047 Labelhouse

> Rates compared, labels printed, all orders at once.

| | |
|---|---|
| Industry | Logistics & supply chain |
| AI | Traditional |
| Shell / composition | topnav / product-shot |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#3C4F76`, secondary `#DDA15E`, background `#F5F6F7`, text `#1B1F28` (light) |
| Brand mark | monogram: "Lh" |
| Demo user | Omar Farouk, Shipping lead (one-click) |
| Personas | Seller |
| Build status | planned |

## The problem
Sellers copy addresses into carrier websites one order at a time and overpay because they never compare rates.

## How we solve it
Orders flow in, rates from several carriers are compared side by side, and a whole batch of labels is created in one go.

## Outcome signals (illustrative demo figures)
- **−$1.12**: Shipping cost per parcel
- **20 min vs 3 h**: Time to ship 100 orders
- **−90%**: Address errors

## Hero workflow
Select four orders, choose the cheapest rate per parcel, create a batch, and see the orders move to Tracking.

## Demo tour
1. Select four awaiting orders (`#/orders`)
2. Compare rates (`#/rates`)
3. Create the label batch (`#/batches`)
4. See them in Tracking (`#/tracking`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `orders` | Orders | records-workspace | Orders awaiting shipment. |
| `rates` | Rates | custom | Compare carrier rates for selected orders. |
| `batches` | Batches | custom | Label batches. |
| `tracking` | Tracking | records-workspace | Shipped parcels. |

## Features
- **Order import**: Orders from your shop (simulated).
- **Rate compare**: Carriers and services side by side.
- **Batch labels**: Create labels for many orders.
- **Tracking**: Status for every parcel.

## Built for
Online sellers, Fulfilment centres, Subscription boxes

<!-- notes -->
