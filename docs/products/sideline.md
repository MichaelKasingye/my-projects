# No. 091 Sideline

> Roster, fixtures and who is coming on Saturday.

| | |
|---|---|
| Industry | Fitness & sports |
| AI | Traditional |
| Shell / composition | topnav / split-hero |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#2E7D32`, secondary `#F9A03F`, background `#F5F7F5`, text `#1A281B` (light) |
| Brand mark | monogram: "SL" |
| Demo user | Coach Ruth Adeyemi, Coach, U12 Harriers (one-click) |
| Personas | Coach, Parent |
| Build status | planned |

## The problem
Coaches chase parents in group chats to find out who can play, and discover on match day that they only have nine players.

## How we solve it
Each fixture asks every player for availability, the coach sees the count, and the chat stays tied to the team.

## Outcome signals (illustrative demo figures)
- **94%**: Availability known by Thursday
- **0 vs 3 per season**: Match-day shortfalls
- **−80%**: Messages in personal chats

## Hero workflow
Mark three players available for Saturday's fixture and post the line-up in chat; the count turns green on Schedule.

## Demo tour
1. Open Saturday's fixture (`#/schedule`)
2. Set three players as available (`#/availability`)
3. See the count on the schedule (`#/schedule`)
4. Post in team chat (`#/chat`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `schedule` | Schedule | records-workspace | Fixtures and training. |
| `availability` | Availability | custom | Who is in for each event. |
| `roster` | Roster | records-workspace | Players and positions. |
| `chat` | Chat | feed | Team chat. |

## Features
- **Roster**: Players, positions and contacts.
- **Schedule**: Fixtures and training.
- **Availability**: Yes, no, maybe per event.
- **Team chat**: Messages for the team.

## Built for
Youth clubs, Amateur leagues, School teams

<!-- notes -->
