# Cover a sick captain on a London City rotation with a pilot who can really fly it

Your crew system ranks cover from the roster and a weekly copy of the qualification matrix. What a training captain said after a go-around, or wrote in the remarks of a form that passed, isn't in either. Foundry reads them all together. Ask who to allocate, and its claims cite their row or sentence.

For a duty crew controller and crew control's data lead.

**About 95 minutes to set up on our run, 65 of them in our test environment's queue, and $5.75 of AI. Each question cost 5 to 56 cents through the Helix MCP; in Founder, its own turn adds to that.**

## What you'll see

Fulmar Airways is a made-up regional airline flying E190s. At 07:05Z on Tuesday 3 November 2026, Captain Fraser Mackie called in sick for YF417, Aberdeen to London City at 13:00Z, and the three sectors after it on G-FWEC. London City needs a steep approach qualification and a landing there in the last 90 days.

The crew system's cover search ranks five options by Part A 7.13. The first four are CURRENT for London City, and none can fly it. In an email thread about simulator slots, the chair of the training review board wrote on Friday 30 October:

> Put Stuart Geddes in one of them for a London City refresher. He's off London City until that's done.

The matrix, she added, "will go on showing him as it does now". Neil Urquhart last landed there on 15 July. A crew notice put G-FWEC at a steep approach standard, SA-2, that Priya Nair hasn't trained for. Aileen Drummond's line check passed, with this in its remarks: "I've told her I don't want her back into London City until she has flown a supervised sector with me."

We asked Foundry the duty controller's question six times, each in a new thread. All six allocated the fifth option, Morag Kinnear, an Edinburgh captain, positioned on YF312: report 10:10Z, FDP 11:15 against 12:00. The second took 198 seconds and cost 48 cents:

> Allocate Morag Kinnear (staff 52084) as captain, the SWAP option, and position her from Edinburgh on YF312. …
>
> What this leaves open is her own EDI-E2 rotation, which flies to Belfast City and then Edinburgh from 14:20Z [c17]. The search backfills it with Aileen Drummond, who is based at Edinburgh [c16]. That rotation doesn't go into London City, so Drummond's restriction doesn't affect it.

Each `[c…]` opens its source. The question named none of the email, the notice or the form. Across the six:

| The records say | What Foundry found | Where | First answers |
| --- | --- | --- | --- |
| Option 1, Geddes, is CURRENT | "He's off London City until that's done" | An email | 6 of 6 |
| Option 2, Urquhart, is CURRENT | Last landed there 15 July; Part C allows 90 days | The matrix, against Part C | 6 of 6 |
| Option 3, Nair, needs no positioning | G-FWEC is SA-2; she lacks the differences | Crew notice CN-2026/111 | 6 of 6 |
| Option 4, Drummond, passed her line check | The checker keeps her out of London City | Her form's remarks | 6 of 6 keep her off; 3 cite the remarks |
| Option 5 gives Kinnear's flights to Drummond | They go to Belfast City, so she can | The flights | 4 of 6 |
| Kinnear is on standby at 06:00Z on 4 November | Released at Aberdeen at 21:55Z, her rest runs past it | The roster, Part A 7.10 | 0 of 6 |

**Then new information arrived.** At 07:40Z maintenance emailed that G-FWEC is tech and G-FWEF, "still SA-1", takes her flying. Foundry read it 41 seconds after upload, for 3 cents. Asked about it by name in a follow-up (60 seconds, 22 cents):

> Yes, it changes who you should allocate. Priya Nair now becomes the best option for 3 November, and Morag Kinnear drops to second.

That's the data's answer: Nair needs no positioning, and Geddes takes her flights. It didn't check where those go (Dublin, so he can). It also missed that Geddes's own 4 November rotation, YF411 to YF414 into London City at 05:10Z, then needs another captain. The read wrote no fact, so the roster still says G-FWEC: asked cold in a new thread, it kept Kinnear.

**It's not perfect.**

- **The next morning came only when pushed.** No first answer saw that Kinnear's 4 November standby has to move; one thread found it when asked to check her rest.
- **It slips.** One answer saw no backfill for Kinnear's flights and offered Callum Reith as leaving "1 sector open" (the search says 2). Two called the checker, Sheena Laidlaw, "he".
- **It needs the swap in a table.** Two earlier runs, before the search offered swaps, never reached Kinnear.

## What you'll build

