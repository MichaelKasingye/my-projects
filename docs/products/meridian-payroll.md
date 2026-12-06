# No. 094 Meridian Payroll

> Hire and pay people in any country, compliantly.

| | |
|---|---|
| Industry | HR & recruitment |
| AI | AI-enhanced: Contract clause suggestions by country (scripted) |
| Shell / composition | topnav / metrics-led |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#316973`, secondary `#E76F51`, background `#F5F7F7`, text `#1A2628` (light) |
| Brand mark | symbol+wordmark: "MERIDIAN" + meridian |
| Demo user | Hannah Weiss, People operations (one-click) |
| Personas | People ops, Finance |
| Build status | planned |

## The problem
Companies hiring abroad juggle local lawyers, payroll bureaus and wire transfers, and onboarding one person in a new country takes six weeks.

## How we solve it
Pick a country, follow its onboarding checklist, generate the right contract and pay employees and contractors in local currency (simulated).

## Outcome signals (illustrative demo figures)
- **6 days vs 6 weeks**: Onboarding in a new country
- **8**: Countries supported in demo
- **0**: Late contractor payments

## Hero workflow
Complete the onboarding checklist for a new engineer in Portugal; she appears in Team and in next month's cost overview.

## Demo tour
1. Start onboarding in Portugal (`#/onboard`)
2. Complete the checklist (`#/onboard`)
3. Approve a contractor invoice (`#/invoices`)
4. See cost by country (`#/overview`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `team` | Team | records-workspace | People by country and type. |
| `onboard` | Onboarding | custom | Country checklist for a new hire. |
| `invoices` | Invoices | ledger | Contractor invoices. |
| `overview` | Overview | analytics | Cost by country and currency. |

## Features
- **Country guides**: Checklists per country.
- **Contracts**: Employee and contractor templates.
- **Invoices**: Contractors submit, you approve.
- **Payments**: Multi-currency runs (simulated).

## Built for
Remote-first companies, Startups, Scale-ups

<!-- notes -->
