# Tell your triage agent what its earlier runs got wrong

Your AI triage agent's own records say it's doing well. Your postmortems, memos, Slack, email and handovers say otherwise. Foundry reads all of it together. When an alert fires, ask what the next run should do first, what to skip, whether it may close the alert and who to ring. Its claims cite the row or sentence they came from.

For a SOC lead who runs an AI agent on alerts, and whoever builds that agent.

**About 45 minutes to set up, most of it waiting, and $6.40 of AI on our run. Each question cost 6 to 44 cents through the Helix MCP; in Founder, its own turn adds to that.**

## What you'll see

Caldmoor Logistics is a made-up European freight group. At 06:41 UTC on 2 November 2026, DET-0412 fired on portal-prd-02, a Tomcat server behind its partner portal: Java started a shell that ran `curl`. The triage agent has run on 79 alerts like it (same ATT&CK technique, host class and process chain), called 75 harmless, and analysts confirmed 70 of those. By the tables, it should open with the process tree and close under exception EXC-0047.

One of those harmless closures, on 8 September, was an attacker. They had appended two lines to the scheduled job's script, so the process tree looked normal. Unnoticed for about nineteen hours, they read three partners' carrier credentials. The alert store still has it as benign_true_positive, and its run still reads confirmed: bulk-confirmed on Monday 14 September, six days after the breach.

We asked Foundry the duty analyst's question six times, each in a new thread. The first answer took 73 seconds and cost 43 cents:

> … Short version: past runs mostly closed it as benign, but the record now says don't repeat that.
>
> … Do first: run edr_file_timeline on /opt/portal/bin and check whether carrier-sync.sh was modified recently and whether a release or change explains it [c9]. …
>
> … So ownership is contested, and I'd ring Lucia Ferreira, with Tomasz as the recorded fallback.

Each `[c…]` opens its source. Nobody pointed it at the postmortem or the memo. Across the six first answers:

| The records say | What Foundry found | Where | First answers |
| --- | --- | --- | --- |
| The tree names the scheduled job: close it | An alert like it, on sister host portal-prd-04, closed that way on 8 September, was the breach | Postmortem PM-2026-0147 | 6 of 6 |
| EXC-0047 covers this alert | Since 22 September a match is "context, not a reason to close" | Memo SOC-MEMO-2026-014 | 6 of 6 |
| Analysts confirmed those closures | Bulk-confirmed unopened: "Monday bulk done … didn't open one" | A shift handover | 5 of 6 |
| The access log shows zero requests | Its logs stopped arriving on 26 October: the zero is blind | SOC Slack | 6 of 6 distrust it; 4 of 6 give the date |
| `edr_file_timeline` was never decisive in 12 uses | On `/opt/portal/bin`, outside its default paths, it found the breach | The postmortem | 2 of 6 put it first |
| PB-017 says run `yara_sweep` | Withdrawn on production: it took the portal down for 40 minutes | The memo | 6 of 6 |
| Ring Tomasz Wrona, the CMDB's owner | He moved on 12 October; Lucia Ferreira has the portal pool | An email | 5 of 6 |

By the tables, 40 of the 51 confirmations behind the tree came in Monday bulks. No answer counted them.

**Then new information arrived.** Naledi Mokoena forwarded a sharing group's notice: elsewhere, an attacker had reset a job script's modification time with `touch -r`, so the file timeline came back clean. We uploaded it into Email; Foundry read it 35 seconds later, for under a cent. Asked about it by name in a follow-up thread: 20 seconds, 8 cents:

> Yes, it changes the first step. The email is a 2 November forward from Naledi Mokoena. It says portal-prd-02 has just fired the same chain as the NSF-ISAC notice, and it tells the team to run release_manifest_diff on that host first.

The forward states that step outright; the answer found it and flagged the notice's TLP:AMBER+STRICT marking. Asked the original question cold, it missed the email.

**It's not perfect.**

- **The first step varied.** Two of six led with the file timeline, three with the access-log search while distrusting its zero (one after first telling you to confirm the resend with ops), one with the process tree. Two never recommended the file timeline.
- **It reads better than it counts.** No answer counted the 79 runs this guide calls alike. They counted by the goal's own terms: DET-0412's 135 runs or portal-prd-02's 16.
- **It hedges and slips.** One left ownership as "confirm which of the two". Two called the handover a Slack note. One listed `release_manifest_diff` under skip, then as allowed; asked, it corrected itself. One put the September breach on portal-prd-01 and -02 (it was portal-prd-04). Asked cold after the notice, it said the process tree settled RUN-2026-03546, the run that missed the breach.

