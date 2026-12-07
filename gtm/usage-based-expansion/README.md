# Know who to call this week, from what your customers already told you

Your usage report says who looks hot. Your calls, tickets, Slack and email say who has left, who has frozen spending and who is about to grow. Foundry reads all of it together. On Monday, ask who to call about expanding, and every line of the answer links to the row or sentence it came from.

For anyone who sells on usage and decides each week who to call: a head of sales, a RevOps lead or a founder.

**About 40 minutes to set up, most of it waiting. About $7.40 of AI. Questions cost cents.**

## What you'll see

Kelpwire is a made-up company that sells a data pipeline on usage. Every Monday, after the usage report, its account executives decide who to call about expanding. This week the report's top account is Marrowgate Freight, at 141% of its allowance, with a bigger commit already on the table. By the numbers, that's the first call.

But the contact on that deal left a month ago. And the account that should come first is 85th of 157 on the report: its new VP Data mentioned in a support ticket, about something else, that eight more plants are moving over in Q1.

We asked Foundry who to call this week, who to ask for and what to pitch. The first answer took 107 seconds and cost 58 cents:

> The list: Thornmere Foods first, then Tallowbrook Payments and Marrowgate Freight (with a caveat), then Ostlers Cold Chain, then Quillhaven Health Data.
>
> Priya Raman, VP Data, wrote in a ticket on 27 Oct that they are moving the other eight plants onto Kelpwire in Q1, with the first cutover on 11 January, and that the board signed off the budget in September [c2]. The playbook puts stated intent with approved money at the top of the list whatever the usage rank [c3].
>
> Do not call Priya Raman, the contact on that opportunity. Slack says she left on 2 Oct [c7].

Each `[c…]` opens its source. Nobody pointed it at the ticket or the playbook. Over a few follow-ups, it caught more of what the records get wrong:

| The records say                                 | What Foundry found                                                  | Where it found it |
| ----------------------------------------------- | ------------------------------------------------------------------- | ----------------- |
| Marrowgate tops the report: ask for Priya Raman | Priya left on 2 October. She's VP Data at Thornmere now             | Slack             |
| Thornmere is 85th of 157                        | Eight more plants move over in Q1, budget signed off                | A support ticket  |
| Ostlers' usage is climbing                      | It's a one-off backfill that ends on 6 November                     | A recorded call   |
| Tallowbrook's bigger commit is in negotiation   | Finance froze new vendor commits until February at the earliest     | A rep's CRM note  |
| Quillhaven is "a lower-priority call"           | Its buyer wrote "Budget's mine and it's there", and needs Frankfurt | A customer email  |

A second session, in a new thread, ended on the data's answer: two real asks this week, Quillhaven and Thornmere, with Tallowbrook, Marrowgate and Ostlers kept warm.

**Then new information arrived.** At 07:40 on Tuesday 3 November, Renata Carvalho at Tallowbrook emailed: the freeze is lifted, and if she doesn't place it by Friday it goes back in the pot. We moved the email into Foundry, and 43 seconds later it had read it, with nobody reloading anything. Asked again, in 18 seconds, for 8 cents:

> Yes, it changes things. Renata's 3 Nov email makes Tallowbrook a decided, time-boxed deal, so call her first this week.

It took the day we asked, 23 November, as today, and said her Friday deadline had passed. Told it was Tuesday 3 November, it read her order form and said what it allows by Friday: "Yes for the first step, no for the second."

**It's not perfect.** It finds more when you push. Our first session never reached Tallowbrook's freeze or Marrowgate's tender, so its last list still pitched both, and one answer said it had read Tallowbrook's notes whole when it had missed the newest entry. In a second session, asking it to search every set for anyone with budget found the freeze. No answer sized Thornmere's expansion. Open the citations your call rests on.

## What you'll build

