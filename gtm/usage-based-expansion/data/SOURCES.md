# Where this data comes from

**All of it is made up.** Kelpwire and its customers, people, usage, invoices, issues, contracts, calls, tickets, Slack messages, notes and emails are invented for this guide, and nothing in it describes a real company. There is no real public layer: usage-based expansion runs on a company's own private records, and nothing public would make the demo truer, so none was added for its own sake.

| What | Origin | Licence | Retrieved | SHA-256 | Changed |
| --- | --- | --- | --- | --- | --- |
| `documents/gong-transcripts` | Made up, written by hand in `scripts/corpus/`, shaped like a call recorder's export | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `documents/zendesk-tickets` | Made up, written by hand in `scripts/corpus/`, shaped like a helpdesk's ticket export | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `documents/slack` | Made up, written by hand in `scripts/corpus/`, in the layout Foundry's Slack connector writes (`backend/connector/slack.go`) | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `documents/salesforce-notes` | Made up, written by hand in `scripts/corpus/`, shaped like a CRM's activity report | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `documents/customer-emails`, `live` | Made up, written by hand in `scripts/corpus/`, shaped like a mail client's thread print | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `documents/order-forms` | Made up by `scripts/documents.mjs`, printed to PDF by Chromium | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `documents/playbooks` | Made up, written by hand in `scripts/corpus/` | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `tables/app`, `db` | Made up by `scripts/build.mjs`, from a seed | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `tables/salesforce` | Made up by `scripts/build.mjs` and `scripts/crm.mjs`, as report exports with Salesforce's object and field names | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `tables/posthog` | Made up by `scripts/build.mjs`, with the tables and columns of `backend/connector/posthog.go` | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `tables/stripe` | Made up by `scripts/build.mjs`, with the tables and columns of `backend/connector/stripe.go` | This repository's Apache 2.0 | Not downloaded | None | Not applicable |
| `tables/linear` | Made up by `scripts/build.mjs`, with the columns of `backend/connector/linear.go` | This repository's Apache 2.0 | Not downloaded | None | Not applicable |

## The connectors' shapes

The exports use the connectors' names, so a real connection can replace a file without changing how anything joins.

