# Ticket #47095: Column type change broke the destination

Organization: Quenby Stores | Requester: Yara Arslan <yara.arslan@quenbystores.example> | Assignee: Keiko Aldana | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Problem | Tags: schema, bigquery, column_type, CONN-5120 | Channel: Email | Satisfaction: Offered

## Yara Arslan, 13 Aug 2026 12:05

We changed orders.discount from integer to numeric(10,2) in Postgres this morning. Pipeline went red with "destination type mismatch" and stopped. Can you just make it work? We can't do a resnapshot of orders, it's 600GB.

## Keiko Aldana, 13 Aug 2026 12:41

Hi Yara,

Thanks for the details. When a column is widened in a compatible way we change the destination type for you, but BigQuery doesn't allow an in-place change from INT64 to NUMERIC, so the pipeline stops rather than guess. You don't need a full resnapshot of the table. The options are:

1. Add a new column in the destination (discount_v2 NUMERIC) and let Kelpwire write to it, then rename the columns once it has caught up.
2. Resnapshot only the column using a column-level resync.

Let me know which you prefer and I can set it up.

Keiko

## Yara Arslan, 13 Aug 2026 13:07

Option 1. How do we do it, will you do it?

## Keiko Aldana (internal note), 13 Aug 2026 13:30

Column-level resync is not a real feature, it's on the roadmap (CONN-5120). Option 2 doesn't exist as I described. I got that from a macro. Option 1 is real: schema override on the pipeline. Need to correct myself with the customer.

## Keiko Aldana, 13 Aug 2026 13:34

Yara, a correction before you go ahead: I mentioned a column-level resync, and that isn't available yet, please disregard option 2. Option 1 is right. Under Pipeline > Schema > orders.discount, choose "Write to new column" and name it discount_v2; the pipeline will resume, write new changes to discount_v2, and backfill existing rows for that column only. When it's finished you can rename in BigQuery. I've tracked the column-level resync request as CONN-5120. Sorry for the confusion.

## Yara Arslan, 13 Aug 2026 14:15

Right, it resumed. Backfill running. Please tell your macros to be careful.

## Keiko Aldana, 13 Aug 2026 14:22

Noted, thank you for your patience.

## System, 18 Aug 2026 14:23

Status changed from Pending to Solved. Satisfaction survey sent to requester.
