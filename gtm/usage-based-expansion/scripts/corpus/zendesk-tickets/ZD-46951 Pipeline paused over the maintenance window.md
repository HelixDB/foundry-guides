# Ticket #46951: Pipeline paused over the maintenance window

Organization: Tamblyn Brewing | Requester: Gael Quigley <gael.quigley@tamblynbrewing.example> | Assignee: Marisol Vega | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Question | Tags: maintenance_window, pause, mysql | Channel: Web | Satisfaction: Good

## Gael Quigley, 24 Jul 2026 07:40

Our DBA is upgrading MySQL tomorrow night 22:00 to 02:00 and the binlog will be rotated. Do we need to pause the pipeline or will Kelpwire cope? Last time we upgraded we had to resnapshot and I'd rather not repeat that. Also, we're looking at trimming a couple of pipelines to save a bit before the year is out, so if the staging one would be better off paused and deleted afterwards say so.

## Marisol Vega, 24 Jul 2026 08:25

Hi Gael,

For a MySQL upgrade where binlog files are retained and the server comes back with the same server UUID and GTID history, the pipeline will reconnect and continue from its last position. Where it goes wrong is when binlogs are purged before we've read them, or when the upgrade changes GTID mode.

My recommendation is to schedule a maintenance window on the pipeline for 21:45 to 02:15 (Pipeline > Settings > Maintenance windows). During a window we suppress lag and connection alerts, and the pipeline is paused automatically and resumed at the end, so you won't be paged. Please make sure binlog retention is long enough to cover the window plus a margin; 24 hours is comfortable.

On the staging pipeline: paused pipelines still count toward your pipeline limit but not GB processed, so pausing won't save on usage. Deleting would, but note that deleting removes its history and lag charts.

Marisol

## Gael Quigley, 24 Jul 2026 09:02

Thanks. Window set. Binlog retention is 7 days. Staging stays for now, I'm just thinking out loud.

## Gael Quigley, 25 Jul 2026 04:12

all fine, pipeline resumed, lag is back to normal. thanks for the tip

## System, 29 Jul 2026 04:13

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 29 Jul 2026 06:30

Satisfaction received: Good. Comment: "Useful, thanks"
