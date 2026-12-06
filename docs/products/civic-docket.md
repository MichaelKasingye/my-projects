# No. 097 Civic Docket

> Agendas, notices and records residents can actually find.

| | |
|---|---|
| Industry | Government & public sector |
| AI | AI-enhanced: Plain-language item summaries (scripted) |
| Shell / composition | topnav / editorial |
| Type style / radius / density | standard / none / comfortable |
| Palette | primary `#24476B`, secondary `#B5562D`, background `#F5F6F7`, text `#1A2128` (light) |
| Brand mark | symbol+wordmark: "Civic Docket" + column |
| Demo user | Patricia Moreno, City clerk (one-click) |
| Personas | Clerk, Resident |
| Build status | planned |

## The problem
Councils publish agendas as PDFs buried on websites, residents miss decisions that affect them, and clerks assemble packets by hand.

## How we solve it
Clerks build agendas from items, publish them with one click, notify subscribers by topic, and every decision joins a searchable record.

## Outcome signals (illustrative demo figures)
- **1 h vs 1 day**: Agenda packet preparation
- **8,400**: Residents subscribed to topics
- **62%**: Records requests self-served

## Hero workflow
Add a zoning item to the council agenda, publish it, and see subscribers notified in Notifications.

## Demo tour
1. Open the 14 January council meeting (`#/meetings`)
2. Add the zoning item to the agenda (`#/agenda`)
3. Publish and notify subscribers (`#/agenda`)
4. See the notice sent (`#/notify`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `meetings` | Meetings | records-workspace | Upcoming and past meetings. |
| `agenda` | Agenda builder | custom | Build and publish an agenda. |
| `notify` | Notifications | feed | Notices sent to residents. |
| `record` | Public record | records-workspace | Decisions and documents. |

## Features
- **Agenda builder**: Items, attachments, order.
- **Notifications**: Residents subscribe by topic (simulated).
- **Meetings**: Calendar and minutes.
- **Public record**: Search decisions and documents.

## Built for
City councils, County boards, School districts

<!-- notes -->
