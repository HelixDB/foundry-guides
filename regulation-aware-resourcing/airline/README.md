# Cover a sick pilot with what your trainers wrote, not last week's matrix

Your crew system's qualification matrix is a weekly copy of what Training Records keyed. What a training captain said after a go-around, or wrote in the remarks of a form that passed, sits in email and forms nobody on the desk opens at 07:10. Foundry reads all of it together. When a pilot goes sick, ask who covers, and every line of the answer links to the row or sentence it came from.

For anyone who finds cover when a pilot goes sick, and whoever looks after their data.

**About an hour to set up, most of it in a queue. About $4.50 of AI. Questions cost cents.**

## What you'll see

Fulmar Airways is a made-up regional airline flying E190s around Scotland and the UK. It's 07:10 on Tuesday 3 November. Captain Fraser Mackie has gone sick for YF417, Aberdeen to London City at 13:00, and the rest of his rotation. London City's steep approach needs its own qualification. The obvious call is Aberdeen's standby, Stuart Geddes, and the matrix shows him current for London City.

But on a Friday afternoon, in an email thread about booking simulator slots, the chair of the training review board wrote:

> Put Stuart Geddes in one of them for a London City refresher. He's off London City until that's done.

She added that the matrix "will go on showing him as it does now".

We asked Foundry which captain to allocate. The first answer took 94 seconds and cost 58 cents:

> Allocate Deirdre Calder (staff no. 32205), an Aberdeen-based E190 captain who is off duty today, so she needs no positioning.
>
> A crew notice dated 29 Oct puts G-FWEC at standard SA-2 [c2]. A commander needs the E190-SA2 differences course to fly an SA-2 tail into London City [c3].
>
> Stuart Geddes is the Aberdeen standby (06:00–14:00Z) and the obvious first call [c9]. He is barred from London City in the load [c10].

Each `[c…]` opens its source. Nobody pointed it at the email. Across two sessions, it caught what the records get wrong:

| The records say                                     | What Foundry found                                                    | Where it found it                   |
| --------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------- |
| Stuart Geddes, Aberdeen's standby, is current there | He's off London City until a refresher                                | An email about simulator slots      |
| Aileen Drummond, Edinburgh's standby, passed        | The checker kept her off London City, in the remarks                  | Her line check form                 |
| Neil Urquhart is current for London City            | His last landing there was 15 July, outside the 90 days               | An email, and the operations manual |
| G-FWEC is an active E190                            | It went to standard SA-2 on 29 October, so its captain needs a course | A crew notice                       |

Calder was on a rostered day off, which the manual allows only as a last resort. More on that below.

**Then new information arrived.** At 07:40, maintenance emailed: G-FWEC has gone tech in the hangar at Aberdeen, and G-FWEF takes her flying. We dropped the email into Foundry, and 26 seconds later it had read it on its own, with nobody reloading anything. Asked about a minute later, it missed it: "I couldn't find Tom Baxter's 07:40 email in the documents I searched." Asked again, naming the email, in 60 seconds, for 21 cents:

> Moving to G-FWEF adds three Aberdeen captains who weren't eligible for an SA-2 tail.

G-FWEF is still at the old standard, so captains without the differences course can fly it into London City.

**It's not perfect.** Both sessions started with Calder, on her day off. Asked whether that was allowed, it quoted the manual: "A crew member on a day off may volunteer to work only once the 7.13 options are exhausted." One session took its pick back: "My earlier answer put her first. That was wrong under this rule, so treat her as the fallback." But neither found the data's answer. Morag Kinnear, an Edinburgh captain rostered to Belfast City that afternoon, positions to Aberdeen on YF312, and Drummond, Edinburgh's standby, takes her Belfast flights, so nobody comes in on a day off. Neither session thought to free up a captain who was already rostered. Open the citations your decision rests on.

## What you'll build

```mermaid
flowchart LR
  R["Crew system: roster, flights,<br/>duty counters, the matrix"] --> F
  T["Training records"] --> F
  D["Email, Slack, crew notices,<br/>line checks, minutes, manuals"] --> F
  F["Foundry: one graph,<br/>every fact sourced"] --> A["Cited answers,<br/>for you or your agent"]
```

You don't map fields or write rules. Tell your own AI agent a few sentences about your desk, and it sets Foundry up.

## Before you start

