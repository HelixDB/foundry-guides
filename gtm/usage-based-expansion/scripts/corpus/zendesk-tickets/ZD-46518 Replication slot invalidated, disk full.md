# Ticket #46518: Replication slot invalidated, disk full

Organization: Barrowleigh Utilities | Requester: Isla Cieslak <isla.cieslak@barrowleighutilities.example> | Assignee: Marisol Vega | Group: Tier 2 | Priority: Urgent | Status: Solved | Type: Incident | Tags: postgres, replication_slot, resnapshot, escalated, INC-0451 | Channel: Email | Satisfaction: Good

## Isla Cieslak, 19 May 2026 04:51

Primary Postgres hit 100% disk at 02:40 local. We found WAL had grown to 1.1 TB. We dropped the Kelpwire slot to free space (it was the oldest) and brought the database back at 04:10. The meter_reads pipeline now says "Slot not found" and is red. Please advise how to bring it back. I need to know whether we lost any data.

Isla Cieslak
Platform Lead, Barrowleigh Utilities
Barrowleigh Utilities Ltd. This message is confidential and may be privileged.

## Marisol Vega, 19 May 2026 05:20

Hi Isla,

Sorry to hear about the night. Kelpwire can't recover from a dropped slot by resuming, because the log position it held is gone. The pipeline needs a resnapshot of the affected tables, which re-reads current state, and then picks up the log from a new slot. Changes to the source while there was no slot aren't replayed individually, but the resnapshot brings the destination in line with the source as it is now.

Before I trigger it, can you confirm you'd like the resnapshot to run for all 14 tables in meter_reads, and whether you'd prefer to wait until the quiet window tonight? The biggest table (readings, around 900 GB) will take most of a day.

Marisol

## Isla Cieslak, 19 May 2026 05:34

Everything, now. Start it. And tell me why our slot grew to 1.1 TB, no one told me Kelpwire could do that.

## Marisol Vega (internal note), 19 May 2026 05:41

Pulled our side. Pipeline was paused by a user (Hamid?) on 11 May for "testing", never resumed. Paused pipelines keep the slot, so the source retained WAL. We send "paused > 24h" email to the pipeline owner, who left in April (bounced). Kelpwire doesn't set max_slot_wal_keep_size, that's the customer's. Starting resnapshot. Looping Ravi because customer's going to ask about the missing alert. Opening INC-0451 for the resnapshot run itself since the large table needs a larger worker.

## Marisol Vega, 19 May 2026 05:55

Resnapshot started for all 14 tables, you'll see it on the pipeline page. I'm also asking our incident team to give it more worker capacity, so the readings table shouldn't take as long as a normal run (INC-0451).

On the growth: a replication slot holds back WAL until the consumer reads it. The pipeline was paused from 11 May, and while a pipeline is paused the slot stays in place so that it can resume without loss, so the WAL kept accumulating. We do send an email when a pipeline has been paused for more than 24 hours, but I can see it was addressed to a user who is no longer in your workspace. I'm sorry about that.

## Isla Cieslak, 19 May 2026 06:20

Hamid paused it to test the cutover to the replica and forgot. OK. I don't blame you for the pause but it's a bad design that a paused pipeline can fill a customer's disk. Is there a setting for this?

## Marisol Vega, 19 May 2026 07:02

There are two things that help. On the Postgres side, max_slot_wal_keep_size (PG 13+) puts a ceiling on what a slot can retain; the slot is invalidated if it goes over, rather than filling the disk. On our side, under Settings > Alerts you can add a WAL retention alert that fires at a size threshold you choose, sent to a channel rather than a person. Docs: https://docs.kelpwire.example/postgres/wal-retention

## Isla Cieslak, 19 May 2026 07:15

I'll set both. What threshold do you suggest

## Marisol Vega, 19 May 2026 07:32

For alerts, something like 20 percent of the volume's free space is common. For max_slot_wal_keep_size, it depends on how long you'd accept the pipeline being down before a resnapshot, so more your decision than ours.

## Isla Cieslak, 20 May 2026 09:10

Resnapshot status? readings is at 31%.

## Marisol Vega, 20 May 2026 09:25

Readings is at 38% and tracking to finish around 02:00 UTC tomorrow. The other 13 tables are done and flowing. INC-0451 covers the extra capacity and I'll post here when it closes.

## Marisol Vega (internal note), 20 May 2026 09:27

Daria on INC-0451 says worker is bound by source read throughput not by us, giving it more cores would not help. Telling the customer nothing, ETA stands.

## Isla Cieslak, 21 May 2026 08:02

Finished overnight. Row counts match for all 14. WAL alert is on. max_slot_wal_keep_size set to 200GB. Thanks for the weekend support Marisol (I know it wasn't the weekend).

## Marisol Vega, 21 May 2026 08:30

You're very welcome, glad everything lines up. I'll mark this solved, and reopen it if you see anything odd with the new slot.

## System, 21 May 2026 08:31

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 22 May 2026 07:18

Satisfaction received: Good. Comment: "Marisol was great. The paused pipeline thing needs a better warning."
