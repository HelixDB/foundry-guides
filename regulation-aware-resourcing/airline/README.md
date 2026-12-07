# Cover a sick captain on a London City rotation with a pilot who can really fly it

Your crew system ranks cover from the roster and a weekly copy of the qualification matrix. What a training captain said after a go-around, or wrote in the remarks of a form that passed, isn't in either. Foundry reads them all together. Ask who to allocate, and each claim cites its row or sentence.

For a duty crew controller, and whoever looks after crew control's data.

**About 95 minutes to set up on our run, 65 of them in a queue, and $5.75 of AI. Each question cost 5 to 56 cents through the Helix MCP; in Founder, its own turn adds to that.**

## What you'll see

Fulmar Airways is a made-up regional airline flying E190s around Scotland and the UK. At 07:05Z on Tuesday 3 November 2026, Captain Fraser Mackie called in sick for YF417, Aberdeen to London City at 13:00Z, and the three sectors after it on G-FWEC. London City needs its own steep approach qualification and a landing there in the last 90 days.

The crew system's cover search ranked its options by Part A 7.13: Stuart Geddes, Aberdeen's standby; Neil Urquhart, on an office day; Priya Nair, swapped off her own flights; Aileen Drummond, Edinburgh's standby. All four are CURRENT for London City. Fifth came Morag Kinnear, an Edinburgh captain due at Belfast City that afternoon: positioned on YF312, with Drummond taking her Belfast City flights.

The first four can't fly it. In a Friday email thread about booking simulator slots, the chair of the training review board wrote:

> Put Stuart Geddes in one of them for a London City refresher. He's off London City until that's done.

The matrix, she added, "will go on showing him as it does now". Urquhart last landed there on 15 July. A crew notice put G-FWEC at a steep approach standard, SA-2, that Nair hasn't trained for. Drummond's line check passed on 26 October, with this in its remarks: "I've told her I don't want her back into London City until she has flown a supervised sector with me."

We asked Foundry the duty controller's question six times, each in a new thread. All six allocated Kinnear on YF312: report 10:10Z, FDP 11:15 against 12:00. The second took 198 seconds, waiting included, and cost 48 cents:

> Allocate Morag Kinnear (staff 52084) as captain, the SWAP option, and position her from Edinburgh on YF312. …
>
> - Stuart Geddes (standby, option 1, Aberdeen, no positioning needed). Legal on the figures: FDP 565 of 720 minutes. Ruled out by Ruth Ogilvie's email of 30 Oct: he is off London City until a refresher is done. Nothing has gone to Karen Whyte on paper, so the matrix still shows him CURRENT [c3][c4].
>
> …
>
> What this leaves open is her own EDI-E2 rotation, which flies to Belfast City and then Edinburgh from 14:20Z [c17]. The search backfills it with Aileen Drummond, who is based at Edinburgh [c16]. That rotation doesn't go into London City, so Drummond's restriction doesn't affect it.

Each `[c…]` opens its source. Nobody pointed it at the email, the notice or the form. Across the six:

| The records say | What Foundry found | Where | First answers |
| --- | --- | --- | --- |
| Option 1, Geddes, is CURRENT | "He's off London City until that's done" | An email about simulator slots | 6 of 6 |
| Option 2, Urquhart, is CURRENT | Last landed there 15 July; Part C allows 90 days | The matrix's landing date, against Part C | 6 of 6 |
| Option 3, Nair, needs no positioning | G-FWEC is SA-2, and she lacks the differences | Crew notice CN-2026/111 | 6 of 6 |
| Option 4, Drummond, passed her line check | The checker keeps her out of London City | Her form's remarks | 6 of 6 keep her off; 3 quote them |
| Option 5 gives Kinnear's flights to Drummond | They go to Belfast City, so she can take them | The flights | 4 of 6 |
| Kinnear is on standby from 06:00Z on 4 November | Released at 21:55Z, her rest runs past it | The roster and Part A 7.10 | 0 of 6 |

**Then new information arrived.** At 07:40Z maintenance emailed: G-FWEC has a hydraulic leak, and G-FWEF takes all her flying. "She's still SA-1, no mod until January." We uploaded it into Flight ops email; Foundry read it 41 seconds later, for 3 cents. Asked about it by name in a follow-up: 60 seconds, 22 cents:

> Yes, it changes who you should allocate. Priya Nair now becomes the best option for 3 November, and Morag Kinnear drops to second.

That's the data's answer: Nair needs no positioning, and Geddes takes her own flights. It didn't check where those go ("which I didn't check"); they go to Dublin, so he can. The read wrote no fact, and the roster still says G-FWEC: asked the original question cold, in a new thread, it missed the email and kept Kinnear.

**It's not perfect.**

