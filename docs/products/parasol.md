# No. 012 Parasol

> Renters cover in ninety seconds. Claims in a chat.

| | |
|---|---|
| Industry | Insurance |
| AI | AI-first: Conversational quoting (scripted); Instant claim review against policy (scripted) |
| Shell / composition | consumer-web / consumer-app |
| Type style / radius / density | tight-headlines / md / comfortable |
| Palette | primary `#B8324F`, secondary `#2B3A55`, background `#F7F5F5`, text `#281A1D` (light) |
| Brand mark | symbol+wordmark: "Parasol" + parasol |
| Demo user | Zoe Achterberg, Policyholder (one-click) |
| Personas | Policyholder |
| Build status | complete |

## The problem
Getting a home insurance quote takes a 40-field form and a phone call, and filing a claim means waiting days for an adjuster for a stolen bike.

## How we solve it
A conversation that builds the quote as you answer, binds the policy in one step and settles small, clear claims in the same chat.

## Outcome signals (illustrative demo figures)
- **90 s vs 2 days**: Quote to bound policy
- **34%**: Simple claims settled in chat
- **9 vs 42**: Form fields seen by customer

## Hero workflow
Report a stolen bicycle in the claim chat, get an instant simulated decision, and see the claim and payout in Claims and My policy.

## Demo tour
1. Get a renters quote (`#/quote`)
2. Check what your policy covers (`#/policy`)
3. Report a stolen bike in Claim chat (`#/claim`)
4. Find the settled claim (`#/claims`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `quote` | Get a quote | assistant | Conversational quote builder. |
| `policy` | My policy | custom | Coverage, what is left this year, and claims. |
| `claim` | Claim chat | custom | Report and settle a claim in a chat. |
| `claims` | Claims | records-workspace | All claims and their status. |

## Features
- **Quote by conversation**: Answer nine questions; the price updates as you go.
- **Coverage you can read**: Every limit explained in a sentence.
- **Claim chat**: Describe what happened, add a photo, get a decision.
- **Policy wallet**: Documents, limits and claims in one place.

## Built for
Digital insurers, MGAs, Bancassurance partners

<!-- notes -->
