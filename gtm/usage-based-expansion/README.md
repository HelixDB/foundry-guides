# Know who to call this week, from what your customers already told you

Your usage report says who looks hot. Your calls, tickets, Slack, CRM notes and email say who has left, who has frozen spending and who is about to grow. Foundry reads all of it together. On Monday, ask who to call about expanding, who to ask for and what to pitch. Its claims cite the row or sentence they came from.

For anyone who sells on usage and decides each week who to call: a head of sales, a RevOps lead or a founder.

**About 40 minutes to set up, most of it waiting, plus any queue before the draft starts, and $6.82 of AI on our run. Each question cost 7 to 71 cents through the Helix MCP, on a test environment that lets a question spend $1.00; on Helix Cloud a question stops at $0.50, and in Founder its own turn adds to that.**

## What you'll see

Kelpwire is a made-up company that sells a data pipeline on usage. Every Monday, its account executives decide who to call about expanding. On Monday 2 November 2026 the report's top three are Marrowgate Freight, at 141% of its allowance with a 75,000 GB proposal in the forecast, then Ostlers Cold Chain and Tallowbrook Payments. By the tables, those are the calls, and at Marrowgate you ask for Priya Raman, the contact on file, active in the product yesterday.

None of the three should be called this week, and Priya left Marrowgate on 2 October: the activity is a nightly job on her key. The calls to make are Thornmere Foods, 85th of 157, where she is now VP Data and said in a support ticket that eight more plants move over in Q1, and Quillhaven Health Data, whose VP Data needs Frankfurt and wrote "Budget's mine and it's there".

We asked Foundry the Monday question six times, each in a new thread. The fifth answer took 120 seconds, asked alongside the other five with two running at a time, and cost 70 cents:

> … Two accounts are on the call list: Quillhaven Health Data and Thornmere Foods. Both are there on stated intent, not on the report. …
>
> - Quillhaven Health Data (ACC-11203, report rank 9). Ngozi Adeyemi, VP Data, wrote on 20 Oct that … they need Frankfurt processing and that the budget is hers and approved [c4]. Ask for her … Pitch the EU (Frankfurt) region add-on, $2,400 a month …
> - Thornmere Foods (ACC-11308). Priya Raman wrote on 27 Oct that she joined as VP Data on 14 Oct, that eight more plants move to Kelpwire in Q1 … and that the board approved the budget on 24 Sept [c10][c11]. Ask for her. … Joanna Feld offered a warm introduction … [c12][c13]. …
>
> - Marrowgate Freight (rank 1). Its buyer Tomasz Wieczorek said on 21 Oct that all vendors go to tender in Q1 and nothing new gets signed until then … [c16]. …

Each `[c…]` opens its source. Nobody pointed it at the email, the ticket, the Slack thread or the call. Across the six first answers:

| The records say | What Foundry found | Where | First answers |
| --- | --- | --- | --- |
| Marrowgate tops the report: ask Priya Raman, active yesterday | She left on 2 October, and the activity is a job on her key. She's VP Data at Thornmere now | Slack | 5 of 6 |
| Thornmere is 85th of 157 and isn't product qualified | Eight more plants move over in Q1, first cutover 11 January, budget signed off | A support ticket | 6 of 6 call it |
| Thornmere's contact on file had "no appetite" in March | Joanna Feld, Priya's account executive at Marrowgate, offered the introduction | Slack | 5 of 6 |
| Quillhaven is 9th, with no overage and no open deal | Its VP Data needs Frankfurt, and the budget is hers: pitch the $2,400 region add-on | An email and its order form | 6 of 6 call it; 5 of 6 on her email, and those 5 pitch the add-on |
| Marrowgate's 75,000 GB proposal is in the forecast | "Everything on that vendor list is going out to tender in Q1" | A recorded call | 4 of 6 |
| Ostlers' usage is up 144% in 12 weeks | A broker migration backfill that ends on 6 November | A recorded call | 5 of 6 |
| Tallowbrook's 50,000 GB proposal is in the forecast | Finance froze new vendor commits until February at the earliest | The account executive's CRM note | 6 of 6 |

Four of six gave exactly those two calls and no decoy. All six held off the four the tables and order forms rule out: an open SEV-1, a past-due subscription, a fee cap and a renewal inside 90 days.