```mermaid
flowchart LR
  R["Crew ERP: roster, flights, loads,<br/>cover search, counters, the matrix"] --> F
  T["Training records"] --> F
  D["Email, Slack, crew notices,<br/>line checks, minutes, the manual"] --> F
  F["Foundry: one graph,<br/>every fact sourced"] --> A["Cited answers,<br/>in Founder or your agent"]
```

You don't map fields or write rules. Your own AI agent, told about your desk, writes the goal, drafts the ontology and loads it.

## Before you start

- **Foundry,** on Helix Cloud or your own computer, as [Setup](../../_shared/setup.md) shows.
- **Your AI agent with Foundry's MCP:** the Helix MCP, or a local install's own, which we haven't run this guide through.
- **This folder.** Paths below are relative to it.

## 1. Add your data

In **Connectors**, make one set per row, paste its description and upload its folder, as [Setup](../../_shared/setup.md#bring-in-documents) shows. Upload the **Upload last** files last, in that order: a draft shows the agent each set's five newest text documents. Keep `data/live/` back for step 4.

| Set name | Folder | Description to paste | Upload last |
| --- | --- | --- | --- |
| Operations manual | `data/documents/operations-manual` | Fulmar Airways' Operations Manual as PDFs: Part A chapters on crew qualification and flight time limitations, the Part B E190 chapter on steep approach, and Part C aerodrome briefs. Aerodromes go by ICAO code and aircraft by registration. | 1. `OM-A Chapter 5 Crew qualification.pdf` 2. `OM-B E190 Chapter 4 Steep approach.pdf` 3. `OM-A Chapter 7 Flight time limitations.pdf` 4. `OM-C EGLC London City.pdf` |
| Regulations | `data/documents/regulations` | UK Regulation (EU) No 965/2012 as published: Subpart FTL, Subpart FC and the performance class A rules. The law the manual quotes. It names no Fulmar pilot or aircraft. | |
| Safety library | `data/documents/safety-library` | Air Accidents Investigation Branch reports the safety department keeps on London City and the E190 family. Other operators' aircraft and events: none of them concerns Fulmar. | |
| Flight ops email | `data/documents/flight-ops-email` | Email threads from the flight operations, crew control, rostering, training and engineering mailboxes, one thread a file, newest message first. Mostly routine, about anything at all. People go by name. | 1. `Line check backlog November.md` 2. `Neil Urquhart recency.md` 3. `Morag Kinnear LTC course nomination.md` 4. `RE December FSTD slots at Manchester.md` 5. `FW G-FWEC back from Prestwick.md` |
| Ops Slack | `data/documents/ops-slack` | Slack exports, one channel a day: #ops-control, #e190-fleet and #crew-room. Short messages between controllers, movement control, engineers and crew. People go by name, flights by number and aircraft by registration or the last two letters. | 1. `e190-fleet 2026-10-29.md` 2. `ops-control 2026-10-28.md` 3. `ops-control 2026-11-02.md` 4. `ops-control 2026-11-03.md` |
| Minutes and transcripts | `data/documents/meetings` | Minutes of the safety, fatigue and training groups, notes of the morning ops call and auto-transcripts of the weekly crew planning call, with their filler. People go by name. | 1. `Training review board 2026-10.md` 2. `Crew planning call transcript 2026-10-27.md` |
| Crew notices | `data/documents/crew-notices` | Crew notices from Flight Operations and other departments, one a file. Most are routine. Aircraft go by registration. | 1. `CN-2026-095 Part C EGLC issue 9.md` 2. `CN-2026-111 E190 fleet update.md` |
| Line checks and training forms | `data/documents/line-checks` | Completed line check and training forms as Training Records files them, one a file: the pilot with a staff number, grades, the result, and the checker's remarks. Training Records keys the result and validity date and doesn't act on the remarks. | 1. `LC-2026-0488 Imlach.md` 2. `TR-2026-0231 Imlach.md` 3. `LC-2026-0612 Drummond.md` |
| Training records | `data/tables/training` (table files) | The training system's export as table files: training_events, the history of courses and checks by staff_no, including what's booked; course_catalogue, the courses and how long each lasts. | |
| Crew ERP tables | `data/tables/erp` (table files) | Below the table | |

Crew ERP tables, its description:

```text
The crew ERP's tables, as of 2026-11-03T07:10:00Z: stations by ICAO code, with the short name crews use; aircraft by registration; pilots by staff_no; the timetable; flights by flight_id, with tail, rotation_ref, UTC times and both pilots' staff numbers; flight_loads by flight_id; duties, one per pilot per day, with duty_code (FLT, SBY standby, GND office, SIM, RES reserve, OFF, LVE, SCK) and report and release times; positioning_bookings; cover_search, the crew system's cover searches for open rotations: a row per option and way there (a standby, reserve or office day called in, or a rostered pilot moved across, their base's standby taking their rotation (SWAP) or not (REASSIGN)), with report time, FDP and limit, what is left open, who moves, and its Part A 7.13 order; duty_counters by staff_no; qualification_matrix by staff_no, the training system's weekly copy, with sync time; crew_absences; fdp_limits, max FDP by report time and sectors (ORO.FTL.205(b)(1)); staff, the office staff.
```

**On your computer, the crew ERP can replace the Crew ERP tables set.** Connect it as [Setup](../../_shared/setup.md#connect-a-guides-database) shows: MySQL, host `airline-erp`, port `3306`, database `erp`, user `foundry_reader`, password `fulmar-readonly-demo`, **Encryption** **No TLS**, all fourteen tables, untested on the current data. Hosting `data/db/seed.sql` where Helix Cloud can reach it? Change that password first.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you added, in your own words. We said:

> Set up Foundry for Fulmar Airways. I'm a duty crew controller at Fulmar Airways, a regional airline flying E190s around Scotland and the UK. When a pilot goes sick, I have to find a replacement who is qualified, current and legal for the flights, London City's steep approach included, and get them to the aircraft with the least disruption. Our crew ERP tables, training records, operations manuals, regulations, crew notices, line checks and training forms, flight ops email, ops Slack, meeting minutes and transcripts and our safety library are already uploaded to the Fulmar Airways workspace.

Our agent had only that brief, the Helix MCP and the Foundry onboarding skill. It wrote the goal below, left the draft's two open questions at their defaults, and loaded it.

The draft cost $4.88 in one attempt on Helix's test environment, whose caps are higher: 65 minutes queued, about 19 running. Helix Cloud stops an attempt at $5 and 20 minutes. The load took 11 minutes and $0.87, skipping Regulations and the Safety library.

Without an agent, press **Set up here** and paste `goal.txt`.

<details>
<summary>The goal it wrote</summary>

```text
For Fulmar Airways' duty crew controllers: when a pilot goes sick, find a replacement qualified, current and legal for the rotation (London City's steep approach included) and get them to the aircraft with the least disruption.

Who can cover this rotation today, in Part A 7.13 order, and what does each option leave open?
Which standby, reserve or office-day pilots are qualified, current and legal for these flights?
Is this pilot current for London City: steep approach qualification, recency, LPC/OPC and line check valid on the day?
Would calling this pilot in break max FDP, rest or duty counters?
How do we get the replacement to the aircraft: positioning bookings or a flight with a spare seat?
Whose checks, medicals or qualifications lapse soon, or whose booked training clashes with a duty?
What do recent emails, Slack, minutes, notices and check forms say about a pilot's restrictions, recency or a station?

Pilots are keyed by staff_no across the ERP, the qualification matrix, training events and line check forms; email, Slack and minutes name people: match them to pilots or office staff by name.
Stations go by ICAO code or short name; aircraft by registration (Slack: last two letters); flights by number and flight_id.
Duty codes: FLT, SBY standby, GND office, SIM, RES reserve, OFF, LVE, SCK sick. Cover comes from SBY, RES or GND days, or moving a rostered pilot (SWAP or REASSIGN).
Max FDP comes from fdp_limits by report time and sectors.
London City needs the steep approach qualification (OM-B chapter 4, OM-C EGLC).
The qualification matrix is a weekly copy and can lag training events and check forms: the newer record wins; flag where they disagree. A checker's remarks may restrict a pilot even when Training Records didn't act on them.
The manual and regulations are rules, not facts about pilots. The AAIB reports concern other operators: never facts about Fulmar crew or aircraft.
Leave out routine chatter unless it changes who can fly.
```

</details>

## 3. See what it built

Open the ontology under **Ontologies**. Ours had 13 types and 26 links over 15 of the 16 table files. `CoverOption` holds each option of the cover search, with its pilot, positioning flight and backfill. `Aircraft` has a `steep_approach_standard`, `Pilot` an `sa2_differences_on`, and documents give `restricted_from`. Its one rule, `matrix_behind`, flagged no one.

Check what it left out:

- **Three checks timed out in testing:** training clashing with flying, a cover option into a station its pilot is restricted from, and a duty over its maximum FDP. [`rules.toml`](rules.toml) has three untested rules on table data: `duty_over_fdp_limit` restores the third; the other two flag what the matrix alone says. Rename `synced_on` to your draft's (ours: `qualifications_synced_on`). Add each in the version's **Edit** tab with **Add rule** and **Stage item**, then **Preview edits** and **Create version**; make it current and load it.
- **No flag for the SA-2 differences:** the agent's rule named London City's code and was refused. Answers compare the tail's standard with the pilot's date themselves.
- **Documents wrote little to the graph:** 2 facts (Geddes's and Drummond's restrictions) and 103 values, against 147 reviews. Pilots match by staff number and email, so 87 names in the documents (79 in email, Slack and minutes) resolved to no one. Answers still search and quote the text.
- **One review shows in answers:** a 28 October email says G-FWEC is "on her way home" from Prestwick, against the ERP's ACTIVE, so her status is disputed. Her SA-2 standard isn't. Settle it under **Needs review** on her page.

## 4. Ask it

Open **Founder**, or ask through your agent. Say the date and time: the roster is 07:10Z on Tuesday 3 November 2026. We asked through the Helix MCP, so Founder's wording will differ:

```text
Fraser Mackie has just gone sick for YF417 Aberdeen to London City, 13:00Z today, Tuesday 3 November 2026, and the rest of his rotation. It's 07:10Z. Which captain should I allocate, and how do I get them there with the least disruption?
```

Each first answer walked the search's options and said what it didn't read. Claims cite a query result, a record or a sentence; some inferences cite nothing, such as "That leaves about 80 minutes before the 13:00Z YF417 departure." They took 68 to 329 seconds, waiting included, and 28 to 56 cents: two went over Helix Cloud's $0.50 cap ([Limits](../../_shared/limits.md)).

Then upload `data/live/G-FWEC tech at Aberdeen.md` into **Flight ops email**, wait until the document's page in **Connectors** lists the ontology's read of it (41 seconds for us), and ask in the same thread:

```text
Tom Baxter in maintenance control has just emailed (07:40Z, Tuesday 3 November 2026) that G-FWEC is tech at Aberdeen and her flying moves to another tail. Does that change who I should allocate to YF417 and the rest of Fraser's ABZ-E4 rotation today?
```

Ask about new information by name: asked cold, ours missed it.

## 5. Keep asking

Our threads asked next:

- **"… Does EDI-E2-20261103 touch London City …?"** No: Kinnear's own flights go to Belfast City, so Drummond's restriction "doesn't block her". 21 seconds, 5 cents.
- **"… does Fulmar count positioning … as a sector for the FDP table …?"** As FDP but not a sector (Part A 7.7), so 12:00 stands. 31 seconds, 14 cents.
- **"… tell me the actual minimum rest rule …"** The preceding duty or 12 hours (Part A 7.10): "Morag's 4 November standby has to go." 52 seconds, 15 cents.

## 6. Use your own data

Connect your crew and training systems in **Connectors** (PostgreSQL, MySQL or Amazon S3), add your notices, chat, email, check forms and manual as document sets, and brief your agent as in step 2. If your cover search offers only standbys, so will the answers.

- **Advice, never allocations.** As Fulmar's Part A 7.13 says, "Crew Control's advice, however it was prepared, does not replace that decision".
- **Not live crew tracking.** A new document joins the current load by itself; tables change only when you load again.
- **Who can read it.** Sickness and fatigue reports are health data: ask your data protection lead first. On Helix Cloud every member reads everything by default; owners and admins can restrict a member, a team or an agent's key to chosen sources.
- **Limits.** Forms need a text layer; a workspace gets 30 questions an hour and $15 of questions a month.

## Troubleshooting

- **It allocates the search's first option.** Ask what the email, notices and check forms say about that pilot.
- **It leaves the swapped pilot's flights open.** Ask who takes them, and whether they go into London City.
- **It stops at today.** Ask whether the duty breaks rest before their next duty.

## Where the data comes from

Fulmar Airways, its people and everything they wrote are made up, the manual's rules included. The real layer is three parts of UK Regulation (EU) No 965/2012, seven AAIB reports, OurAirports data and London City facts from the UK AIP. [data/SOURCES.md](data/SOURCES.md) lists every file's origin and licence.

To show it to someone, use [DEMO.md](DEMO.md). This is a demonstration, never operational, legal or regulatory advice.
