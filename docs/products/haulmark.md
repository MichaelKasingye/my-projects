# No. 048 Haulmark

> Post a load. Book a truck. Know the rate.

| | |
|---|---|
| Industry | Logistics & supply chain |
| AI | AI-enhanced: Rate suggestion from lane history (simulated) |
| Shell / composition | workspace-tabs / story |
| Type style / radius / density | display-heavy / sm / comfortable |
| Palette | primary `#B23A48`, secondary `#2F4858`, background `#F7F5F5`, text `#281A1C` (light) |
| Brand mark | wordmark: "HAULMARK" |
| Demo user | Tanya Brooks, Shipper (one-click) |
| Personas | Shipper, Carrier |
| Build status | planned |

## The problem
Shippers call brokers to find a truck and carriers drive empty back-hauls, while rates are negotiated by phone with no visibility.

## How we solve it
A load board with instant rates: shippers post, carriers filter by lane and book, and the load is tracked through pickup and delivery.

## Outcome signals (illustrative demo figures)
- **11 min vs 3 h**: Time to cover a load
- **−14%**: Empty miles for carriers
- **0**: Rate disputes

## Hero workflow
As a shipper, post a Dallas to Memphis reefer load; switch to carrier, book it, and move it to Delivered.

## Demo tour
1. Post a Dallas → Memphis load (`#/post`)
2. Find it on the load board (`#/board`)
3. Book it as a carrier (`#/board`)
4. Move it through to Delivered (`#/hauls`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `board` | Load board | records-workspace | Open loads. |
| `post` | Post a load | custom | Create a load with a suggested rate. |
| `hauls` | My hauls | pipeline | Booked loads by stage. |
| `lanes` | Lanes | analytics | Lane rates over time. |

## Features
- **Post a load**: Lane, equipment, weight, window.
- **Load board**: Filter by origin, destination and equipment.
- **Instant rates**: Suggested rate per lane.
- **Haul tracking**: Booked, at pickup, in transit, delivered.

## Built for
Shippers, Owner-operators, Small carriers

<!-- notes -->
