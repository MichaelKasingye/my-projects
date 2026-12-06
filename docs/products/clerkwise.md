# No. 099 Clerkwise

> Permits and licences, from application to issue.

| | |
|---|---|
| Industry | Government & public sector |
| AI | AI-enhanced: Completeness check on submission (scripted) |
| Shell / composition | workspace-tabs / enterprise |
| Type style / radius / density | tabular-data / none / compact |
| Palette | primary `#4A4E69`, secondary `#C9ADA7`, background `#F5F6F7`, text `#1E1F25` (light) |
| Brand mark | monogram: "CW" |
| Demo user | Daniel Osei, Permit technician (one-click) |
| Personas | Permit technician, Applicant |
| Build status | planned |

## The problem
Permit applicants wait weeks without knowing which department holds their file, and staff pass paper folders between desks.

## How we solve it
Each application is a case with parallel reviews, inspections and fees, and the applicant sees exactly which step is next.

## Outcome signals (illustrative demo figures)
- **12 vs 38**: Days to issue a building permit
- **−66%**: Status calls from applicants
- **4 departments**: Reviews done in parallel

## Hero workflow
Approve the fire review on case BP-2291, pass its inspection, issue the permit and see days-to-issue in Throughput.

## Demo tour
1. Open case BP-2291 (`#/cases`)
2. Approve the fire review (`#/case`)
3. Issue the permit (`#/case`)
4. Check throughput (`#/throughput`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `cases` | Cases | records-workspace | Permit applications. |
| `case` | Case file | custom | Reviews, inspections and fees for a case. |
| `inspections` | Inspections | scheduler | Inspection calendar. |
| `throughput` | Throughput | analytics | Days to issue and backlog. |

## Features
- **Applications**: Online submission with documents.
- **Reviews**: Planning, building, fire in parallel.
- **Inspections**: Schedule and result.
- **Fees**: Calculated and paid (simulated).

## Built for
City permitting offices, Counties, Licensing boards

<!-- notes -->
