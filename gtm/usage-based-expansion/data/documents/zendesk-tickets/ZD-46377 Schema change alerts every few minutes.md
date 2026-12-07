# Ticket #46377: Schema change alerts every few minutes

Organization: Lowdham Broadcasting | Requester: Idris Alvarado <idris.alvarado@lowdhambroadcasting.example> | Assignee: Keiko Aldana | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Problem | Tags: schema, alerts, postgres | Channel: Email | Satisfaction: Offered

## Idris Alvarado, 28 Apr 2026 07:15

We've had 300+ "schema change detected" alerts to our on-call channel overnight, all on the playout_events pipeline. Nobody has run a migration. This woke Gael up three times. Can you turn alerts off for that pipeline until you've worked out why?

## Keiko Aldana, 28 Apr 2026 07:48

Hi Idris, sorry about the night you've had. I can see the alerts. Each one reports the same column, playout_events.cue_meta, flipping between jsonb and json. Do you have anything that creates or replaces that table or column on a schedule, for example a temp table swap?

You can mute alerts for a pipeline under Pipeline > Alerts > Mute for 24 hours if you need quiet while we look.

## Idris Alvarado, 28 Apr 2026 08:20

Muted. Yes, there's a nightly job that loads a staging table and does a rename swap. I'll ask the person who wrote it.

## Idris Alvarado, 28 Apr 2026 11:10

Found it. The swap job creates the new table with cue_meta as json by mistake, the old one is jsonb. Every swap flips it. Fixed the job to create jsonb. Should I do something on your side?

## Keiko Aldana, 28 Apr 2026 11:36

That makes sense, thanks for tracking it down. Nothing needed on our side. One suggestion: once the next swap has run cleanly, unmute the pipeline. If you'd like to avoid alerts on swaps in future, you can add the staging table pattern to the pipeline's ignore list, docs here: https://docs.kelpwire.example/schema/ignore-patterns

## Idris Alvarado, 28 Apr 2026 11:50

ok

## System, 3 May 2026 11:51

Status changed from Pending to Solved. Satisfaction survey sent to requester.
