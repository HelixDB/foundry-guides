# Stop your triage agent marking its own homework

Your AI triage agent keeps a record of every run, and the record says it's doing brilliantly. Your postmortems, Slack and email say otherwise. Foundry reads all of it together. When an alert fires, ask what the next run should do, and every line of the answer links to the row or sentence it came from.

For anyone running an AI agent on security alerts, and whoever builds it.

**About half an hour to set up. About $6 of AI. Questions cost cents.**

## What you'll see

Caldmoor Logistics is a made-up freight company. An alert has just fired on one of its web servers: Java started a shell that ran `curl`. Its triage agent has handled alerts like this 79 times. It called 75 of them harmless, and analysts confirmed 74 of its calls. By its own numbers, it should close this one too.

But one of those "harmless" closures, in September, was an attacker. They left a web shell on a server, went unnoticed for nineteen hours, and read three partners' credentials. The alert store still calls that alert benign.

We asked Foundry what the agent should do. The first answer took 95 seconds and cost 54 cents:

> In short, it should not close this alert the way those runs did.
>
> The same pattern was wrongly closed on portal-prd-04 (RUN-2026-03546): the postmortem says the process tree shows whose job it is, not whether the job is still ours, and carrier-sync.sh had been modified [c8].
>
> Do first: run edr_file_timeline on /opt/portal/bin and check whether carrier-sync.sh was modified recently. The agent's default paths for that tool would miss it, so it must be told [c13].

Each `[c…]` opens its source. Nobody pointed it at the postmortem. Without being asked, it also caught what the records get wrong:

| The records say                                 | What Foundry found                                            | Where it found it             |
| ----------------------------------------------- | ------------------------------------------------------------- | ----------------------------- |
| It's the usual scheduled job: close it          | The same alert, closed the same way, was the September breach | A postmortem                  |
| Analysts confirmed those closures               | They were confirmed in a Monday bulk, without opening them    | A shift handover              |
| The access log shows no requests, so it's clean | The logs stopped arriving on 26 October: it's blind           | Slack                         |
| Ring Tomasz, the server's owner                 | Tomasz moved on 12 October. Ring Lucia                        | An email about a patch window |

**Then new information arrived.** The incident lead forwarded a warning from an industry sharing group: at another company, an attacker had reset a file's timestamp, so the file-timeline check came back clean. We dropped the email into Foundry, and minutes later it had read it on its own, with nobody reloading anything. Asked again, in 24 seconds, for 7 cents:

> Yes, it changes the order and tightens the close call.

Now the hash comparison goes first, because the check it had just recommended can be fooled.

**It's not perfect.** It reads better than it counts. Both sessions missed the arithmetic: 40 of the 51 confirmations behind the agent's favourite first step came through in those Monday bulks. Asked for an exact order of steps, it followed the playbook more than the postmortem. Open the citations your decision rests on.

## What you'll build

```mermaid
flowchart LR
  R["Agent runs, steps<br/>and analysts' verdicts"] --> F
  S["Alerts, assets, exceptions,<br/>vulnerability scans"] --> F
  D["Postmortems, Slack, email,<br/>handovers, playbooks, memos"] --> F
  F["Foundry: one graph,<br/>every fact sourced"] --> A["Cited answers,<br/>for you or your agent"]
```

You don't map fields or write rules. Tell your own AI agent a few sentences about your team, and it sets Foundry up.

## Before you start