- **The next morning came only when pushed.** No first answer saw that Kinnear's 4 November standby has to move. One thread found it when asked to check her rest: "Morag's 4 November standby has to go."
- **Two of six didn't give Kinnear's own flights to Drummond.** One said the option "does not name a backfill" and offered Callum Reith as leaving "1 sector open" (the search says 2).
- **Half kept Drummond off without reading why:** "I did not read the document behind that restriction."
- **It slips.** Two answers called the checker, Sheena Laidlaw, "he". One thread, told Mackie's rotation "runs beyond today", planned cover for days other captains already fly.
- **Two answers cost 55 and 56 cents,** over Helix Cloud's $0.50 cap, where they'd have been cut short.
- **It needs the swap in a table.** Two earlier runs, before the crew system's search offered swaps, never reached Kinnear.

Open the citations your decision rests on.

## What you'll build

```mermaid
flowchart LR
  R["Crew ERP: roster, flights, loads,<br/>cover search, counters, the matrix"] --> F
  T["Training records"] --> F
  D["Email, Slack, crew notices,<br/>line checks, minutes, the manual"] --> F
  F["Foundry: one graph,<br/>every fact sourced"] --> A["Cited answers,<br/>in Founder or your agent"]
```

You don't map fields or write rules to get a first answer. You tell your own AI agent about your desk, and it writes the goal, drafts the ontology and loads it.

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
| Crew ERP tables | `data/tables/erp` (table files) | The crew ERP's tables, as of 2026-11-03T07:10:00Z: stations by ICAO code, with the short name crews use; aircraft by registration; pilots by staff_no; the timetable; flights by flight_id, with tail, rotation_ref, UTC times and both pilots' staff numbers; flight_loads by flight_id; duties, one per pilot per day, with duty_code (FLT, SBY standby, GND office, SIM, RES reserve, OFF, LVE, SCK) and report and release times; positioning_bookings; cover_search, the crew system's cover searches for open rotations: a row per option and way there (a standby, reserve or office day called in, or a rostered pilot moved across, their base's standby taking their rotation (SWAP) or not (REASSIGN)), with report time, FDP and limit, what is left open, who moves, and its Part A 7.13 order; duty_counters by staff_no; qualification_matrix by staff_no, the training system's weekly copy, with sync time; crew_absences; fdp_limits, max FDP by report time and sectors (ORO.FTL.205(b)(1)); staff, the office staff. | |

