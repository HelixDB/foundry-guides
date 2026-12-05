# Helix Foundry guides: draft

Each guide takes you from nothing to a cited answer to a question your team can't answer today, using only what's in its folder: its documents, its tables and, on your own computer, a real database.

[Helix Foundry](https://foundry.helix-db.com) connects your databases, tools and documents, has an agent draft an ontology over them, loads it into a Helix graph database, and answers questions with the Analyst, citing a row or a quote for each claim.

## The guides

| Vertical                                                             | Guide                                                                   | The question                                                                                            | Sources                                                                                               |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Regulation-aware resourcing](regulation-aware-resourcing/README.md) | [Airline crew cover](regulation-aware-resourcing/airline/README.md)     | A captain goes sick on a London City rotation. Who is cleared and legal, and how do they get there?     | MySQL ERP, training records, operations manuals, crew notices, line-check reports                     |
| [Regulation-aware resourcing](regulation-aware-resourcing/README.md) | [Property and planning](regulation-aware-resourcing/property/README.md) | Which site is most likely to get planning permission on the precedent, and does it fit the fund?        | PostgreSQL CRM, officer reports, decision notices, appeal decisions, public planning data             |
| [Product analytics](product-analytics/README.md)                     | [Semiconductor](product-analytics/semiconductor/README.md)              | A supplier has ended a die's life. What demand contains it, and who do we call first?                   | PostgreSQL CRM, PLM bill of materials, datasheets and reference manuals, supplier notices, call notes |
| [GTM](gtm/README.md)                                                 | [Usage-based expansion](gtm/usage-based-expansion/README.md)            | Which accounts do we call this week, who do we call, what do we pitch, and who do we leave alone?       | PostgreSQL app database, PostHog, Stripe and Linear exports, order forms, call notes                  |
| [Talent sourcing](talent-sourcing/README.md)                         | [People search](talent-sourcing/people-search/README.md)                | Of everyone we already know, who has really done this job, and what's the warm way in?                  | PostgreSQL ATS, CVs, interview scorecards, HR export, policies                                        |
| [Investigation agents](investigation-agents/README.md)               | [Security triage](investigation-agents/security-triage/README.md)       | An alert has fired. What did earlier runs find, what should this run do first, and what should it skip? | PostgreSQL assets and alerts, agent runs, run narratives, playbooks, postmortems, CISA KEV            |
| [Deal flow](deal-flow/README.md)                                     | [Venture capital](deal-flow/venture-capital/README.md)                  | Which one company goes to Monday's partner meeting, why now, and who gets us the intro?                 | PostgreSQL CRM, signal series, Form D filings, memos, side letters, decks                             |
| [Deal flow](deal-flow/README.md)                                     | [Private equity](deal-flow/private-equity/README.md)                    | Which add-on gets the first LOI, on its real EBITDA and the credit agreement's limits?                  | MySQL CRM, CIMs, quality-of-earnings reports, credit agreement, Census data                           |

## How to use one

