# No. 021 Kilimo Line

> Prices, loans and advice on any phone.

| | |
|---|---|
| Industry | Agriculture |
| AI | Traditional |
| Shell / composition | mobile-frame / split-hero |
| Type style / radius / density | compact / none / compact |
| Palette | primary `#3A7D44`, secondary `#D4A017`, background `#F5F7F5`, text `#1A281C` (light) |
| Brand mark | monogram: "KL" |
| Demo user | Esther Chebet, Farmer, Uasin Gishu (one-click) |
| Personas | Farmer, Operator |
| Build status | complete |

## The problem
Farmers sell to the first trader at the farm gate because they don't know the market price, and most own basic phones without data.

## How we solve it
A short-code menu that shows today's prices, offers input loans and sends advice by text, all on a basic phone.

## Outcome signals (illustrative demo figures)
- **+18%**: Price received vs farm gate
- **2 min**: Loan application time
- **82%**: Farmers on basic phones

## Hero workflow
Dial the menu, apply for a fertiliser loan, and see the application in Loans and the confirmation text in Advice.

## Demo tour
1. Dial *384# on the phone (`#/menu`)
2. Check the maize price in Eldoret (`#/menu`)
3. Apply for a fertiliser loan (`#/menu`)
4. See it in Loans (`#/loans`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `menu` | Phone menu | custom | Dial *384# and navigate the menu. |
| `prices` | Market prices | records-workspace | Prices by crop and market (KES). |
| `loans` | Loans | ledger | Applications and repayments. |
| `advice` | Advice | feed | Text messages sent to farmers. |

## Features
- **Market prices**: Today's price by crop and market.
- **Input loans**: Apply and repay through the menu.
- **Advice by text**: Planting and pest advice by crop.
- **Works offline**: Session-based menus need no data.

## Built for
Mobile network operators, Agri-lenders, Farmer cooperatives

<!-- notes -->
