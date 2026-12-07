# Ticket #47766: Duplicate deletes in Iceberg destination

Organization: Penwarne Cloud | Requester: Mateo Rahman <mateo.rahman@penwarnecloud.example> | Assignee: Keiko Aldana | Group: Tier 2 | Priority: Normal | Status: Pending | Type: Problem | Tags: iceberg, deletes, bug, INC-0603 | Channel: Email | Satisfaction: Not offered

## Mateo Rahman, 25 Sep 2026 11:20

Rows we deleted in Postgres are still showing up in the Iceberg table when we query from Trino. Specifically accounts deleted in the last two weeks. Updates look fine. Using Iceberg v2, merge-on-read.

## Keiko Aldana, 25 Sep 2026 12:05

Hi Mateo, thanks for reporting. Could you send me the table name, and the primary key of one deleted row that still shows up?

## Mateo Rahman, 25 Sep 2026 12:30

Table prod.accounts, key account_id = 'ac_77194'. Deleted from source on 14 Sep.

## Keiko Aldana (internal note), 25 Sep 2026 14:10

Reproduced in our test env: delete on a row whose last update was in the same commit batch writes the equality delete with the wrong sequence number, so the delete doesn't apply to the data file. Only when insert/update and delete land in one micro-batch. Sent to Linear as INC-0603, Jess Rowan picking it up. Workaround: run a compaction (rewrite_data_files) which applies deletes.

## Keiko Aldana, 25 Sep 2026 14:25

Hi Mateo, we've been able to reproduce this. Deletes that arrive in the same batch as a change to the same row are being written with the wrong sequence number, so query engines don't apply them. Engineering has it as INC-0603 and is working on a fix. In the meantime, running a rewrite_data_files compaction on the table will apply the outstanding deletes. I'll update you here when a fix is released.

## System, 25 Sep 2026 14:26

Status changed from Open to Pending. Waiting on engineering.
