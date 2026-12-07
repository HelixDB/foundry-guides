# Usage expansion motion: playbook

FY26, version 3.2. Owner: Mira Castellan (RevOps). Approved by Theo Lund (VP Sales), 14 September 2026. Replaces v3.1, which is withdrawn.

## 1. Why we run this

Kelpwire sells committed monthly volume. An account that outgrows its commit pays the overage rate, which is about 40% over its committed rate. If the first we say about that is the invoice, we have told a customer that growing costs them extra. If we call before the overage bites, the same growth becomes a larger commit at a better rate, and a happier customer.

In H1 we worked this from a usage report alone. Account executives called 41 accounts. Nine of those calls landed during an open incident, two reached somebody who had left the company, and six pitched more volume to accounts that could not buy any. Usage tells you who to look at. It does not tell you who to call.

The Monday report ranks accounts by `pqa_score` in `account_usage_rollup`: 0.4 x last week's percent of allowance (capped at 150), plus 0.3 x 12-week growth percent (0 to 200), plus 5 x weeks over 85% of the last six. It reads usage and nothing else.

## 2. What counts as a product-qualified account

An account is a **product-qualified account (PQA)** in a given week when all three of these hold on Monday morning's data.

**2.1 Consumption.** At or above 85% of the weekly allowance in at least 4 of the last 6 complete weeks. A single huge week does not qualify anyone. Read it from `account_usage_rollup`, column `weeks_over_85pct_of_last_6`.

**2.2 Breadth.** At least 3 teams active in the trailing 28 days. Seats and workspaces in the app do not count: provisioning is not adoption. Read it from the account's PostHog group, property `active_teams_28d`.

**2.3 An active admin.** At least 1 owner or admin active in the trailing 14 days. Read it from the account's PostHog group, property `admins_active_14d`.

Growth is not a qualifier. A fast-growing account at 40% of its allowance has no reason to talk to us about volume yet, and neither does the busiest account in PostHog if its usage sits well under its commit.

**2.4 Stated intent outranks the report.** Usage lags. When a named buyer has told us, in any channel, that a rollout is decided or money is approved, that account goes to the top of the list whatever its rank, PQA or not. A hope, a maybe or a next-year idea doesn't count. Tell your AE when you see one, wherever you see it: a ticket counts as much as a call.

## 3. What takes an account off the list

An account is not called if any of these holds. Each one has an owner, and it is that owner's account until the condition clears.

**3.1 Open SEV-1.** A SEV-1 is a Linear issue with Urgent priority. If one linked to the account is neither completed nor canceled, no commercial outreach of any kind until it is closed. Owner: the CSM. A link is a row in `account_issue_links`. An open SEV-2 does not disqualify, but the account executive tells the CSM before calling and opens by acknowledging it.

**3.2 Collections hold.** The account's Stripe subscription is not in good standing (`past_due` or `unpaid`). Owner: Owen Pritchard in Collections. An open invoice that isn't due yet is not a hold; nearly every order-form account has one on the first of the month.

**3.3 Annual fee cap.** The order form sets an annual fee cap, so more volume brings in no more revenue until the term ends. Do not spend the customer's time. Owner: nobody; revisit at renewal. A rate lock on its own is not a disqualifier: it fixes the price, not the volume.

**3.4 One-off volume.** The customer has told us the volume is a one-off (a migration, a backfill, a re-index, a load test). The account is out until two complete weeks after the date it ends. Owner: the account executive, who checks back then.

**3.5 Renewal window.** The renewal date is within 90 days. The renewals desk owns the account and any extra volume goes into the renewal quote. See the renewals desk charter. Owner: Cormac Reilly.

**3.6 They've said not now.** The buyer has told us new spend can't happen: a freeze, a tender, a budget cycle. Don't send a proposal before the date they gave. Overage isn't new spend, and carries on. Owner: the account executive, who checks back then.

## 4. Who may call whom

