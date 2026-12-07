# No. 002 Ondra Visit

> See a clinician from home in under twenty minutes.

| | |
|---|---|
| Industry | Healthcare & medical technology |
| AI | AI-enhanced: Intake summary drafted for the clinician (scripted); Queue time estimate |
| Shell / composition | consumer-web / consumer-app |
| Type style / radius / density | tight-headlines / md / comfortable |
| Palette | primary `#0E6F6E`, secondary `#E8A33D`, background `#F5F7F7`, text `#1A2828` (light) |
| Brand mark | wordmark: "ondra" |
| Demo user | Lucas Ferreira, Patient (one-click) |
| Personas | Patient, Clinician |
| Build status | complete |

## The problem
People with minor illnesses wait days for an in-person slot or sit in urgent care for hours, and clinics lose track of who is waiting for a remote call.

## How we solve it
Book a virtual visit, wait in a visible queue with an honest time estimate, consult by video and leave with a written summary.

## Outcome signals (illustrative demo figures)
- **17 min vs 2 days**: Median wait to consult
- **72%**: Visits resolved without referral
- **4% vs 18%**: No-show rate

## Hero workflow
Book a visit for a sore throat, wait in the queue, join the consult and see the new summary in My visits.

## Demo tour
1. Book a visit for a sore throat (`#/book`)
2. Watch your place in the waiting room (`#/waiting`)
3. Join the consult and end the visit (`#/consult`)
4. Read the visit summary (`#/visits`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `book` | Book a visit | custom | Choose a reason, answer five intake questions and join the queue. |
| `waiting` | Waiting room | custom | Your place in the queue and the estimated wait. |
| `consult` | Consult | custom | Simulated video consult with notes and chat. |
| `visits` | My visits | records-workspace | Past visit summaries. |

## Features
- **Short intake**: Five questions so the clinician starts informed.
- **Honest waiting room**: Your position and estimated wait update as the queue moves.
- **Consult room**: Simulated video with notes, chat and shared images.
- **Visit summary**: Diagnosis notes, advice and follow-up in plain language.

## Built for
Employer health plans, Telehealth clinics, Pharmacy chains offering minor-ailment care

<!-- notes -->
