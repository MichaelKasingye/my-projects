# No. 004 Clarion Notes

> The consult becomes the note. You just review it.

| | |
|---|---|
| Industry | Healthcare & medical technology |
| AI | AI-first: Transcript to SOAP note (simulated); Evidence links from note to transcript; Medication and allergy extraction |
| Shell / composition | workspace-tabs / product-shot |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#7A4F0E`, secondary `#E9C27A`, background `#F8F6F2`, text `#28211A` (light) |
| Brand mark | symbol+wordmark: "Clarion" + bars |
| Demo user | Dr. Nadia Petrov, Family physician (one-click) |
| Personas | Clinician |
| Build status | complete |

## The problem
Clinicians spend up to two hours a day writing notes after clinic. Notes written from memory miss details and push documentation into the evening.

## How we solve it
Clarion listens to the consult and drafts a structured note with every statement linked to the transcript, so review takes a minute.

## Outcome signals (illustrative demo figures)
- **1.5 min vs 9 min**: Documentation time per visit
- **96%**: Notes signed same day
- **−5.2 h per week**: After-hours charting

## Hero workflow
Generate a note from the consult transcript, accept the sections, sign it, and see the encounter marked Signed.

## Demo tour
1. Open the 10:30 encounter (`#/encounters`)
2. Generate the draft note from the transcript (`#/scribe`)
3. Accept the Assessment and sign (`#/review`)
4. See documentation time in Insights (`#/insights`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `encounters` | Encounters | records-workspace | Today's consults and note status. |
| `scribe` | Scribe | custom | Transcript and draft note side by side, with evidence links. |
| `review` | Review & sign | custom | Accept or edit each section and sign the note. |
| `insights` | Insights | analytics | Documentation time and sign-off rates. |

## Features
- **Linked evidence**: Every sentence in the note highlights the transcript lines it came from.
- **Structured sections**: Subjective, Objective, Assessment and Plan drafted separately.
- **Edit and sign**: Accept, edit or reject each section, then sign.
- **Coded output**: Suggested problem codes for the clinician to confirm.

## Built for
Primary care clinics, Emergency departments, Outpatient specialty groups

<!-- notes -->
