# No. 005 Sorrel

> Understand your symptoms. Know where to go next.

| | |
|---|---|
| Industry | Healthcare & medical technology |
| AI | AI-first: Adaptive question flow (scripted); Care-level suggestion (scripted) |
| Shell / composition | mobile-frame / story |
| Type style / radius / density | large-numerals / md / comfortable |
| Palette | primary `#2F6E3B`, secondary `#E6B655`, background `#F5F7F5`, text `#1A281D` (light) |
| Brand mark | wordmark: "sorrel" |
| Demo user | Hana Kowalski, Member (one-click) |
| Personas | Member |
| Build status | complete |

## The problem
People with new symptoms either ignore something serious or go to emergency for something a pharmacist could handle. Both cost money and time.

## How we solve it
A guided set of questions that ends with possible causes, how urgent they are and the right place to go, always with a clear disclaimer.

## Outcome signals (illustrative demo figures)
- **89%**: Assessments completed
- **41%**: Directed to self-care or pharmacy
- **3 min 40 s**: Average assessment time

## Hero workflow
Complete an assessment for a headache with fever, get a care-level result and see it saved in History.

## Demo tour
1. Start an assessment for headache (`#/assess`)
2. Answer the follow-up questions (`#/assess`)
3. Read the care-level result (`#/result`)
4. Find it in History (`#/history`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `assess` | Assess | custom | Guided symptom questions, one at a time. |
| `result` | Result | custom | Care level and possible causes. |
| `history` | History | records-workspace | Past assessments. |
| `profile` | Profile | custom | Age, conditions and medicines used in assessments. |

## Features
- **One question at a time**: Short, plain questions that adapt to your answers.
- **Care level first**: The result leads with where to go: self-care, pharmacy, GP or emergency.
- **Possible causes, ranked**: Shown with how common they are for people like you.
- **Share with a clinician**: A summary you can hand to whoever sees you.

## Built for
Health insurers, Public health services, Pharmacy networks

<!-- notes -->
