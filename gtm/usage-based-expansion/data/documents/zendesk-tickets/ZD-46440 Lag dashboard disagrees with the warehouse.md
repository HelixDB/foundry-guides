# Ticket #46440: Lag dashboard disagrees with the warehouse

Organization: Corvane Automation | Requester: Noor Pereira <noor.pereira@corvaneautomation.example> | Assignee: Tobias Wren | Group: Tier 2 | Priority: High | Status: Solved | Type: Problem | Tags: lag, metrics, snowflake, escalated | Channel: Email | Satisfaction: Bad

## Noor Pereira, 7 May 2026 09:02

Your lag dashboard has said "lag: 4s" on the machine_telemetry pipeline all week. Our Snowflake table is 40 minutes to 2 hours behind the source. I have rows in Postgres from 08:10 that are not in Snowflake at 09:00. Either your dashboard is wrong or something is. We are using this table to drive a production alert for line stoppages, so this is not a cosmetic issue.

Noor Pereira
Platform Lead, Corvane Automation

## Tobias Wren, 7 May 2026 09:41

Hi Noor,

Thanks for raising this. The lag figure on the dashboard measures the time between a change being committed in your source and Kelpwire having read it from the log, so it reflects how fresh our copy is rather than when it lands in the warehouse. Delivery to Snowflake happens in micro-batches on the schedule configured on the destination. Could you check what the batch interval is set to under Destinations > Snowflake > Delivery?

Tobias

## Noor Pereira, 7 May 2026 09:58

This is the explanation I read in the docs already. The interval is 60 seconds. So the data should be in Snowflake 60 seconds after you read it. It isn't. Please escalate this, I do not want another explanation of what lag means.

## Tobias Wren (internal note), 7 May 2026 10:06

Escalating to Tier 2 / Ravi. Checked destination metrics: delivery lag panel (separate from the headline "lag" tile) shows 38 min for this pipeline since 03 May. Headline tile only shows read lag. Customer is right that the tile is misleading, but the real issue is delivery. Snowflake stage loads are slow, looks like COPY queue wait on their side?

## Ravi Nair (internal note), 7 May 2026 11:30

Looked. Delivery batches are being written to the stage on time. COPY INTO is waiting. Their warehouse for the Kelpwire user (KW_LOAD_WH) is X-Small and shows queued_overload_time in the minutes. They have changed nothing on our side. Could be that someone else's queries are hitting the same warehouse. Need them to check. Also asking Chidi whether we can surface delivery lag on the headline tile, filing as SUP-2214.

## Ravi Nair, 7 May 2026 11:42

Hi Noor,

You're right that the headline tile shouldn't be read as end-to-end freshness, and that is on us to make clearer; I've raised it with our product team (SUP-2214).

On your pipeline specifically: the delivery panel (Pipeline > Metrics > Delivery lag) is showing 38 minutes of delay, and our batches are being written to your Snowflake stage on time. The delay is in the COPY INTO step, where statements are queueing on the warehouse the Kelpwire user loads with (KW_LOAD_WH, X-Small). Query history on that warehouse should show queued time. Could you check whether other workloads are sharing it, or try resizing it to Small for a day to see whether the delay goes away?

Ravi

## Noor Pereira, 7 May 2026 12:20

Wonderful, so it's our problem and your dashboard is lying about it. Pawel is looking at the warehouse. I'd like it noted that we found this out because we had a line stoppage last Thursday that didn't alert for 50 minutes.

## Ravi Nair, 7 May 2026 12:34

Noted, and I'm sorry that it surfaced that way. I've added your comment to SUP-2214 as a customer impact example.

## Noor Pereira, 7 May 2026 16:48

Pawel found it. A dbt job someone scheduled on the same warehouse at 02:00 had been running 20 hours a day since the 3rd, a runaway incremental. Killed it. Delivery lag is under 2 minutes now. I want the delivery lag on the headline tile or an alert on it. Do we have delivery lag alerts?

## Ravi Nair, 8 May 2026 08:15

Good news that it's cleared. Yes, there's an alert type for it: Alerts > New alert > Delivery lag, with a threshold and a notification channel. I've sent the link by email as well: https://docs.kelpwire.example/alerts/delivery-lag. I'll leave this open until you've set one up if you like.

## Noor Pereira, 8 May 2026 08:40

Set up at 10 minutes. Close it.

## System, 11 May 2026 08:41

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 11 May 2026 09:30

Satisfaction received: Bad. Comment: "Took a week of my life to be told it was our warehouse. Dashboard still misleading."