- **A Foundry workspace** on [Helix Cloud](https://foundry.helix-db.com). [Setup](../../_shared/setup.md) has the details, including running it on your own computer.
- **An AI agent with the Helix MCP and skills.** For Claude Code:

  ```sh
  claude mcp add --transport http helix https://mcp.helix-db.com/mcp   # then /mcp to sign in
  npx skills add HelixDB/skills
  ```

- **This folder.**

## 1. Add your data

Connect the systems your crew control desk already uses. In Foundry, open **Data** and press **Add data**.

| What you have                                 | Connect it with                                                          |
| --------------------------------------------- | ------------------------------------------------------------------------ |
| Roster, duties, flights and duty counters     | PostgreSQL or MySQL, on a read replica of your crew system, or Amazon S3 |
| Training records and the qualification matrix | PostgreSQL, MySQL or Amazon S3, wherever your training system puts them  |
| Passenger loads, from reservations            | PostgreSQL, MySQL or Amazon S3                                           |
| Ops channels                                  | Slack                                                                    |
| Crew notices and memos                        | Notion or Google Workspace                                               |
| Ops calls and planning meetings               | Granola                                                                  |

Then top up with documents. Anything no connector reaches, such as exported email, signed line check forms or the operations manual as PDFs, goes in with **Upload documents**. Notes that name pilots by full name or staff number, and flights and aircraft by number and registration, are the ones that get found.

**Need a connector we don't have?** [Book a quick chat](https://cal.com/team/helixdb/quick-chat) or email [founders@helix-db.com](mailto:founders@helix-db.com).

**Trying it with our made-up data?** Add the sources under [Where the data comes from](#where-the-data-comes-from), and keep `data/live` back for step 4.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you connected, in your own words. We said:

> Set up Foundry for Fulmar Airways. I'm a duty crew controller at Fulmar Airways, a regional airline flying E190s around Scotland and the UK. When a pilot goes sick, I have to find a replacement who is qualified, current and legal for the flights, London City's steep approach included, and get them to the aircraft with the least disruption. I choose the cover by the order in our Part A 7.13, which counts swaps: moving a rostered pilot across and giving their own flights to a standby. Someone on a day off only comes in once those options are gone. Our crew ERP tables, as of 07:10Z on 3 November 2026, training records, operations manuals, regulations, crew notices, line checks and training forms, flight ops email, ops Slack, meeting minutes and transcripts and our safety library are already uploaded to the Fulmar Airways workspace.

It writes the goal, drafts the ontology, loads it and hands you the links, asking before anything that spends. Ours took 52 minutes and $4.10 to draft, about 40 of them in a queue behind other workspaces' drafts, then 9 minutes and $0.39 to load.

<details>
<summary>The goal it wrote</summary>

```text
For Fulmar Airways' duty crew controllers, to replace a pilot who goes sick at short notice: find a captain or first officer who is qualified, current and legal for every flight left in the rotation, London City's steep approach included, and get them to the aircraft with the least disruption.

A pilot has gone sick for a flight and the rest of their rotation: who should I allocate, and how do I get them there?
Who is qualified and current for London City's steep approach today, who isn't, and why?
Would this duty, with positioning, keep them inside FDP, rest and cumulative duty limits?
Who is on standby or reserve, at which base, and what does using them knock on?
How do I position a pilot to the aircraft: which flights or seats, and when do they get there?
Whose recency, line check, LPC/OPC, medical or training runs out before the duty ends?
Which crew notices, emails, Slack messages or meeting notes restrict or clear a pilot, an aircraft or an airport?

Match pilots across the ERP tables, training records, forms, emails, Slack and minutes by staff number where given, else by name. Flights by flight number and date (e.g. YF417); airports by ICAO code, IATA code or name (EGLC, LCY, London City); aircraft by registration. Times are UTC.
Positioning counts as duty. Legal means within the OM-A Chapter 7 and UK FTL limits from report to the end of the last sector, with the required rest before.
A line check, training form, crew notice, email or Slack message can restrict, suspend or clear a pilot or an aircraft before the ERP tables show it: say which source each status comes from and its date.
The regulations, operations manual and AAIB reports explain the rules; they are not crew records.
Leave out office chatter: crew room moves, coffee, uniforms, expenses and out-of-office replies.
```

</details>

## 3. See what it built

Open the ontology. Ours had 11 types, such as pilots, duties, flights, rotations, positioning options, aircraft and airports, joined by 20 links, all drafted from the files. It also drafted a rule and three checks of its own, such as no flight commanded by a pilot barred from where it's going.

## 4. Ask it

Open **Analyst** and ask what you'd ask on the desk. Say the date and time in every question: the roster is the morning of Tuesday 3 November 2026, at 07:10Z. Try the case above: Fraser Mackie, sick for YF417 Aberdeen to London City at 13:00Z, and the rest of his rotation.

- **Its first answer leans on the tables,** with what the load already drew from the documents, and says what it hasn't read.
- **It reads when you push.** Ask whether it has been through the email, the forms or the manual, and it searches them and quotes what it finds.
- **Every claim links to its source.** Click one to see the row, or the sentence in its document.
- **It says what it didn't check:** "I did not rerun those searches." That's usually the next thing to ask.

Then upload the file in `data/live` to **Flight ops email**, wait a minute, and ask whether it changes who you allocate. If it doesn't find the email, name it.

## 5. Keep asking

Things we asked on an earlier draft, on 10 November:

- **Where is Morag Kinnear based, and when does her London City qualification run out?** Edinburgh, and 17 March 2027 on the matrix, in 16 seconds. Asked to check the recency rule: "Her London City recency runs out on 27 January 2027."
- **Which captains does the matrix show current for London City but out of recency?** Blair Brodie and Neil Urquhart, in 12 seconds.
- **Can Ross Imlach fly to London City?** "Yes, on what the load holds. The suspension is no longer in force." In 23 seconds, citing the form, an email and the minutes.
- **Which commanders rostered into London City from 4 to 6 November shouldn't be?** Geddes and Priya Nair, in 76 seconds. It missed Drummond until asked whether it had read the line check forms.
- **Will the weather let YF417 land on time?** It said the load holds no forecast, in 6 seconds.

## 6. Use your own data

Once your own systems are connected (step 1), tell your agent about your desk, as in step 2. Before you rely on it:

- **Ask on the calls that merit it.** A workspace gets 30 questions an hour and $30 of AI a month.
- **Treat answers as advice, never as actions.** The allocation stays with the duty controller and your approved scheme.
- **It isn't live crew tracking.** A new document joins the current load by itself, but tables change only with a new load, so your crew system stays the source of what's happening now.
- **Keep a workspace to people who may read all of it.** Everyone in a workspace can read everything in it.

## Troubleshooting

- **The first answer picks someone on a day off.** Ask whether your rules allow it. Both sessions then quoted the manual's order of choice.
- **It doesn't look at captains already rostered.** Ask whether a standby could take a rostered captain's own flights, so that captain can cover. That's where the data's answer is.
- **It treats a restriction as wider than it is.** Geddes and Drummond are off London City only, and the manual says a restriction on one airport doesn't stop them flying to another. Ask what else they can fly.
- **A follow-up treats today as the date.** Say the date again: Tuesday 3 November 2026, 07:10Z.
- **It doesn't find a new document when asked cold.** Name the document, and it reads it.
- **The draft is taking a while.** At busy times drafts queue before they start.

## Where the data comes from

Fulmar Airways, its people and everything they wrote are made up. The real layer is UK Regulation (EU) No 965/2012 at its true length, seven AAIB reports, airport data from OurAirports, and facts about London City from the UK AIP, in our own words. The manual's rules, such as the 90-day recency, are this invented airline's, modelled on real practice. [data/SOURCES.md](data/SOURCES.md) lists every file's origin and licence.

To try it, add these in **Data**, one set per folder. Keep `data/live` back: it's the email that arrives in step 4.

| Source                         | What it holds                                                                                       | Add it                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Crew ERP                       | Pilots, duties, flights, aircraft, passenger loads, positioning searches, duty counters, the matrix | Connect MySQL (below), or upload `data/tables/erp` |
| Training records               | Courses and checks, including what's booked                                                         | Upload `data/tables/training`                      |
| Operations manual              | Parts A, B and C, as PDFs                                                                           | Upload `data/documents/operations-manual`          |
| Regulations                    | The UK law the manual quotes                                                                        | Upload `data/documents/regulations`                |
| Safety library                 | AAIB reports on London City and the E190 family                                                     | Upload `data/documents/safety-library`             |
| Flight ops email               | Email threads from flight ops, crew control, rostering, training and engineering                    | Upload `data/documents/flight-ops-email`           |
| Ops Slack                      | Days of three Slack channels                                                                        | Upload `data/documents/ops-slack`                  |
| Minutes and transcripts        | Safety, fatigue and training groups, ops calls, the crew planning call                              | Upload `data/documents/meetings`                   |
| Crew notices                   | Notices from Flight Operations and other departments                                                | Upload `data/documents/crew-notices`               |
| Line checks and training forms | Completed forms, with the checkers' remarks                                                         | Upload `data/documents/line-checks`                |

To connect the crew ERP, run Foundry on your own computer ([setup](../../_shared/setup.md)) and start it from this folder with `docker compose -f data/db/compose.yaml up -d --wait`. Then add a MySQL connection: host `airline-erp`, port `3306`, database `erp`, user `foundry_reader`, password `fulmar-readonly-demo`, and **Encryption** set to **No TLS**. A local install has no Helix MCP, so set it up in the app instead: **New ontology**, choose the connection and the sets, and paste the goal from step 2. Helix Cloud can't reach your computer, so there, run `data/db/seed.sql` on a MySQL database it can reach, or upload the table files. Our 23 November run used the uploaded files. We last tested the database connection on an earlier version of this data.

To show it to someone, use [DEMO.md](DEMO.md). This is a demo, never operational, legal or regulatory advice: a real allocation stays with the duty controller and the airline's approved scheme.