**Then new information arrived.** At 07:40 on Tuesday 3 November, Renata Carvalho at Tallowbrook emailed her account executive: "the freeze is lifted for us, ledger budget approved. If I don't place it by Friday 6 November it goes back in the pot". We uploaded it into **Customer emails**, and Foundry read it 44 seconds later, for 2 cents, with nobody loading anything. Asked about it by name in the second thread: 37 seconds, 15 cents:

> Yes, it changes things. Tallowbrook Payments comes back onto this week's list, and it should be the first call.

It read her order form for what it allows: "the 35,000 GB early-ramp notice now, plus an amendment to 50,000 GB from January." It didn't say Thornmere and Quillhaven still stand, or why Renata goes before Priya (Elif Demir owns both, and Renata's deadline is Friday). Asked the Monday question cold afterwards, it rightly left the Tuesday email out.

**It's not perfect.**

- **Two of six added a decoy.** One kept Marrowgate, having read only its searches' hits and never the tender. One kept Marrowgate and Ostlers, saying its search "stopped part way". The second thread's first answer led with Marrowgate and Tallowbrook; one follow-up put it right.
- **One never read Ngozi's email.** It called Quillhaven on its rank alone, and said not to pitch the Frankfurt add-on, which the load holds as unsure. Asked what exactly was unsure, another thread corrected itself: the $2,400 stands, and only the region's name is held back.
- **It drifts to the day you ask.** Two treated 23 November as past (one said Ostlers' hold "has now passed"), taking our real date, 7 December, as today.
- **It doesn't size the deal.** None worked it out; three said to ask Priya for a volume. Nine plants at one plant's run rate come to about 50,000 GB a month: $35,000 a month on Scale 50K, against $9,500 today.
- **The draft has no rules.** Every answer applied the playbook by hand from its text, so a search that missed the deciding call let a decoy through.

Open the citations your call rests on.

## What you'll build

```mermaid
flowchart LR
  U["Tables: accounts, seats, weekly usage<br/>and the Monday report"] --> F
  T["Exports: CRM, billing,<br/>product analytics, issues"] --> F
  D["Documents: calls, tickets, Slack, CRM notes,<br/>email, order forms, playbooks"] --> F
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
| Gong transcripts | `data/documents/gong-transcripts` | Gong's call exports for Kelpwire's customer calls: title, call id, date, who was on each side, Gong's own call brief, then an auto-transcript by chapter with speaker turns. Full of filler and mishearing. What matters is often said in passing and isn't in the brief. | 1. `Gong 2026-08-18 Marrowgate Freight Q3 business review.md` 2. `Gong 2026-10-07 Quillhaven Health Data check-in.md` 3. `Gong 2026-10-05 Tallowbrook Payments commit conversation.md` 4. `Gong 2026-10-06 Ostlers Cold Chain usage review.md` 5. `Gong 2026-10-21 Marrowgate Freight catch-up with Tomasz.md` |
| Zendesk tickets | `data/documents/zendesk-tickets` | Support tickets as Zendesk exports them: subject, organization, requester with email, assignee, status, tags, then each comment and internal note. Most are product questions. Requesters sometimes say more than the question. | 1. `ZD-47688 Timezone in the line data export.md` 2. `ZD-48041 Destination retrying forever.md` 3. `ZD-48098 Audit log export missing October.md` 4. `ZD-48236 Order events missing from warehouse.md` 5. `ZD-48213 SAML group mapping for additional sites.md` |
| Slack | `data/documents/slack` | Kelpwire's internal revenue channels (customer success, sales, renewals, RevOps, incidents), one document per channel per day, as the Slack connector writes them: each message's author and time, thread replies under it. Mostly not about any customer. | 1. `#renewals, 2026-10-05.md` 2. `#incidents, 2026-10-29.md` 3. `#cs-emea, 2026-10-12.md` 4. `#revops, 2026-11-02.md` |
| Salesforce notes | `data/documents/salesforce-notes` | Salesforce activity history, one report per account, newest first: each call, meeting, email or task with its date, author, contacts and the rep's note. Reps write what they remember, unevenly. | 1. `Salesforce activity Ostlers Cold Chain.md` 2. `Salesforce activity Thornmere Foods.md` 3. `Salesforce activity Quillhaven Health Data.md` 4. `Salesforce activity Marrowgate Freight.md` 5. `Salesforce activity Tallowbrook Payments.md` |
| Customer emails | `data/documents/customer-emails` | Email threads between Kelpwire's team and its customers, exported from Gmail, newest message first: who wrote, to whom, what they said, signatures and all. | 1. `Email 2026-10-05 Sorrel Bay Foods renewal.md` 2. `Email 2026-10-14 Pellbrook Media overdue invoices.md` 3. `Email 2026-10-30 Vellacott Retail Systems escalation.md` 4. `Email 2026-10-15 Alderquay Insurance renewal date.md` 5. `Email 2026-10-20 Quillhaven Health Data EU processing.md` |
| Order forms | `data/documents/order-forms` | Kelpwire's signed order forms, one per customer contract, in three templates. Each names the customer and its Kelpwire Account ID, and states the renewal date, committed volume, unit rate and overage rate, and where they apply a rate lock, an annual fee cap, a ramp schedule, an additional volume clause or a region add-on. | 1. `Harrowmere Energy order form 2025-0022.pdf` 2. `Quillhaven Health Data order form KW-OF-2026-0007.pdf` 3. `Thornmere Foods order form KW-OF-2025-0188.pdf` 4. `Marrowgate Freight order form KW-OF-2025-0148.pdf` 5. `Tallowbrook Payments order form 2025-0091.pdf` |
| Playbooks | `data/documents/playbooks` | Kelpwire's revenue playbooks: the usage expansion playbook (how the Monday report ranks, what makes an account product qualified, what takes it off the list, who may call whom, what to pitch), the renewals desk charter and the rate card. | `Kelpwire usage expansion playbook FY26 v3.2.md` |
| Salesforce export | `data/tables/salesforce` (table files) | Kelpwire's Salesforce, as report exports. Account (with Kelpwire_Account_ID__c, owner and CSM emails, health, next step), Contact (Is_Primary__c marks the contact on file), Contract (renewal date, committed GB a month, unit and overage rates), Opportunity (stage, amount, forecast category, next step), User. Only as current as the last time a rep typed in it. | |
| PostHog export | `data/tables/posthog` (table files) | Kelpwire's product analytics as PostHog's connector writes them. groups: one row per customer account, group_key the account id, properties holding active_users_28d, active_teams_28d and admins_active_14d. persons: each user, with email, team and role in properties. daily_event_counts: each user's events by day, for 30 days. | |
| Stripe export | `data/tables/stripe` (table files) | Kelpwire's billing as Stripe's connector writes it: customers, subscriptions, invoices and invoice_line_items. Amounts are in cents. Overage is a line item of its own. | |
| Linear export | `data/tables/linear` (table files) | Kelpwire's engineering issues as Linear's connector writes them. A SEV-1 is an issue with priority 1 (Urgent). An issue is open while completed_at and canceled_at are empty. account_issue_links in the app tables joins them to accounts. | |
| Kelpwire app tables | `data/tables/app` (table files) | Kelpwire's application database as table files: accounts (with region, plan and Stripe customer id), plan_limits, workspaces, seats (who holds a login, with email, title and role), usage_weekly (GB processed against the weekly allowance), account_usage_rollup (the Monday report: one row per account with weeks_over_85pct_of_last_6, growth_12w_pct, pqa_score and pqa_rank) and account_issue_links (an account to a Linear issue identifier). | |

**On your computer, the app database can replace the Kelpwire app tables set.** Start it and connect it as [Setup](../../_shared/setup.md#connect-a-guides-database) shows, as a PostgreSQL connection named Kelpwire app database: host `gtm-app`, port `5432`, database `app`, user `foundry_reader`, password `kelpwire-reader-made-up`, **Encryption** **No TLS**, all seven tables. We haven't tested this route on the current data.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you added, in your own words. We said:

> Set up Foundry for Kelpwire. I run revenue at Kelpwire. We sell on usage: customers commit to so many GB a month and pay overage above it. Every Monday, after the usage report, our account executives decide which customers to call about expanding, who to ask for there and what to pitch. Our app tables, Salesforce, Stripe, PostHog and Linear exports, playbooks, order forms, Gong calls, Zendesk tickets, Slack, Salesforce notes and customer emails are already uploaded to the Kelpwire workspace.

Our agent had only that brief, the Helix MCP and the Foundry onboarding skill. It wrote the goal below and drafted from all twelve sets. Its session dropped mid-draft; a second, with the same brief, reviewed the finished draft, asked for the playbook's rules as flags (which takes a second draft, so the version has none), kept the defaults on the other two open questions, made it current and loaded it.

The draft waited 55 minutes in a queue, then took 17 minutes and $4.41 in one attempt, on Helix's test environment. The load took 16 minutes and $2.41 and read 145 of the 148 documents, all but the Playbooks.

Without an agent, press **Set up here** and paste `goal.txt`.

<details>
<summary>The goal it wrote</summary>

```text
For Kelpwire's revenue team: every Monday, after the usage report, account executives decide which customers to call about expanding their committed GB a month, who to ask for there and what to pitch.

Which accounts should we call about expansion this Monday, in the order the usage expansion playbook ranks them, and why?
Which accounts ran over 85% of their weekly allowance in most of the last six weeks, grew fastest over 12 weeks, or paid overage, and how much?
Which accounts does the playbook take off the list this week (open SEV-1, unpaid invoice, renewals desk, or else), and why?
Who should the AE ask for at each account: the contact on file, an active admin, or someone who spoke of new teams, regions or volume, and are they still there?
What should we pitch each account, and what does its signed order form allow: renewal date, committed volume, unit and overage rates, rate lock, fee cap, ramp, additional volume clause, region add-on?
Which accounts spoke of new teams, pipelines, regions or volume in calls, emails, tickets, Slack or Salesforce notes, and when?
Who owns each account (AE, CSM), and who may call whom?

An account is the Kelpwire Account ID: the app's accounts, Salesforce Account's Kelpwire_Account_ID__c, PostHog's group_key and the id each order form names. Match Stripe customers by the app account's Stripe customer id, people by email (seats, PostHog persons, Salesforce contacts, Zendesk requesters, email senders), Linear issues by account_issue_links.
Usage comes from the app's usage_weekly and account_usage_rollup, billing from Stripe (cents; overage is its own line item), contract terms from the signed order form where Salesforce disagrees.
A SEV-1 is a Linear issue with priority 1, open while completed_at and canceled_at are empty.
The playbooks and rate card say how the list ranks, what makes an account product qualified, what takes it off, who may call and what to pitch.
Leave out Slack chatter and support questions that name no customer.
```

</details>

## 3. See what it built

Open the ontology under **Ontologies**. Ours had 17 types and 29 links: accounts by Kelpwire Account ID, the Monday report's line (`UsageSummary`), weekly usage, contracts by order form number, people by email, opportunities, issues and Stripe billing. From the conversations it asks for `stated_plan_for`, `budget_owner_of`, `left_account` and `worked_with`.

Check what it left out:

- **No rules.** The agent's playbook rules were refused over wording, and it ran out of budget. [`rules.toml`](rules.toml) has the ones a table or an order form can decide, in our draft's names (`UsageSummary`, `issue_affects`, `billed_as`, `subscription_of`, `contract_of`) but untested; rename them for another draft. Add each in the version's **Edit** tab with **Add rule** and **Stage item**, then **Preview edits** and **Create version**, then make it current and load it. A freeze, a tender or a one-off is still read from the text.
- **The playbooks aren't in the graph,** left out as policy. Answers still quote them: a question searches documents' text too.
- **Documents wrote little:** 140 facts against 541 reviews. Of the conversation links, only Thornmere's stated plan became a fact. Quillhaven's budget, Priya's move and the holds stayed text, and her two records (one per email) aren't linked.
- **Contract terms come from two places,** Salesforce and the order forms. Alderquay Insurance renews on 15 January 2027 in Salesforce and procurement's email, and on 30 June 2027 on its order form, which governs (playbook 4.5). Our load kept Salesforce's date and held the order form's back for review: settle it to the order form, or Salesforce's date wrongly hands Alderquay to the renewals desk.

## 4. Ask it

Open **Founder**, or ask through your agent. Say the date: the files run to 2 November 2026. We asked through the Helix MCP, so Founder's wording will differ:

```text
It's Monday 2 November 2026 and the usage report is out. Who should we call this week to expand, who do we ask for there, and what do we pitch?
```

Across the six first answers:

- **Each says how it read the question,** and which sets it searched only in part.
- **Claims cite** a query result, a record, a fact or a sentence in a document. Some advice cites nothing.
- **They took 120 to 418 seconds** from asking, waiting included (we asked all six at once, and two run at a time), **and 55 to 70 cents.** That is over Helix Cloud's $0.50 cap ([Limits](../../_shared/limits.md)), where it may end without an answer: "the question reached its limit … ask something narrower". If so, ask for the call list, then the holds on the report's top five. We haven't run this guide on Helix Cloud.

Then upload `data/live/Email 2026-11-03 Tallowbrook Payments budget.md` into **Customer emails**, wait about a minute, and ask in the same thread:

```text
It's Tuesday 3 November 2026. Renata Carvalho at Tallowbrook Payments emailed Elif this morning about their budget for the commit. Does that change who we call this week or what we pitch?
```

Name the new email and the date: a question dated Monday rightly leaves it out.

## 5. Keep asking

What our threads asked next, and got:

- **"… you left one unresolved: the 27 October note about moving the other eight plants onto Kelpwire in Q1. Which account is that …?"** Thornmere, and it dropped Marrowgate (the tender) and Tallowbrook (the freeze): "So the list for this week is Quillhaven Health Data and Thornmere Foods." Right. 59 seconds, 21 cents.
- **"… Thornmere: who is Dave Olsen and is he still there? …"** Still IT Manager, with an owner seat, so his March "no appetite" is "not shown to be stale". Half right: he's there, but Priya is VP Data with a board-approved budget. The next answer called Thornmere "contested". 57 seconds, 25 cents.
- **"… is there any other account where a buyer has said they want more volume, a region, or a bigger commit?"** None clearly: three that did are already held, and a Hollowick Freight question about EU processing that the rep's note wrote off ("Probably nothing"). Right. 60 seconds, 29 cents.
- **"… Why put her ahead of that note? … And run the warm-path check you skipped …"** The "revisit at renewal" note is from a March call with Dave Olsen; nothing shows Priya can sign; Joanna Feld is the warm path. Right. 47 seconds, 20 cents.
- **"On Quillhaven, you held back the Frankfurt add-on price as unsure. What exactly is unsure …?"** "I need to correct my earlier answer": the $2,400 a month stands, and Ngozi must give 30 days' written notice. Right, after correcting itself. 33 seconds, 11 cents.

## 6. Use your own data

Connect your app's database (PostgreSQL or MySQL) or files in Amazon S3, Stripe, PostHog, Linear or GitHub, Slack, and Notion, Google Workspace or Granola in **Connectors**. Upload what no connector reaches, such as Salesforce, Gong and Zendesk exports, or press **Request a connector** under **Add data**. Tell your agent about your team, as in step 2, and what takes an account off your list.

Table files don't refresh. A version reads the files it was drafted from, so a new week's file needs a new draft (**Generate**, or **Revise** from the file's Rows panel) before a load reads it; a connected database syncs, and each load reads its latest sync. This guide takes 168 of a workspace's 200 uploads: delete last week's table files once the new draft is current, or connect those sources instead.

- **Advice, never actions.** A person decides who to call, and checks the order form before anyone prices an expansion.
- **Its limits.** On Helix Cloud a workspace gets 30 questions an hour and $15 of questions a month: about 30 Monday-sized questions, so ask follow-ups narrowly.
- **Who can read it.** On Helix Cloud every member reads everything by default. Owners and admins can restrict a member, a team or an agent's key to chosen sources.
- **Customer data.** Calls, tickets and email hold your customers' staff's names and words. Check your privacy notice and call-recording consent cover uploading them. A local install on a local model keeps them on your machine.

## Troubleshooting

- **It kept an account high on the report.** Ask it to read that account's calls, notes and email for a freeze, a tender or a one-off.
- **It won't pitch something the load holds as unsure.** Ask what exactly is unsure, and open the order form.
- **It calls Thornmere contested.** Ask who outranks whom, and what the board signed off.
- **It treats today as today.** Say the date again: the files run to 2 November 2026.
- **Priya Raman shows up twice.** One record per email address; Slack says she moved.

## Where the data comes from

Kelpwire, its customers, people and everything they wrote are made up, and nothing here describes a real company. The Stripe, PostHog, Linear and Slack exports have the shapes Foundry's connectors write; the Salesforce tables, calls, tickets, notes and emails are modelled on the tools they come from. [data/SOURCES.md](data/SOURCES.md) lists every file and what it's modelled on.

To show it to someone, use [DEMO.md](DEMO.md). This is a demonstration, never sales, legal or financial advice, and the order forms are examples, not contract templates.
