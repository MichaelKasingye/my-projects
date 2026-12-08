# No. 040 Relay Kitchen

> Every delivery app in one queue, one menu.

| | |
|---|---|
| Industry | Restaurants & food services |
| AI | Traditional |
| Shell / composition | workspace-tabs / metrics-led |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#0B7A71`, secondary `#F4A259`, background `#F5F7F7`, text `#1A2827` (light) |
| Brand mark | monogram: "RK" |
| Demo user | Yara Haddad, Kitchen manager (one-click) |
| Personas | Kitchen manager |
| Build status | complete |

## The problem
Kitchens run four tablets for four delivery apps, re-key every order into the POS and forget to mark a sold-out item on two of them.

## How we solve it
All delivery orders arrive in one queue and go straight to the kitchen, and switching an item off updates every channel at once.

## Outcome signals (illustrative demo figures)
- **1 vs 4**: Tablets on the counter
- **0**: Orders re-keyed
- **−83%**: Sold-out complaints

## Hero workflow
Snooze the Halloumi Wrap, watch it sync to every channel, then accept and complete an order in the queue.

## Demo tour
1. Accept the newest order (`#/orders`)
2. Snooze Halloumi Wrap (`#/menu`)
3. Check channel sync status (`#/channels`)
4. Compare channel fees (`#/report`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `orders` | Orders | pipeline | Incoming orders by stage. |
| `menu` | Menu | custom | One menu with channel sync status. |
| `channels` | Channels | records-workspace | Connected channels (simulated). |
| `report` | Report | analytics | Sales and fees by channel. |

## Features
- **Unified queue**: Orders from all channels.
- **Menu sync**: One menu, pushed to every channel.
- **Snooze items**: Mark sold out everywhere.
- **Channel report**: Sales and fees per channel.

## Built for
Delivery-heavy restaurants, Dark kitchens, QSR franchises

<!-- notes -->