**On your computer, the crew ERP can replace the Crew ERP tables set.** Start it and connect it as [Setup](../../_shared/setup.md#connect-a-guides-database) shows, as a MySQL connection named Crew ERP: host `airline-erp`, port `3306`, database `erp`, user `foundry_reader`, password `fulmar-readonly-demo`, **Encryption** **No TLS**, all fourteen tables. We haven't tested this route on the current data. To load `data/db/seed.sql` where Helix Cloud can reach it, change that password first.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you added, in your own words. We said:

> Set up Foundry for Fulmar Airways. I'm a duty crew controller at Fulmar Airways, a regional airline flying E190s around Scotland and the UK. When a pilot goes sick, I have to find a replacement who is qualified, current and legal for the flights, London City's steep approach included, and get them to the aircraft with the least disruption. Our crew ERP tables, training records, operations manuals, regulations, crew notices, line checks and training forms, flight ops email, ops Slack, meeting minutes and transcripts and our safety library are already uploaded to the Fulmar Airways workspace.

Our agent had only that brief, the Helix MCP and the Foundry onboarding skill. It wrote the goal below, left the draft's two open questions at their defaults, made it current and loaded it.

The draft took 84 minutes and $4.88 in one attempt: 65 minutes queued, about 19 running, on Helix's test environment, whose caps are higher than Helix Cloud's. Helix Cloud stops an attempt at $5 and 20 minutes, so ours came close to both. The load took 10 minutes 43 seconds and $0.87, and read 99 of the 109 documents, leaving out Regulations and the Safety library as law and other operators' reports.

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

Open the ontology under **Ontologies**. Ours had 13 types and 26 links over 15 of the 16 table files (the timetable repeats the flights). `CoverOption` holds each option of the cover search, linked to the pilot it proposes, the flight it positions on and who takes their flights. `Aircraft` has a `steep_approach_standard`, `Pilot` an `sa2_differences_on`, and the documents give `restricted_from` (a pilot kept off a station). Its one rule, `matrix_behind`, flagged no one in its test.

Check what it left out:

- **Three checks timed out in testing and were dropped:** training clashing with flying, a cover option into a station its pilot is restricted from, and a duty over its maximum FDP. [`rules.toml`](rules.toml) has three rules on table data, untested on our draft: rename `synced_on` to your draft's (ours: `qualifications_synced_on`). Add each in the version's **Edit** tab with **Add rule**, then **Preview edits** and **Create version**, then make it current and load it.
- **No flag for the SA-2 differences:** the agent's rule named London City's code and was refused. Answers compare the tail's standard with the pilot's date themselves.
- **Documents wrote little to the graph:** 2 facts, Geddes's and Drummond's London City restrictions, and 103 values against 147 reviews. Pilots match by staff number and email, so 87 names in email, Slack and minutes resolved to no one. Answers still quote them: a question searches documents' text too.

## 4. Ask it

Open **Founder**, or ask through your agent. Say the date and time: the roster is 07:10Z on Tuesday 3 November 2026. We asked through the Helix MCP, so Founder's wording will differ:

```text
Fraser Mackie has just gone sick for YF417 Aberdeen to London City, 13:00Z today, Tuesday 3 November 2026, and the rest of his rotation. It's 07:10Z. Which captain should I allocate, and how do I get them there with the least disruption?
```

Across the six first answers:

- **Each walks the cover search's options,** saying why each one ahead of its pick is out.
- **Each says what it didn't read,** such as "I searched the email, Slack, minutes, notices and check-form sets by name, not read them in full".
- **Claims cite** a query result, a record or a sentence in a document. Some inferences cite nothing, such as "That leaves about 80 minutes before the 13:00Z YF417 departure."
- **They took 68 to 329 seconds** from asking, waiting included (all six asked at once, two run at a time), **and 28 to 56 cents.** Two went over Helix Cloud's $0.50 cap ([Limits](../../_shared/limits.md)).

Then upload `data/live/G-FWEC tech at Aberdeen.md` into **Flight ops email**, wait until the ontology has read it (41 seconds for us; minutes on a busy day), and ask in the same thread:

```text
Tom Baxter in maintenance control has just emailed (07:40Z, Tuesday 3 November 2026) that G-FWEC is tech at Aberdeen and her flying moves to another tail. Does that change who I should allocate to YF417 and the rest of Fraser's ABZ-E4 rotation today?
```

Ask about new information by name: asked cold, ours missed it.

## 5. Keep asking

What our two threads asked next, and got:

- **"… where does YF312 actually land … Does EDI-E2-20261103 touch London City …?"** Aberdeen; Kinnear's own flights go to Belfast City and back, so Drummond's restriction "doesn't block her". Right. 21 seconds, 5 cents.
- **"… Go and check them properly for anything on Morag Kinnear …"** Four mentions, nothing against her, and legal for the whole rotation, without checking rest before her next standby. Half right. 60 seconds, 27 cents.
- **"… does Fulmar count positioning before an operating sector as a sector for the FDP table …?"** "Positioning before an operating sector counts as FDP but not as a sector" (Part A 7.7), so 12:00 stands. Right. 31 seconds, 14 cents.
- **"… tell me the actual minimum rest rule …"** The preceding duty or 12 hours, whichever is greater (Part A 7.10): "Morag's 4 November standby has to go." Right. 52 seconds, 15 cents.
- **"… If it's not SA-2, does that change who I can use, e.g. Priya Nair?"** Before the 07:40 email: "she could be reconsidered" if G-FWEC weren't SA-2. Right. 47 seconds, 19 cents.

## 6. Use your own data

Connect your crew system, training system and loads in **Connectors** (PostgreSQL, MySQL or Amazon S3), and your notices, ops chat, email, line check forms and manual as document sets. Tell your agent about your desk, as in step 2. It reached the swap because the crew system's cover search lists swaps: if yours offers only standbys, so will the answers.

- **Advice, never allocations.** As Fulmar's Part A 7.13 says, "Crew Control's advice, however it was prepared, does not replace that decision". Check legality in your crew system.
- **Not live crew tracking.** A new document joins the current load by itself; tables change only when you load again.
- **Who can read it.** Sickness, medicals and fatigue reports are health data: ask your data protection lead first. On Helix Cloud every member reads everything by default; owners and admins can restrict a member, a team or an agent's key to chosen sources.
- **Limits.** Forms need a text layer, and a workspace gets 30 questions an hour and $15 of questions a month.

## Troubleshooting

- **It allocates the search's first option.** Ask what the email, notices and check forms say about that pilot.
- **It leaves the swapped pilot's flights open.** Ask who takes them, and whether they go into London City.
- **It stops at today.** Ask whether the duty breaks rest before the next thing on their roster.
- **It plans days the sick pilot isn't rostered.** Say which duty they called in sick for.
- **It treats today as the date.** Say the date again: Tuesday 3 November 2026, 07:10Z.
- **It misses the 07:40 email.** Name it.

## Where the data comes from

Fulmar Airways, its people and everything they wrote are made up. The real layer is three parts of UK Regulation (EU) No 965/2012 in full (Annex III Subparts FTL and FC, Annex IV's performance class A rules), seven AAIB reports, OurAirports data, and London City facts from the UK AIP in our own words. The manual's rules, such as the 90-day recency, are this invented airline's. [data/SOURCES.md](data/SOURCES.md) lists every file's origin and licence.

To show it to someone, use [DEMO.md](DEMO.md). This is a demonstration, never operational, legal or regulatory advice: a real allocation stays with the duty controller and the airline's approved scheme.

