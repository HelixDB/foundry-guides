# Ticket #47020: Backfill stuck at 80 percent

Organization: Harlowe Broadcasting | Requester: Malik Castano <malik.castano@harlowebroadcasting.example> | Assignee: Tobias Wren | Group: Tier 2 | Priority: High | Status: Solved | Type: Problem | Tags: backfill, bigquery, stalled, SUP-3307 | Channel: Email | Satisfaction: Good

## Malik Castano, 5 Aug 2026 10:15

We started a backfill of ad_impressions to BigQuery on Monday. It reached 80% on Tuesday morning and hasn't moved since. 36 hours at exactly 80.3%. The pipeline shows "Running" and no errors. Estimated rows were 4.1 billion. We need this done before the weekend for a finance close.

## Tobias Wren, 5 Aug 2026 10:50

Hi Malik, thanks for flagging this. Can you tell me which partition or key range the backfill is working on? It should be shown on the pipeline's Backfill tab as "Current range".

Tobias

## Malik Castano, 5 Aug 2026 11:12

Current range: id 3,290,000,000 to 3,300,000,000. It says that since Tuesday.

## Tobias Wren (internal note), 5 Aug 2026 11:48

Worker logs: chunk 3.29B-3.30B is retrying every 10 min, source query timing out at 600s. Their ad_impressions table is range-partitioned and the chunk straddles a partition that was detached and reattached (heavy lock wait?). Source side probably holding a lock on the partition. Might also be our chunk sizing since the id distribution is sparse there (a 10M id range holds 60M rows?). Asking Eero.

## Eero Salo (internal note), 5 Aug 2026 13:20

It's us. Sparse ids around there, the chunker assumes roughly uniform density and this range has ~60M rows, chunk query's ORDER BY id LIMIT scan takes more than 600s on their replica. We should split adaptively; filed SUP-3307. Workaround: set chunk size to 1M ids for this backfill, which we can do from the admin side without restarting it.

## Tobias Wren, 5 Aug 2026 13:41

Hi Malik, we've found the cause. A section of ad_impressions around id 3.29 billion is much denser than the rest, so our backfill chunk there is too large to read within the query timeout and keeps retrying. We've reduced the chunk size for your backfill from our side, which will make progress without restarting it. This is a flaw in how we size chunks and we've logged it with engineering (SUP-3307).

Please let me know if the percentage moves in the next hour.

## Malik Castano, 5 Aug 2026 14:30

It moved. 81.9% and climbing. Why did nobody get alerted about a backfill with no progress for 36 hours? We found it ourselves.

## Tobias Wren, 5 Aug 2026 14:48

Fair question. There's no alert for a stalled backfill at the moment, only for pipeline errors and lag; I've added your point to SUP-3307. 

## Malik Castano, 6 Aug 2026 08:05

Done at 04:40. Row count matches within the tolerance. OK, close it.

## System, 11 Aug 2026 08:06

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 11 Aug 2026 09:41

Satisfaction received: Good. No comment left.
