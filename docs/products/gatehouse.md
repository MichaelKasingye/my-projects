# No. 103 Gatehouse

> Who can sign in to what, and how.

| | |
|---|---|
| Industry | Cybersecurity |
| AI | Traditional |
| Shell / composition | sidebar / enterprise |
| Type style / radius / density | compact / sm / compact |
| Palette | primary `#1A348F`, secondary `#F4A261`, background `#F5F5F7`, text `#1A1D28` (light) |
| Brand mark | symbol+wordmark: "Gatehouse" + gate |
| Demo user | Samuel Adeyemi, IT administrator (one-click) |
| Personas | IT admin |
| Build status | planned |

## The problem
IT teams provision access app by app, leavers keep access for weeks, and nobody can answer "who has access to payroll?" quickly.

## How we solve it
Users, groups and apps in one directory with MFA policies, so access is granted and revoked in one place and every change is logged.

## Outcome signals (illustrative demo figures)
- **5 min vs 9 days**: Leaver access removed
- **100%**: Apps behind MFA
- **2 h vs 2 weeks**: Access review time

## Hero workflow
Deactivate a leaver, see their app access removed in Applications, and the deactivation recorded in the System log.

## Demo tour
1. Find Jordan Ellis (`#/users`)
2. Deactivate the account (`#/users`)
3. Check payroll app access (`#/apps`)
4. See the event in the log (`#/log`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `users` | Users | records-workspace | Directory of users. |
| `apps` | Applications | custom | Apps and who can access them. |
| `policies` | MFA policies | records-workspace | Sign-in policies. |
| `log` | System log | records-workspace | Events. |

## Features
- **Directory**: Users and groups.
- **Applications**: SSO apps and assignments.
- **MFA policies**: Rules by group and risk.
- **System log**: Every sign-in and change.

## Built for
IT teams, Mid-size companies, Universities

<!-- notes -->
