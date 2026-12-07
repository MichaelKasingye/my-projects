# No. 001 Halden Care

> Your results, records and care team in one calm place.

| | |
|---|---|
| Industry | Healthcare & medical technology |
| AI | AI-enhanced: Plain-language summaries of lab values (scripted); Message routing suggestions |
| Shell / composition | sidebar / split-hero |
| Type style / radius / density | standard / sm / comfortable |
| Palette | primary `#1D5FA8`, secondary `#2E8C83`, background `#F5F6F7`, text `#1A2128` (light) |
| Brand mark | symbol+wordmark: "Halden" + cross |
| Demo user | Amara Okafor, Patient (one-click) |
| Personas | Patient, Care coordinator |
| Build status | complete |

## The problem
Patients phone the front desk to ask about results, refills and appointment times. Each call takes a clinic 6 to 9 minutes and refills wait days for a callback.

## How we solve it
One portal where results arrive with plain-language context, refills are requested in two taps and every message lands with the right care team.

## Outcome signals (illustrative demo figures)
- **4 h vs 3 days**: Refill request to approval
- **38 per week**: Front-desk calls avoided
- **81%**: Results opened within 24 h

## Hero workflow
Request a prescription refill; the request appears in Medications, on the Overview timeline and as a pharmacy message.

## Demo tour
1. Open your latest lab result and read its trend (`#/results`)
2. Request a refill for Atorvastatin 20 mg (`#/medications`)
3. See the refill on your Overview timeline (`#/overview`)
4. Book a follow-up appointment (`#/appointments`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `overview` | Overview | custom | Your week of care at a glance: next visit, new results, open requests. |
| `results` | Results | records-workspace | Lab results with reference ranges and trends. |
| `medications` | Medications | custom | Active prescriptions with refill requests and their status. |
| `messages` | Messages | inbox | Secure conversations with your care team. |
| `appointments` | Appointments | scheduler | Your next visits and free slots with your GP and nurse. |

## Features
- **Results with context**: Each lab value is plotted against its reference range with the previous three readings.
- **Two-tap refills**: Request a refill from the medication list; status follows the request through the pharmacy.
- **Messages that reach the right person**: Pick a topic and the message is routed to nursing, billing or your clinician.
- **Appointments in context**: Upcoming visits show what to bring and which results will be discussed.

## Built for
Primary care networks, Specialist outpatient clinics, Regional hospital groups

<!-- notes -->
