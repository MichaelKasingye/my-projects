# No. 105 Strongroom

> A vault for the passwords your team shares.

| | |
|---|---|
| Industry | Cybersecurity |
| AI | Traditional |
| Shell / composition | icon-rail / story |
| Type style / radius / density | standard / md / comfortable |
| Palette | primary `#0D4351`, secondary `#E36414`, background `#F5F7F7`, text `#1A2528` (light) |
| Brand mark | symbol+wordmark: "Strongroom" + vaultdoor |
| Demo user | Demo User, Team member (one-click) |
| Personas | Team member, Admin |
| Build status | planned |

## The problem
Teams share passwords in chat and spreadsheets, reuse weak ones and have no idea which accounts are exposed when someone leaves.

## How we solve it
Shared vaults with access by person, a health report that flags weak and reused items, and changes logged. Demo items are fictional.

## Outcome signals (illustrative demo figures)
- **−92%**: Reused passwords
- **0**: Shared via chat
- **94 / 100**: Health score

## Hero workflow
Regenerate the weak password on a demo item, and see the health score rise and the item leave the weak list.

## Demo tour
1. Open the Health report (`#/health`)
2. Open a weak demo item (`#/item`)
3. Generate a strong password (`#/item`)
4. See the score rise (`#/health`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `vault` | Vault | records-workspace | Fictional demo items. |
| `item` | Item | custom | Item detail with generator. |
| `sharing` | Sharing | custom | Who can access each vault. |
| `health` | Health | custom | Weak and reused items. |

## Features
- **Vaults**: Personal and shared.
- **Items**: Logins, notes, keys (fictional only).
- **Sharing**: Access by member.
- **Health**: Weak, reused and old items.

## Built for
Small teams, Agencies, IT departments

<!-- notes -->
