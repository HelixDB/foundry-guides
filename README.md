# Helix Foundry guides

Each guide is a folder of realistic data for one kind of team, and one question that team can't easily answer from any one system. You load the folder into [Helix Foundry](https://foundry.helix-db.com), ask the question in your own words, follow up on what comes back, and open the citations, which link to the row or the sentence each claim came from. Foundry has an agent draft an ontology over your databases, tools and documents, loads it into a Helix graph database, and answers questions about it in **Founder**.

## The guides

| Vertical | Guide | The question | Sources |
| --- | --- | --- | --- |
| [Investigation agents](investigation-agents/README.md) | [Security triage](investigation-agents/security-triage/README.md) | An alert has fired. What did earlier runs find, what should this run do first, and what should it skip? | PostgreSQL alerts, assets and agent runs, CISA's exploited vulnerabilities, MITRE ATT&CK, postmortems, playbooks, Slack, email |
| [Regulation-aware resourcing](regulation-aware-resourcing/README.md) | [Airline crew cover](regulation-aware-resourcing/airline/README.md) | A captain calls in sick on a London City rotation. Who is legal to fly it, and who can get there with the least disruption? | Crew ERP tables (or MySQL), training records, operations manual, UK Regulation 965/2012, AAIB reports, crew notices, line check forms, email, Slack, minutes |
| [Go-to-market motions](gtm/README.md) | [Usage-based expansion](gtm/usage-based-expansion/README.md) | The usage report is out. Who do we call this week to expand, who do we ask for, and what do we pitch? | App tables (or PostgreSQL), Salesforce, Stripe, PostHog and Linear exports, order forms, playbooks, Gong calls, Zendesk tickets, Slack, CRM notes, email |

More guides are coming.

## How to use one

1. Clone this repository, or download it from GitHub, and open the guide's folder. Every path a guide gives is relative to that folder.
2. Set up Foundry on [Helix Cloud](https://foundry.helix-db.com) or on your own computer: [Setup](_shared/setup.md) covers both.
3. Add the guide's data: the documents and table files in its `data/`, or, on your own computer, its database.
4. Tell your own AI agent who you are and what you decide, as the guide's step 2 shows. Through Foundry's MCP (the Helix MCP, or a local install's own) it writes the goal, drafts the ontology and loads it. Without an agent, use **Set up here** and paste the guide's goal.
5. Ask what you'd ask, follow up on what comes back, and open the citations your decision rests on.

Each guide's README records one real session: what was asked, what came back, how long it took, what it cost, and what it missed. To show a guide to someone, use its `DEMO.md`. [Limits](_shared/limits.md) lists Helix Cloud's limits, and where a local install differs.

Each guide's `scripts/verify.mjs` works the expected answer out from its data, and `scripts/build.mjs` rebuilds the data from its sources. Both run with Node 24 from the guide's folder. `verify.mjs` needs nothing else. `build.mjs` also needs the public downloads its `data/SOURCES.md` lists, passed with `--raw`, and a headless Chrome (`CHROME_BIN`) to print its PDFs.

## What's real and what's made up

Every private company, person and document in these guides is made up. Real organisations and people appear only in real public records, such as CISA's catalogue of exploited vulnerabilities and MITRE ATT&CK in the security triage guide. Each guide's `data/SOURCES.md` says exactly what is real, where it came from and its licence.

The guides are demonstrations, never operational, security, legal or investment advice.

## Licence

The code and made-up data in this repository are under the Apache License 2.0 ([LICENSE](LICENSE)). Third-party files keep their own licences, which each guide's `data/SOURCES.md` lists.
