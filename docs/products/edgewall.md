# No. 104 Edgewall

> DNS, firewall rules and traffic at the edge.

| | |
|---|---|
| Industry | Cybersecurity |
| AI | AI-enhanced: Bot score (simulated) |
| Shell / composition | topnav / metrics-led |
| Type style / radius / density | large-numerals / sm / compact |
| Palette | primary `#C25C0E`, secondary `#3D5A80`, background `#F7F6F5`, text `#28201A` (light) |
| Brand mark | wordmark: "edgewall" |
| Demo user | Lucía Herrera, Web operations (one-click) |
| Personas | Web admin |
| Build status | planned |

## The problem
Small teams running a website get hit by bot floods and injection attempts, and editing DNS or firewall rules feels risky.

## How we solve it
DNS, WAF rules and traffic in one place, with a rule preview that shows how many recent requests it would have blocked.

## Outcome signals (illustrative demo figures)
- **98.6%**: Malicious requests blocked
- **0 with preview**: Rule mistakes
- **−41%**: Origin load

## Hero workflow
Create a WAF rule blocking the /wp-login path, preview its impact, deploy it, and see blocked requests rise in Traffic.

## Demo tour
1. See the spike in Traffic (`#/traffic`)
2. Write a rule for /wp-login (`#/waf`)
3. Preview and deploy it (`#/waf`)
4. See blocked events (`#/events`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `traffic` | Traffic | analytics | Requests and threats. |
| `dns` | DNS | records-workspace | DNS records. |
| `waf` | Firewall rules | custom | Rules with preview. |
| `events` | Security events | records-workspace | Blocked requests. |

## Features
- **DNS**: Records with proxy status.
- **WAF rules**: Expressions with preview.
- **Traffic**: Requests, threats and countries.
- **Rate limits**: Per path limits.

## Built for
Web teams, Agencies, SaaS companies

<!-- notes -->