```mermaid
flowchart LR
  U["Usage, accounts<br/>and seats"] --> F
  T["CRM, billing, product<br/>analytics, incidents"] --> F
  D["Calls, tickets, Slack, CRM notes,<br/>email, order forms, playbooks"] --> F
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

Connect the tools your revenue team already uses. In Foundry, open **Data** and press **Add data**.

| What you have                           | Connect it with                                              |
| --------------------------------------- | ------------------------------------------------------------ |
| Usage, accounts and seats               | PostgreSQL, MySQL or Amazon S3, wherever your app keeps them |
| Billing and subscriptions               | Stripe                                                       |
| Product analytics                       | PostHog                                                      |
| Incidents and issues                    | Linear or GitHub                                             |
| Customer and team channels              | Slack                                                        |
| Playbooks, rate cards and account plans | Notion or Google Workspace                                   |
| Meeting notes                           | Granola                                                      |

Then top up with documents. Anything no connector reaches, such as CRM report exports, call transcripts, helpdesk tickets, customer email or signed order forms, goes in with **Upload documents**. Exports that name the account and the person in full are the ones that get found.

**Need a connector we don't have?** [Book a quick chat](https://cal.com/team/helixdb/quick-chat) or email [founders@helix-db.com](mailto:founders@helix-db.com).

**Trying it with our made-up data?** Add the sources under [Where the data comes from](#where-the-data-comes-from), and keep `data/live` back for step 4.

## 2. Ask your agent to set it up

Tell it who you are, what you decide and what you connected, in your own words. We said:

> Set up Foundry for Kelpwire. I run revenue at Kelpwire. We sell on usage: customers commit to so many GB a month and pay overage above it. Every Monday our account executives decide which customers to call about expanding, who to ask for there and what to pitch. The usage report only says who to look at; what customers have told us decides it. A buyer who says a rollout is decided or the money is there goes first, on the report or not, and when a champion moves to another customer, we follow them there. A freeze, a tender, a one-off migration or an open incident takes an account off the list however high it ranks, and we never call someone who has left. Most of that is only in calls, tickets, Slack, Salesforce notes and email. Our expansion playbook has the rules. Our app tables, Salesforce, Stripe, PostHog and Linear exports, playbooks, order forms, Gong calls, Zendesk tickets, Slack, Salesforce notes and customer emails are already uploaded to the Kelpwire workspace.

It writes the goal, drafts the ontology, loads it and hands you the links, asking before anything that spends. Ours took 17 minutes and $4.95 to draft, then 17 minutes and $2.44 to load. At busy times the draft can queue first: ours waited about 90 minutes.

<details>
<summary>The goal it wrote</summary>

```text
For Kelpwire's revenue team and account executives. We sell on usage: each customer commits to so many GB a month and pays overage above it. Every Monday, after the weekly usage report, the AEs decide which customers to call about expanding, who to ask for there and what to pitch.

Who should we call this week to expand, who do we ask for there, and what do we pitch?
Which customers ran over their committed GB in the latest weekly usage report, by how much, and for how many weeks?
Which customers are close to their commitment, or growing fastest?
What does each customer's signed order form commit them to: GB a month, overage rate, term, renewal date?
Who signs for more at each customer, who is our champion there, and has either changed role or left?
What stands in the way of an expansion: open tickets or incidents, unpaid or disputed invoices, security or procurement reviews, budget?
What have we already pitched, quoted or promised a customer, and what have they asked us for?
Which customers renew soon, and which belong to the renewals desk rather than the AE?