- **PostHog:** `groups`, `persons` and `daily_event_counts`, with a person's and a group's `properties` as JSON. The connector also syncs `person_distinct_ids` and `events`, left out here. `active_users_28d`, `active_teams_28d` and `admins_active_14d` on a group, and `team`, `app_role` and `last_seen_on` on a person, are properties Kelpwire's own nightly job is imagined to set: PostHog doesn't compute them itself.
- **Stripe:** `customers`, `subscriptions`, `invoices` and `invoice_line_items`, with `id` as `<object>_id`, references as `<table>_id` and timestamps as ISO 8601, as the connector writes them. Each is a subset of the object's fields. Field names follow Stripe's API, version 2024-06-20, which the connector pins ([the invoice object](https://docs.stripe.com/api/invoices/object?api-version=2024-06-20)). Amounts are in cents.
- **Linear:** `issues`, snake_case, with `priority` on Linear's scale, where 1 is Urgent. Linear's URLs are on `linear.example`. The connector doesn't read Linear's customer records, so the join from an account to an issue is `account_issue_links` in the app database, standing in for the row an internal support tool would write.
- **Slack:** each channel's day is one document, `# #channel, YYYY-MM-DD`, the channel's id, then each message as `**Name** HH:MM: text` and each thread reply under it, as the connector writes it.

Foundry has no connector for Gong, Zendesk or Salesforce, so their exports are uploaded: calls, tickets and Salesforce's activity history as documents, one file each, and Salesforce's reports as table files. Their layouts are this guide's, modelled on what those tools export: a heading per chapter of a call, a heading per comment of a ticket, and a heading per activity of a report. Salesforce's tables are report exports, with custom fields such as `Kelpwire_Account_ID__c` and `Health__c` invented for Kelpwire.

## How the documents are written

Nothing in a document was written for the machine. There is no record section and no sentence that restates a fact for a verifier. The lines that decide the answer are asides from people busy with something else: a QBR template reminder on Slack, a SAML question on a ticket, a rep's note on a proposal put on hold.

What was done for the machine is structure, and only as far as real exports already go. Earlier versions of Foundry read only the first 400 bytes of a section when answering, and a Markdown heading starts one, so each deciding line sits near the top of its chapter, comment or activity. Foundry now reads a section it finds whole; `scripts/verify.mjs` still checks each line with `reach()` against the stricter bound, and they can be read as people wrote them. Tickets and notes name their account in a header, and the people on a call name theirs when it comes up, as someone reading a report off a screen would.

The twelve transcripts of the accounts the guide talks about, and the documents that decide the answer, were written first. The other documents are the haystack, written one at a time with their own topics, and no two share a main topic. Roughly one in six of them holds a small aside that doesn't matter ("our finance person's leaving in December"), so that the deciding lines aren't the only asides in the corpus.

## What it is modelled on

Kelpwire's playbook, order forms and thresholds are invented, and are this guide's own. No published source defines a standard PQA, and the sources below don't agree on one. They were read for how the motion works in practice, and nothing was copied from them.

- A PQA as company-level metrics against thresholds, combining product activity, fit and where the account is in the sales process: [Inflection](https://www.inflection.io/post/whats-a-product-qualified-account-pqa-and-why-should-i-care). The 85% threshold is in the range one playbook cites for licence utilization: [Pedowitz Group](https://www.pedowitzgroup.com/how-do-i-identify-expansion-opportunities-in-existing-accounts).
- Opening the conversation before the overage invoice does, and commit burn as a signal: [Nue](https://www.nue.io/resources/articles/gtm-consumption-signals/), [m3ter](https://www.m3ter.com/blog/commitments-with-m3ter).
- Commit contracts: terms, drawdown and overage: [Metronome](https://metronome.com/blog/a-practical-guide-to-enterprise-commit-contracts), [L.E.K.](https://www.lek.com/insights/saas-pricing/mastering-overages-saas-pricing-models).
- Ramp schedules and overage on each step: [Flexprice](https://flexprice.io/glossary/ramp-pricing).
- A weekly list from billing signals, usage growth, adoption gaps and retention risk, and expansion only once a customer is unlikely to leave: [PostHog's handbook](https://posthog.com/handbook/growth/sales/expansion-and-retention).

We found no public source for holding commercial outreach during an open SEV-1, a collections hold or a stated budget freeze, or for putting stated intent above a usage rank. Sections 2.4, 3, 4 and the Monday list's steps 2 and 3 of the playbook are this guide's invention, from how such a policy would plausibly read. A practitioner should treat them as an example to replace with their own.

## What disagrees on purpose

One value is planted to disagree, so a load has a conflict to hold back for review: Alderquay Insurance's renewal date. Its signed order form, KW-OF-2025-0177, says 30 June 2027. Its Salesforce `Contract` row says 15 January 2027, typed over after the CPQ tool copied the form (`CONTRACT_EDITS` in `scripts/crm.mjs`), and its procurement team's email works to the same wrong date. The playbook's 4.5 says the order form governs. Alderquay isn't product qualified, so the hero question doesn't turn on it; Salesforce's date would hand it to the renewals desk. `scripts/verify.mjs` checks that it is the only renewal date that disagrees.

Everything else agrees across sources: Stripe bills each month the volume the order form commits that month (Tallowbrook's ramp included), each team's Linear issues are numbered in the order they were made, seats are given before their holders show up in PostHog, and each open commit uplift in Salesforce is priced as the playbook's section 5 says. `scripts/verify.mjs` checks each.

## People and companies

Every person and company is invented, and every address is on an `.example` domain. Kelpwire was searched on 3 November 2026 and Thornmere Foods on 4 November 2026, and no company of that name turned up in its industry. The other named accounts were searched on 3 November 2026. The other account names are made by the seeded generator from invented place-like words, and weren't searched one by one. Any resemblance is a coincidence, and nothing here is a claim about a real company.

On purpose, the documents name a few people the tables don't hold: Kelpwire's engineers, who aren't in Salesforce; a customer's colleague by first name, as people do; Gong's "Unknown Speaker"; one contractor and a couple of mailboxes on a ticket or email. Everyone else who speaks or is addressed in a document is in `seats` or Salesforce's `User`, which `scripts/verify.mjs` checks.

## Rebuilding

`node scripts/build.mjs`, run from this guide's folder, rewrites `data/` from seed 20261102 and `scripts/corpus/`, the same on every machine but for the PDFs' creation dates. It needs a headless Chrome for the PDFs: Playwright's Chromium, or any Chrome named by `CHROME_BIN`. `scripts/verify.mjs` works every answer out from `data/` again, without using `build.mjs`, reading the PDFs by their text layer.