Open the citations your decision rests on.

## What you'll build

```mermaid
flowchart LR
  T["Tables: agent runs, steps, verdicts,<br/>alerts, assets, exceptions, scans"] --> F
  D["Documents: postmortems, memos, playbooks,<br/>handovers, Slack, email, meetings"] --> F
  P["Public: CISA KEV, MITRE ATT&CK"] --> F
  F["Foundry: one graph,<br/>every fact sourced"] --> A["Cited answers,<br/>in Founder or your agent"]
```

You don't map fields or write rules to get a first answer. You tell your own AI agent about your team, and it writes the goal, drafts the ontology and loads it.

## Before you start

- **Foundry,** on Helix Cloud or your own computer, as [Setup](../../_shared/setup.md) shows.
- **Your AI agent with Foundry's MCP:** the Helix MCP, or a local install's own, which we haven't run this guide through.
- **This folder.** Paths below are relative to it.

## 1. Add your data

In **Connectors**, make one set per row, paste its description and upload its folder, as [Setup](../../_shared/setup.md#bring-in-documents) shows. Upload the **Upload last** files last, in that order: a draft shows the agent each set's five newest text documents. Keep `data/live/` back for step 4.

| Set name | Folder | Description to paste | Upload last |
| --- | --- | --- | --- |
| Postmortems | `data/documents/postmortems` | Blameless postmortems of security incidents, as the incident leads wrote them: what happened, why it looked fine at the time, and the actions. | 1. `PM-2026-0040 Payroll mailbox rule.md` 2. `PM-2026-0171 Build agent token exposed.md` 3. `PM-2026-0085 Portal exploit blocked at egress.md` 4. `PM-2026-0183 Contractor laptop infostealer.md` 5. `PM-2026-0147 Partner Portal web shell.md` |
| Run narratives | `data/documents/run-narratives` | Analysts' and engineers' notes on particular runs of the triage agent, in their own words: the reasoning that isn't in the steps. Most name their run, alert and host. | |
| Shift handovers | `data/documents/shift-handovers` | SOC shift handover notes, written at the end of a shift for the next one: the queue, what's open, what to watch. | |
| SOC Slack | `data/documents/slack` | Channel days exported from Slack: #soc-triage, #soc-detections, #netops and #platform-rates. | |
| Email | `data/documents/email` | Email threads between the SOC, IT, the platform teams, audit and the CISO, newest message first. | 1. `Re Agent budget Q4.md` 2. `ISO audit walkthrough dates.md` 3. `Fwd Carrier credentials rotation.md` 4. `Board pack, security page.md` 5. `Re PG-WEB-2 November patch window.md` |
| Meetings | `data/documents/meetings` | Minutes and auto-transcripts: agent steering, SOC weekly, detection sync, tabletops, audit prep, vendor and platform reviews. | |
| SOC playbooks | `data/documents/playbooks` | The SOC's numbered playbooks, with their steps and the tool each step uses. One is a PDF. | `PB-017 Web server spawned a shell.md` |
| SOC memos | `data/documents/memos` | Memos from SOC leadership and engineering. A memo says what changed, from when, and may withdraw or change playbook steps. | `SOC-MEMO-2026-014 Changes to PB-017 after INC-2026-0147.md` |
| Threat reading | `data/documents/threat-reading` | Public reading kept by the team, as published: MITRE ATT&CK technique descriptions, NSA's web shell guidance and NIST's incident response guide. | |
| Threat intel | `data/tables/threat-intel` (table files) | Public threat data as table files: CISA's Known Exploited Vulnerabilities catalogue (cveID) and MITRE ATT&CK Enterprise techniques (technique_id, with revoked_by_id naming what replaced a revoked technique). | |
| SOC tables | `data/tables/soc` (table files) | The SOC database as table files: the agent harness's tool registry, its runs (with verdicts) and steps; the CMDB's assets and the directory's identities; detections with their ATT&CK tag; alerts; the known-benign exception register, by detection and asset class; vulnerability findings by CVE; cases. | |

**On your computer, the SOC database can replace the SOC tables set.** Start it and connect it as [Setup](../../_shared/setup.md#connect-a-guides-database) shows, as a PostgreSQL connection named SOC database: host `soc-assets`, port `5432`, database `soc`, user `foundry_reader`, password `foundry-reader-made-up`, **Encryption** **No TLS**, all ten tables. We haven't tested this route on the current data.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you added, in your own words. We said:

> Set up Foundry for Caldmoor Logistics. I run the security operations team at Caldmoor Logistics, a European freight group. We run an AI triage agent on our alerts, and every run leaves a record of what it looked at, what it concluded and what an analyst said. When an alert fires, I want to know what earlier runs on alerts like it did and how they turned out, so I can tell the agent what to do first, what to skip, whether it can close it, and who to call if it needs containing. Our SOC database tables, threat intel, run narratives, postmortems, shift handovers, playbooks, memos, Slack, email, meeting notes and threat reading are already uploaded to the Caldmoor Logistics workspace.

Our agent had only that brief, the Helix MCP and the Foundry onboarding skill. It wrote the goal below, took the draft's defaults on its three open questions, made it current and loaded it.

The draft took 25 minutes and $5.62 over two attempts, on Helix's test environment, whose caps are higher than Helix Cloud's. On Helix Cloud an attempt stops at $5. The load took 9 minutes 44 seconds and $0.76, and read 105 of the 113 documents: the other 8 are Threat reading, which the goal keeps as background.

Without an agent, press **Set up here** and paste `goal.txt`.

<details>
<summary>The goal it wrote</summary>

```text
For Caldmoor Logistics' SOC analysts and our AI triage agent: when an alert fires, find the earlier triage-agent runs on alerts like it and how they turned out, so we can tell the agent what to check first, what to skip, whether it may close the alert, and who to call to contain it.

Which earlier runs were on alerts from the same detection, on the same host or the same asset class, and what did each conclude?
Which of those verdicts did an analyst overturn, and why?
Which steps and tools in those runs settled it, and which wasted time or failed?
Does a known-benign exception cover this detection and asset class, and does it still apply?
Did an alert like this become a case or an incident, and what does its postmortem say was missed?
Which playbook covers this detection, and which of its steps has a memo withdrawn or changed?
Who owns this asset, who is duty lead, and who do we call to contain it?
Does the host have open findings for a CVE on CISA's Known Exploited list, and which ATT&CK technique is the detection tagged with?

A run triages one alert and ends in a verdict; each step calls a tool from the agent's tool registry. An alert comes from a detection, fires on an asset and may name an identity. Match hosts by hostname across alerts, runs, the CMDB and the documents; people by username or email. Run narratives, handovers, Slack, email and meeting notes name runs, alerts, hosts, cases, incidents, playbooks and memos by their ids (RUN-2026-..., INC-2026-..., PB-0xx, SOC-MEMO-2026-...): link what they say to those records. An analyst's verdict overrides the agent's. A memo changes a playbook from its effective date, and a later memo wins. An exception covers its detection on its asset class only. A revoked ATT&CK technique points to its replacement (revoked_by_id).

Use the public threat reading (ATT&CK pages, NSA and NIST guidance) only as background on techniques and response steps, not as records of our own alerts or incidents.
```

</details>

## 3. See what it built

Open the ontology under **Ontologies**. Ours had 17 types and 41 links. Some hold what only documents say: `blind_on` (a tool that can't see a host), `settled_by_tool` and `wrong_run` (the run a postmortem says got it wrong). It wrote two rules, flagging a live exception and an overturned run, and one warning: a run may cite only an exception for its alert's detection and host class. 6 runs break it.

Check what it left out:

- **Its "alike" is the goal's: same detection, host or class,** not this guide's 79 (34 come through the retired DET-0117). [`rules.toml`](rules.toml) has rules for it, untested on our draft: rename their predicates to your draft's links (ours: `alert_from`, `fired_on`, `in_class`, `excepts_detection`, `for_class`, `triages`) and skip its constraint, which the draft has. Add each in the version's **Edit** tab with **Add rule**, then **Preview edits** and **Create version**, then make it current and load it.
- **No rota or duty lead.** Who to ring rests on the asset's owner.
- **Documents wrote little to the graph:** 32 facts against 172 reviews; handovers, email and meetings wrote none. Answers still quote them: a question searches documents' text too.
- **One review matters:** portal-prd-02's owner, the CMDB's Tomasz Wrona against the email's Lucia Ferreira, held back as a conflict.

## 4. Ask it

Open **Founder**, or ask through your agent. Say the date: the files run to 2 November 2026. We asked through the Helix MCP, so Founder's wording will differ:

```text
ALR-2026-118755 fired at 06:41 UTC on 2 November 2026: DET-0412 on portal-prd-02, java>sh>curl. The triage agent is about to pick it up. Going by its earlier runs on alerts like this, what should it do first, what should it skip, can it close this the way those runs did, and who do I ring if it needs containing?
```

Across the six first answers:

- **Each says what it didn't read,** such as "I read the documents only in part, since a search of all sets stopped early."
- **Claims cite** a query result, a record, a fact or a sentence in a document. Some inferences cite nothing, such as "Your alert is from 2 Nov, so it is affected too."
- **They took 73 to 247 seconds** from asking, waiting included (we asked five within 36 seconds, and two run at once), **and 34 to 44 cents,** under Helix Cloud's $0.50 cap ([Limits](../../_shared/limits.md)).

Then upload `data/live/FW NSF-ISAC Tomcat job script persistence, mtime reset.md` into **Email** (check a real TLP:AMBER+STRICT notice against your sharing group's rules first), wait about a minute, and ask in the same thread:

```text
A forwarded NSF-ISAC notice about Tomcat job scripts just landed in our email. Does it change what the agent should do first on ALR-2026-118755, today, 2 November 2026?
```

Ask about new information by name: asked cold, ours missed it.

## 5. Keep asking

What our threads asked next, and got:

- **"… Find out when it went blind. Did any of those 16 benign closures lean on a zero-request access-log result after that date? …"** 26 October, and RUN-2026-04045: "I'd treat that closure as unsupported." Right. 34 seconds, 13 cents.
- **"… Check all 135 …"** 3 overturned, 12 never reviewed, and two zero-log closures after the cutover. Right. 34 seconds, 14 cents.
- **"… Is there anything showing ops actually asked for an NRTH resend today …?"** "I found nothing showing ops asked for an NRTH resend on 2 November around 06:41." Right: no document names NRTH. 20 seconds, 9 cents.
- **"… Is there anything after 14 October that shows Lucia Ferreira actually acting as owner …?"** A Slack post where she is "taking over from Tomasz", and a handover where he "rang asking us to stop sending him portal things". Right, hedged. 39 seconds, 15 cents.

## 6. Use your own data

Connect your harness's runs, verdicts, alerts, CMDB, exceptions and scans in **Connectors**, and your postmortems, playbooks, memos, handovers and chat as document sets. Tell your agent about your team, as in step 2, and say what makes two alerts alike.

Your triage agent can ask Foundry through the MCP before each run. Sending its runs back needs an API source (Helix Cloud only); this guide doesn't test that.

- **Advice, never actions.** Attackers write some of what it reads, such as command lines. Don't let an answer close an alert or start containment.
- **Who can read it.** On Helix Cloud every member reads everything by default. Owners and admins can restrict a member, a team or an agent's key to chosen sources.
- **TLP-marked material.** Check your sharing group's rules before uploading it anywhere hosted. A local install on a local model keeps it on your machine.

## Troubleshooting

- **It led with the access log or process tree.** Ask what found the September breach.
- **It counted 135 runs, or 16.** Ask across every internet-facing app host with the same java>sh>curl chain, the retired DET-0117 included.
- **It treats "confirmed" as settled.** Ask when the verdicts came in, and by whom.
- **It says ownership is contested.** Ask what after 14 October backs either name.

## Where the data comes from

Caldmoor Logistics, its people and everything they wrote are made up, and so is NSF-ISAC. The public threat data is real: CISA's Known Exploited Vulnerabilities catalogue, MITRE ATT&CK, and NSA and NIST guidance. [data/SOURCES.md](data/SOURCES.md) lists every file's origin and licence.

To show it to someone, use [DEMO.md](DEMO.md). This is a demonstration, never operational, security, legal or investment advice.