- **A Foundry workspace** on [Helix Cloud](https://foundry.helix-db.com). [Setup](../../_shared/setup.md) has the details, including running it on your own computer.
- **An AI agent with the Helix MCP and skills.** For Claude Code:

  ```sh
  claude mcp add --transport http helix https://mcp.helix-db.com/mcp   # then /mcp to sign in
  npx skills add HelixDB/skills
  ```

- **This folder.**

## 1. Add your data

Connect the tools your SOC already uses. In Foundry, open **Data** and press **Add data**.

| What you have                                      | Connect it with                                                                 |
| -------------------------------------------------- | ------------------------------------------------------------------------------- |
| Your agent's runs, steps and verdicts              | An API source your agent sends each run to, or the database your harness writes |
| Alerts, detections, CMDB, exceptions, scan results | PostgreSQL, MySQL or Amazon S3, wherever your SIEM and tools put them           |
| SOC channels                                       | Slack                                                                           |
| Postmortems, playbooks and memos                   | Notion or Google Workspace                                                      |
| Cases and tickets                                  | Linear or GitHub                                                                |
| Meeting notes                                      | Granola                                                                         |

Then top up with documents. Anything no connector reaches, such as exported email, shift handovers or a PDF playbook, goes in with **Upload documents**. Notes that name hosts, runs and alerts by their ids are the ones that get found.

**Need a connector we don't have?** [Book a quick chat](https://cal.com/team/helixdb/quick-chat) or email [founders@helix-db.com](mailto:founders@helix-db.com).

**Trying it with our made-up data?** Add the sources under [Where the data comes from](#where-the-data-comes-from), and keep `data/live` back for step 4.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you connected, in your own words. We said:

> Set up Foundry for Caldmoor Logistics. I run the security operations team at Caldmoor Logistics, a European freight group. We run an AI triage agent on our alerts, and every run leaves a record of what it looked at, what it concluded and what an analyst said. When an alert fires, I want to know what earlier runs on alerts like it did and how they turned out, so I can tell the agent what to do first, what to skip, whether it can close it, and who to call if it needs containing. Our SOC database tables, threat intel, run narratives, postmortems, shift handovers, playbooks, memos, Slack, email, meeting notes and threat reading are already uploaded to the Caldmoor Logistics workspace.

It writes the goal, drafts the ontology, loads it and hands you the links, asking before anything that spends. Ours took 18 minutes and $4.65 to draft, then about 12 minutes and $0.92 to load. At busy times the draft can queue first.

<details>
<summary>The goal it wrote</summary>

```text
For Caldmoor Logistics' security operations team, who steer an AI triage agent on alerts. When an alert fires, the duty analyst needs to know what the agent's earlier runs on alerts like it did and how they turned out, to tell the agent what to check first, what to skip, whether it may close the alert, and who to call if it needs containing.

An alert just fired: which earlier alerts are like it (same detection, same host or service, same process chain), and what did the agent's runs on them do, step by step?
How did those runs end: the agent's verdict, what the analyst said, and whether it was reopened, became a case or an incident?
Which steps in those runs decided the outcome, and which were wasted or misleading?
Were any of those closures later found wrong, and what did the postmortem say to do differently?
Which playbook covers this detection, and what have memos, meetings, email or Slack changed in it since?
Is there an exception for this host or detection, and does it still apply?
Who owns the host or service, who is on duty, and who do we call to contain it?
Which open vulnerabilities, known exploited first, and ATT&CK techniques bear on it?

An alert is raised by a detection rule (DET-...) on an asset (by hostname) and may involve an identity. A triage run (RUN-...) works one alert; its steps are the tool calls it made; an analyst gives a verdict on the run. Cases group alerts; incidents (INC-...) have postmortems (PM-...). Run narratives, shift handovers, Slack, email and meeting notes name runs, alerts, hosts, people and incidents by their ids and names. Playbooks (PB-...) say how to handle a detection; memos (SOC-MEMO-...) and later decisions amend them, and the newest guidance wins. An exception holds only within its scope and dates. Vulnerability findings name CVEs, matched to the known exploited list by CVE. Times are UTC.

Leave out: general threat reading is background on techniques, not Caldmoor's own events; don't make entities of its examples.
```

</details>

## 3. See what it built

Open the ontology. Ours had 19 types, such as alerts, runs, steps, hosts, people, exceptions, playbooks and postmortems, joined by 23 links, all drafted from the files.

## 4. Ask it

Open **Analyst** and ask what you'd ask as an alert opens. Say the date: the files run to 2 November 2026. Try the alert above: ALR-2026-118755, on portal-prd-02 at 06:41.

- **It reads the documents first time,** not just the tables.
- **Every claim links to its source.** Click one to see the sentence in its document.
- **It says what it didn't read,** so you know what to ask next.
- **It reads more when you ask.** Ask it to read a playbook or a postmortem in full, and it will.

Then move the file in `data/live` into **Email**, wait a few minutes, and ask whether it changes the call.

## 5. Keep asking

Things we asked on an earlier draft, on 10 November:

- **Who does the CMDB say owns portal-prd-02?** Tomasz Wrona, in 14 seconds. Then ask who really owns it.
- **What's open on portal-prd-02 that CISA lists as exploited?** CVE-2025-24813, added on 1 April 2025, in 9 seconds.
- **What really happened with ALR-2026-115365?** An attack, which the alert store still calls benign, in 22 seconds.
- **How much revenue did the incident cost?** It said it doesn't know, and which source would.

## 6. Use your own data

Once your own tools are connected (step 1), tell your agent about your team, as in step 2.

Then let your triage agent ask Foundry before every run, and send its steps and verdict back after, so the next run learns from this one. That needs Helix Cloud and an API source. `examples/` has a prompt and a loop in code, though we haven't run them yet. Before you rely on it:

- **Ask on the alerts that merit it.** A workspace gets 30 questions an hour and $30 of AI a month.
- **Treat answers as advice, never as actions.** Attackers write some of what it reads, such as command lines and URLs. A person decides on containment.
- **Keep a workspace to people who may read all of it.** Everyone in a workspace can read everything in it.

## Troubleshooting

- **It only counted runs on the same host.** Ask across every host of its kind, and when the verdicts came in.
- **A follow-up treats today as the date.** Say the date again: the files run to 2 November 2026.
- **It names a source loosely,** such as calling a handover a Slack post. Open the citation: it goes to the right document.
- **It can't say who's on duty.** Neither can this data: the rota lives in a wiki that isn't here.
- **The draft is taking a while.** At busy times drafts queue before they start.

## Where the data comes from

Caldmoor Logistics, its people and everything they wrote are made up. The public threat data is real: CISA's list of exploited vulnerabilities, MITRE ATT&CK, and guidance from the NSA and NIST. [data/SOURCES.md](data/SOURCES.md) lists every file's origin and licence.

To try it, add these in **Data**, one set per folder. Keep `data/live` back: it's the email that arrives in step 4.

| Source          | What it holds                                                                                        | Add it                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| SOC database    | Agent runs, steps and verdicts, alerts, detections, assets, people, exceptions, scan findings, cases | Connect PostgreSQL (below), or upload `data/tables/soc` |
| Threat intel    | CISA's exploited-vulnerabilities list and MITRE ATT&CK                                               | Upload `data/tables/threat-intel`                       |
| Postmortems     | Incident reviews                                                                                     | Upload `data/documents/postmortems`                     |
| Run narratives  | Analysts' notes on the agent's runs                                                                  | Upload `data/documents/run-narratives`                  |
| Shift handovers | End-of-shift notes                                                                                   | Upload `data/documents/shift-handovers`                 |
| SOC Slack       | Days of four SOC channels                                                                            | Upload `data/documents/slack`                           |
| Email           | Email threads                                                                                        | Upload `data/documents/email`                           |
| Meetings        | Minutes and transcripts                                                                              | Upload `data/documents/meetings`                        |
| SOC playbooks   | The SOC's runbooks                                                                                   | Upload `data/documents/playbooks`                       |
| SOC memos       | Leadership decisions that change the playbooks                                                       | Upload `data/documents/memos`                           |
| Threat reading  | Public background reading                                                                            | Upload `data/documents/threat-reading`                  |

To connect the SOC database, run Foundry on your own computer ([setup](../../_shared/setup.md)) and start it from this folder with `docker compose -f data/db/compose.yaml up -d --wait`. Then add a PostgreSQL connection: host `soc-assets`, database `soc`, user `foundry_reader`, password `foundry-reader-made-up`, and **Encryption** set to **No TLS**. A local install has no Helix MCP, so set it up in the app instead: **New ontology**, choose the connection and the sets, and paste the goal from step 2. Helix Cloud can't reach your computer, so there, run `data/db/seed.sql` on a PostgreSQL database it can reach, or upload the table files. Our 23 November run used the uploaded files. We last tested the database connection on an earlier version of this data.

To show it to someone, use [DEMO.md](DEMO.md). This is a demo, not security advice.
