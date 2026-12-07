# No. 007 Corbel EHR

> Charting, scheduling and billing for small practices.

| | |
|---|---|
| Industry | Healthcare & medical technology |
| AI | AI-enhanced: Code suggestions from chart text (scripted) |
| Shell / composition | icon-rail / metrics-led |
| Type style / radius / density | tabular-data / sm / compact |
| Palette | primary `#8E2443`, secondary `#F0C3CC`, background `#F8F5F5`, text `#2A1A1E` (light) |
| Brand mark | symbol+wordmark: "Corbel" + corbel |
| Demo user | Dr. Samira Haddad, Physician (one-click) |
| Personas | Physician, Front desk |
| Build status | complete |

## The problem
Small practices juggle a scheduling tool, a charting tool and a billing spreadsheet. Missed codes and unsigned charts cost them up to 8% of revenue.

## How we solve it
Corbel keeps the visit, the chart and the claim on one record, and flags unsigned charts and missing codes before claims go out.

## Outcome signals (illustrative demo figures)
- **2% vs 11%**: Claims sent with missing codes
- **0 vs 14**: Unsigned charts at day end
- **−6 min per patient**: Intake time at front desk

## Hero workflow
Add a missing billing code from the chart, sign it, and see the claim move to Ready in Billing.

## Demo tour
1. Open the 10:20 appointment (`#/day`)
2. Add a code and sign the chart (`#/chart`)
3. See the claim become Ready (`#/billing`)
4. Check open charts in Practice (`#/practice`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `day` | Day sheet | scheduler | Today's appointments and status. |
| `chart` | Chart | custom | Patient chart with vitals, problems and visit note. |
| `billing` | Billing | ledger | Claims, codes and payment status. |
| `intake` | Intake | records-workspace | Submitted intake forms awaiting review. |
| `practice` | Practice | analytics | Revenue, open charts and code accuracy. |

## Features
- **Day sheet**: Today's schedule with intake and chart status.
- **Charting**: Problem list, vitals and visit notes in one view.
- **Billing codes**: Suggested codes checked before the claim is created.
- **Digital intake**: Patients complete forms before arriving.

## Built for
Independent physicians, Physiotherapy practices, Small multi-specialty clinics

<!-- notes -->
