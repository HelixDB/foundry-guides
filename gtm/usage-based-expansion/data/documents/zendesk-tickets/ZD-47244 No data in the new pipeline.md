# Ticket #47244: No data in the new pipeline

Organization: Eskerby Games | Requester: Oren Olsen <oren.olsen@eskerbygames.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Question | Tags: pipeline, how_to, snowflake | Channel: Web | Satisfaction: Good

## Oren Olsen, 26 Aug 2026 11:02

Set up a new pipeline from Postgres to Snowflake an hour ago. It says Healthy and lag 2s but the Snowflake table is empty. Is something broken?

## Tobias Wren, 26 Aug 2026 11:30

Hi Oren, thanks for writing in. Nothing looks broken on our side, the pipeline is healthy and reading the log. Two things to check: which tables are selected under the pipeline's Tables tab, and whether the initial snapshot option is on (Pipeline > Settings > Initial load). With initial load off, only changes made after the pipeline starts are delivered, so existing rows won't show up until they change.

## Oren Olsen, 26 Aug 2026 11:44

Initial load is off. I unticked it because I thought it would be faster. Can I turn it on now?

## Tobias Wren, 26 Aug 2026 11:51

Yes. Turn it on and choose "Resnapshot selected tables" on the Tables tab. It will copy existing rows and then continue with changes. For a small table this takes a few minutes.

## Oren Olsen, 26 Aug 2026 12:20

Works, 1.2M rows in. Sorry, user error.

## Tobias Wren, 26 Aug 2026 12:22

No need to apologise, it's an easy one to miss. Glad it's working!

## System, 31 Aug 2026 12:23

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 31 Aug 2026 13:47

Satisfaction received: Good. Comment: "fast answer"