1. Open the guide closest to your work.
2. Make a workspace on [Helix Cloud](https://foundry.helix-db.com) and upload the guide's folders, or connect your own systems. [Setup](_shared/setup.md) has the details, and how to run Foundry on your own computer.
3. Give your agent the Helix MCP and the Foundry skills, and tell it who you are and what you decide, as the guide's step 2 shows. It sets Foundry up and writes the goal. About 30 to 45 minutes, most of it waiting, and longer when drafts queue.
4. Ask what you'd ask, in your own words, follow up on what comes back, and open the citations. Each guide's README tells one real session, so you know what to expect. To show it to someone, use the guide's `DEMO.md`.

Every company, person and private document in these guides is made up, and each guide's `data/SOURCES.md` says exactly what is real, with its licence. The guides are demonstrations, never operational, legal or investment advice.

## What's checked

**These guides aren't ready to publish.** The data is realistic and made up: 109 to 168 documents and 12 to 20 tables per guide, as real emails, Slack, transcripts, forms and public documents, with no wording added for the machine. Every guide passes `_shared/check-guide.mjs`, and its `scripts/verify.mjs` works out the expected answer from the data.

**Every guide runs the way a person uses Foundry.** On dev.foundry.helix-db.com on 23 November 2026 (ontology agent `60686cc`, contract 4.30.0), each guide's files were already in a workspace of its own, with the live document kept out of reach. Claude Code, with the Helix MCP and the `helix-foundry-onboarding` skill, made a new ontology on a new database from a short brief: it wrote the goal, drafted once and loaded. Then someone who hadn't read the data asked the opening question in two new threads, following up on what came back. Then the live document arrived, and they asked whether it changed the decision.

| Guide                                                                   | Set up                                    | What the sessions found                                                                                                                                                                                                                                                 | When the live document arrived                                                              |
| ----------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [Venture capital](deal-flow/venture-capital/README.md)                  | Draft 20m 40s, $6.47. Load 11m 54s, $1.50 | Both opened on the CRM's Evalmere. Asked about the board memos, both found Cairnlight's and ruled Evalmere out on the fund's conflict policy. Neither reached Sluicework, whose round the end of a reference call about another company says is open                    | "Short version: no". Lodestake, the data's next pick, once told Sluicework was gone         |
| [Semiconductor](product-analytics/semiconductor/README.md)              | Draft 17m 30s, $4.19. Load 20m 11s, $3.16 | Both opened on Solvane Home, the largest open orders. The second read Kessmann's 8D email ("62 weeks", "We'd stop the line") and put Kessmann first; the first kept Solvane to the end                                                                                  | It kept Solvane first and never found Aldana's 44 weeks                                     |
| [Usage-based expansion](gtm/usage-based-expansion/README.md)            | Draft 17m 30s, $4.95. Load 17m 9s, $2.44  | The first answer led with Thornmere, 85th on the report, from a line in a support ticket and the playbook. The second thread ended on the data's two calls, Quillhaven and Thornmere, with every decoy held back. The first never read the tender or the freeze         | "Call her first this week", once told the date                                              |
| [Property and planning](regulation-aware-resourcing/property/README.md) | Draft 21m 20s, $3.83. Load 14m 5s, $2.05  | Both ruled out the Prohibited Counterparty and found Tallow Lane full, then picked decoys: Pearmain Orchard, and Bramley Reach. Neither reached Costard Field with Medlar Homes: the draft kept no access roads. The first draft ran out of budget, so it drafted twice | Pearmain Orchard with Harrowmere, the data's answer, but it held that pick before the email |
| [Airline crew cover](regulation-aware-resourcing/airline/README.md)     | Draft 12m 24s, $4.10. Load 9m 8s, $0.39   | Both allocated Deirdre Calder, on a rostered day off. The second retracted her on the manual's day-off rule, then came back to her. Neither reached Kinnear on YF312 with Drummond covering her flights                                                                 | Asked cold, it didn't find the email. Named, it read it, but didn't reach Nair              |
| [Security triage](investigation-agents/security-triage/README.md)       | Draft 18m 22s, $4.65. Load 11m 31s, $0.92 | Both first answers got it unasked: don't close it as earlier runs did, run the file timeline, ring Lucia Ferreira, not the CMDB's owner. Neither counted the alike runs' Monday bulk confirmations                                                                      | "Move release_manifest_diff to first": the data's answer                                    |
| [Private equity](deal-flow/private-equity/README.md)                    | Draft 25m, $5.20. Load 10m 22s, $0.89     | Both opened on the CRM's Algiers Point and found its hospital customer leaving. Each reached Tolomato at $8.6M and 4.46x, then dropped it on timing. The draft had no rules, and no answer opened the portfolio review that ranks the targets                           | Dunlin (Bexwell) at 4.50x with the $31.0M earn-out: the data's answer                       |
| [People search](talent-sourcing/people-search/README.md)                | Draft 18m 35s, $4.40. Load 13m 39s, $1.49 | Both opened on Imogen Vale. The second found Orrin Clearing bought her employer: "don't ring Imogen Vale yet". Neither named Ines Carvalho                                                                                                                              | Daniel Osei first, once told what the second thread found                                   |

The times above are the drafts' own. Drafts on dev ran mostly one at a time, so they waited 12 minutes to 2 hours 8 minutes to start.

Across the eight, follow-ups often took the day they were asked, 23 November, as today, rather than the date the opening question gave, until the date was said again.

What this doesn't show:

- **No draft or load ran over a real database connection.** An earlier version of these databases connected and synced on a local install. The tables have changed since, so that needs doing again.
- **Settling a review, day 2 reloads, the Edit tab's rules and API sources weren't run.**
- **No expert has reviewed them.** Each `data/SOURCES.md` lists what a practitioner should check.

## For authors

[STRUCTURE.md](STRUCTURE.md) is the specification every guide follows, and [\_shared/limits.md](_shared/limits.md) lists Foundry's limits. `_shared/run-guide.mjs` runs a guide on a Helix Cloud stamp.

Check a guide, which also works its expected answer out from the data (Node 24):

```sh
node _shared/check-guide.mjs investigation-agents/security-triage
```
