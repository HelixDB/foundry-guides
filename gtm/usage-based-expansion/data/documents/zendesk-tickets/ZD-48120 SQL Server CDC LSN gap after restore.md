# Ticket #48120: SQL Server CDC LSN gap after restore

Organization: Lanyon Air | Requester: Karim Cieslak <karim.cieslak@lanyonair.example> | Assignee: Keiko Aldana | Group: Tier 2 | Priority: High | Status: Open | Type: Incident | Tags: sqlserver, beta, cdc, lsn, escalated, CONN-5388 | Channel: Email | Satisfaction: Not offered

## Karim Cieslak, 14 Oct 2026 07:31

Our crew-scheduling SQL Server was restored from a backup after a storage fault on Monday night. Since then the Kelpwire SQL Server CDC connector fails with "start LSN is before the minimum LSN available in the capture instance". We run flight ops reporting off this table, it is stale since 23:40 on Monday. We were told in the sales process that SQL Server was production ready. I'd like someone senior on this.

Karim Cieslak
Data Engineering Lead, Lanyon Air
Lanyon Air Limited, registered in England. This email and attachments are confidential and intended solely for the addressee.

## Keiko Aldana, 14 Oct 2026 08:10

Hi Karim,

I'm sorry about the disruption. The error means the CDC change tables on the restored database start later than the position our connector last read, so there's a gap: the restore rolled back the capture instance and the log position we hold no longer exists. We can't resume from that point. The connector needs a resnapshot of the captured tables to get back in sync.

Can you confirm that cdc is still enabled on the restored database (sys.databases is_cdc_enabled) and which tables are captured? I'd rather not start the resnapshot before we've confirmed that.

Keiko

## Karim Cieslak, 14 Oct 2026 08:25

is_cdc_enabled = 1. Capture instances: dbo_crew_roster, dbo_duty_assignments, dbo_swap_requests. The restore also took the data back about 6 hours, so anything written to the source after that is also gone from the source. Do you have the changes from between? That's what I need, not a snapshot.

## Keiko Aldana (internal note), 14 Oct 2026 09:02

Customer asking for changes between backup and fault. We do have them: we read them before the restore, delivered to the warehouse. The source lost them but the warehouse has them. A resnapshot would overwrite the warehouse with the rolled back source and lose them. Don't resnapshot yet. Asking Ravi / Bertrand how to preserve the warehouse as is and resume. SQL Server connector is beta, so resync options are limited.

## Ravi Nair (internal note), 14 Oct 2026 09:40

Bertrand says: options are (a) resnapshot with "keep deleted rows" mode, which writes the new state but we'd need the customer's warehouse to hold the history table too, or (b) reposition to the new minimum LSN with a "skip gap" flag, which only an engineer can set. B can do (b) today. Customer has to accept that anything the source lost isn't reconciled; they have to decide what to do with those 6 hours. Opened CONN-5388 for the reposition.

## Keiko Aldana, 14 Oct 2026 09:55

Karim, thanks for the clear explanation, and I'm glad you said that because it changes what we should do. We hold on to what we already delivered, so the warehouse has the changes from the six hours the restore removed from your source. A resnapshot would replace those with the restored state, so I haven't started one.

Instead, our engineering team can reposition the connector to the first available LSN on the restored database and continue from there. This keeps what's in your warehouse and applies changes from now on. The part we can't do is reconcile the two: any rows that exist in the warehouse but not in the restored source will stay there, and rows changed in the source via the restore won't be fixed. That reconciliation is something you'd need to decide on.

Is it OK for us to go ahead with the reposition? It is tracked as CONN-5388.

## Karim Cieslak, 14 Oct 2026 10:30

We need to think about that. The six hours of data the warehouse has are actually correct, our DBA is manually replaying them in the source tonight from the application logs. If she replays them, the CDC will pick them up as new changes and you'll have duplicates in the warehouse. Which is a problem for our reporting.

## Keiko Aldana, 14 Oct 2026 10:48

Thank you, that's useful. With the pipeline's upsert mode and a primary key on each table, replayed rows with the same key replace the earlier row rather than duplicating, so on dbo_crew_roster and dbo_duty_assignments you should be fine. Do all three tables have primary keys? dbo_swap_requests I'm not sure about.

## Karim Cieslak, 14 Oct 2026 11:12

swap_requests has no PK, it has a unique index. I'll have to check what Kelpwire does with that.

## Keiko Aldana, 14 Oct 2026 11:40

A unique index works as a key for CDC mode as long as it's on non-null columns. I'll confirm with the engineer and come back to you before anything is started.

## System, 14 Oct 2026 11:41

Ticket updated. Awaiting internal confirmation.