The weekly usage report is the app's weekly usage table. The signed order form is the source of truth for a customer's commitment; Stripe invoices are what we actually billed.
One customer appears in the app tables, Salesforce, Stripe and PostHog: match them into one account by ids and email domains, not by name alone, since several customers have similar names.
People appear in Salesforce contacts, app seats, PostHog, calls, emails, tickets and Slack: match each to their account.
The expansion playbook, the renewals desk charter and the 2026 rate card say how we decide who to call, who owns the account and how to price an expansion.
Gong calls, Zendesk tickets, Slack, Salesforce notes and customer emails say what customers want, who is involved and what is in the way; when one is newer than a table and says something changed, the newer word wins.
Leave out Kelpwire's own test and internal accounts.
```

</details>

## 3. See what it built

Open the ontology. Ours had 11 types, such as accounts, weekly usage, order forms, people, seats, tickets and invoices, joined by 18 links, all drafted from the files. It also wrote four rules from the playbook, such as which accounts qualify on usage and what holds one back.

## 4. Ask it

Open **Analyst** and ask what you'd ask on a Monday after the usage report. Say the date: the files run to 3 November 2026. Try the week above: Monday 2 November.

- **It reads the playbook first,** not just the usage report, so a buyer who says the money is there goes to the top.
- **Every claim links to its source.** Click one to see the sentence in its call, ticket or email.
- **It says what it didn't read,** so you know what to ask next.
- **It reads more when you ask.** Ask it to search every set for anyone who says they have budget or more sites coming, and it will.

Then move the file in `data/live` into **Customer emails**, wait a minute, and ask whether it changes who to call first.

## 5. Keep asking

Things we asked on an earlier draft, on 9 November:

- **Which accounts look hot on usage but shouldn't be pitched?** Four, each with the rule that holds it back, in 25 seconds. It checked only the rules, and said so. Then ask what their notes and emails say.
- **Which customers have a fee cap, and how close are they?** One, Harrowmere Energy, at $620,000 a year, in 12 seconds. It said it couldn't tell how close, because the load holds no billed spend.
- **Who holds the budget at Quillhaven Health Data, and what did they ask for?** Ngozi Adeyemi, quoting "Budget's mine and it's there", and her three asks, in 13 seconds.

## 6. Use your own data

Once your own tools are connected (step 1), tell your agent about your team, as in step 2. Load again each Monday after the usage report, so the tables are current. A new document in a set it reads is read on its own, as the email was. Before you rely on it:

- **Ask on the accounts that merit it.** A workspace gets 30 questions an hour and $30 of AI a month.
- **Treat answers as advice, never as actions.** A person decides who to call, and checks the order form before anyone prices an expansion.
- **Keep a workspace to people who may read all of it.** Everyone in a workspace can read everything in it.

## Troubleshooting

- **The draft is taking a while.** At busy times drafts queue before they start. Ours waited about 90 minutes.
- **A follow-up treats today as the date.** Say the date again: the files run to 3 November 2026.
- **The first list missed a blocker.** Before you send the list, ask it to search every set for budget, freezes or tenders on the accounts it names.
- **It said it read everything, and hadn't.** Ask again on the account you're about to call, and open what it cites.
- **One person shows up as two.** Priya Raman is in the tables twice, under two emails. The answers joined them by name and timeline, and said no document says so outright.
- **A citation points at the wrong call.** One backed a Marrowgate claim with a line from another customer's call. Open the citations you act on.

## Where the data comes from

Kelpwire, its customers, people and everything they wrote are made up. Nothing here is real. The PostHog, Stripe and Linear exports and the Slack days have the shapes Foundry's connectors write, and the calls, tickets, notes and emails are modelled on the tools they come from. [data/SOURCES.md](data/SOURCES.md) lists every file and what it's modelled on.

To try it, add these in **Data**, one set per folder. Keep `data/live` back: it's the email that arrives in step 4.

| Source              | What it holds                                                       | Add it                                                  |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------- |
| Kelpwire app tables | Accounts, plans, seats, weekly usage and the Monday report          | Connect PostgreSQL (below), or upload `data/tables/app` |
| Salesforce export   | Owners, contacts, opportunities, renewal dates and commits          | Upload `data/tables/salesforce`                         |
| PostHog export      | Which teams and admins are active                                   | Upload `data/tables/posthog`                            |
| Stripe export       | Subscriptions and invoices                                          | Upload `data/tables/stripe`                             |
| Linear export       | Incidents, and whether they're still open                           | Upload `data/tables/linear`                             |
| Playbooks           | The expansion playbook, the renewals desk charter and the rate card | Upload `data/documents/playbooks`                       |
| Order forms         | Signed contracts                                                    | Upload `data/documents/order-forms`                     |
| Gong transcripts    | Recorded customer calls                                             | Upload `data/documents/gong-transcripts`                |
| Zendesk tickets     | Support threads                                                     | Upload `data/documents/zendesk-tickets`                 |
| Slack               | Days of the team's channels                                         | Upload `data/documents/slack`                           |
| Salesforce notes    | CSMs' and AEs' activity notes                                       | Upload `data/documents/salesforce-notes`                |
| Customer emails     | Email threads with customers                                        | Upload `data/documents/customer-emails`                 |

To connect the app database, run Foundry on your own computer ([setup](../../_shared/setup.md)) and start it from this folder with `docker compose -f data/db/compose.yaml up -d --wait`. Then add a PostgreSQL connection: host `gtm-app`, database `app`, user `foundry_reader`, password `kelpwire-reader-made-up`, and **Encryption** set to **No TLS**. A local install has no Helix MCP, so set it up in the app instead: **New ontology**, choose the connection and the sets, and paste the goal from step 2. Helix Cloud can't reach your computer, so there, run `data/db/seed.sql` on a PostgreSQL database it can reach, or upload the table files. Our 23 November run used the uploaded files. The database connected and synced on a local install on 3 November, but the data has changed since.

To show it to someone, use [DEMO.md](DEMO.md). This is a demo, never sales, legal or financial advice, and the order forms are examples, not contract templates.
