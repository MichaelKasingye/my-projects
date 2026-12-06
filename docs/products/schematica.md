# No. 058 Schematica

> Procedures, wiring and labour times for the bay.

| | |
|---|---|
| Industry | Automotive |
| AI | AI-enhanced: Fault code to procedure matching (scripted) |
| Shell / composition | icon-rail / product-shot |
| Type style / radius / density | compact / none / compact |
| Palette | primary `#3A506B`, secondary `#F0A202`, background `#F5F6F7`, text `#1B2127` (light) |
| Brand mark | wordmark: "SCHEMATICA" |
| Demo user | Jamal Price, Technician (one-click) |
| Personas | Technician |
| Build status | planned |

## The problem
Technicians search forums for a wiring diagram and guess labour times, so jobs are underquoted and diagnosis takes twice as long.

## How we solve it
Pick the vehicle, follow a step-by-step diagnostic, trace the circuit on an interactive diagram and quote with the standard labour time.

## Outcome signals (illustrative demo figures)
- **38 min vs 1 h 25**: Diagnosis time
- **−44%**: Underquoted jobs
- **−18%**: Comebacks

## Hero workflow
Follow the P0171 procedure, record the result of each step, trace the MAF circuit, and add the job to the labour quote.

## Demo tour
1. Select the 2019 Arden 2.0 (`#/vehicle`)
2. Work through fault P0171 (`#/diagnose`)
3. Highlight the MAF circuit (`#/wiring`)
4. Add the job to a quote (`#/labour`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `vehicle` | Vehicle | custom | Select a vehicle. |
| `diagnose` | Diagnose | custom | Step-by-step procedure by fault code. |
| `wiring` | Wiring | custom | Interactive wiring diagram. |
| `labour` | Labour times | records-workspace | Standard labour by job. |

## Features
- **Vehicle selector**: Year, make, model, engine.
- **Diagnostics**: Step-by-step by fault code.
- **Wiring diagrams**: Highlight a circuit end to end.
- **Labour times**: Standard hours per job.

## Built for
Independent garages, Technical colleges, Fleet workshops

<!-- notes -->