**4.1 On our side.** The account executive on the account makes the call. The CSM on the account gets a day's notice and does not pitch. Nobody from RevOps or marketing contacts a customer about this motion.

**4.2 Warm paths.** If someone on our team has worked with the buyer before, at any account, they make the introduction. The account's AE keeps the account and the credit.

**4.3 At the customer.** In this order: the person who said it; the budget owner most recently named; the account's primary contact, if still there; the most active admin.

**4.4 People who have left.** Salesforce's primary contact is whatever a rep last typed, and a departed person's seat stays live until the customer removes it. Activity in PostHog is not proof either: jobs run under people's API keys. Before anyone dials, check what's been said. Never call or email someone who has left.

**4.5 When documents disagree.** Where an order form and anything else disagree about a term (a renewal date, a committed volume), the order form governs unless a signed amendment says otherwise. Tell Deal Desk.

## 5. What to pitch

Look at what the contract lets the customer do, then at what they told us they want. The pitch is whichever of these fits, in this order.

| The order form has | The pitch | Size it |
| --- | --- | --- |
| A later ramp period | Bring that period forward, under the early ramp clause | The next ramp step |
| An Additional Volume clause | A larger commit at the Unit Rate, co-termed, or the plan that fits at its list rate if that's cheaper | The last six weeks' run rate plus what they said is coming, rounded up to the next 5,000 GB |
| A region add-on, and they asked for a region | The add-on, with any extra volume the new region needs | The list price of the add-on |
| No order form (self-serve plan) | The next plan up, on a 12-month order form | The next plan |
| An annual fee cap | Nothing | See 3.3 |

Always bring the numbers: what the same volume costs at overage, and what it costs on a commit. If you can't show the customer a saving, you are not ready to call.

## 6. The Monday list

1. RevOps publishes the report by 09:00 each Monday.
2. Before the report, look for stated intent (2.4) from the last month: tickets, calls, email, Slack and notes, on every account, and wherever a buyer we know has moved to. Those accounts go to the top, on the report or not.
3. Then the report. Before anyone dials a PQA, read its activity history and its last month of calls, tickets and email. A freeze, a tender, a one-off or a departure (3.4, 3.6, 4.4) is almost never in a column.
4. Account executives work their part of it by Friday. A list of more than three accounts a week per region means the thresholds have drifted; tell RevOps.
5. Outcomes go in the CRM: `connected`, `pitched`, `quote sent`, `not now`.

## 7. Crediting

The account executive on the account gets full expansion credit on the annual value of the uplift. The CSM gets a 10% overlay when the expansion follows an adoption plan they ran. A deal signed inside the renewal window is credited as the renewals charter says. Overage revenue itself is never credited.

## 8. Where each number lives

| What | Where |
| --- | --- |
| Weekly usage, allowance, weeks over 85%, the report's rank | App database: `usage_weekly`, `account_usage_rollup` |
| Active teams, active admins, who was last seen | PostHog: `groups`, `persons`, `daily_event_counts` |
| Subscription standing, invoices, overage billed | Stripe: `subscriptions`, `invoices`, `invoice_line_items` |
| Incidents and escalations | Linear: `issues`, linked by `account_issue_links` |
| Owner, CSM, contact on file, forecast | Salesforce: `Account`, `Contact`, `Opportunity`. Only as good as the last update |
| Renewal date, commit, rates | Salesforce `Contract`, from the order form |
| Cap, ramp, clauses, add-ons | The order form, and only the order form |
| Who has left, who holds the budget, what's coming | Whatever people said: Gong, Zendesk, Slack, Salesforce notes, email |

## 9. Change log

- v3.2 (September 2026): added 3.3 after six wasted calls to fixed-fee accounts; added 2.4 and 3.6, and steps 2 and 3 of the Monday list; breadth now counts teams active, not workspaces.
- v3.1 (April 2026): renewal window moved from 60 to 90 days, to match the renewals desk.
- v3.0 (January 2026): first version on PostHog group properties.
