# Ticket #47690: Feature request, per-table delivery schedules

Organization: Yarrowfield Media | Requester: Cleo Vogel <cleo.vogel@yarrowfieldmedia.example> | Assignee: Ravi Nair | Group: Tier 1 | Priority: Low | Status: Solved | Type: Task | Tags: feature_request, destinations, delivery | Channel: Email | Satisfaction: Good

## Cleo Vogel, 21 Sep 2026 14:05

Would it be possible to set a different delivery interval per table within one pipeline? We have one big events table we only need hourly, while the small reference tables should be near real time. Right now we run two pipelines to do this and it's annoying to manage (two slots, two sets of alerts).

## Ravi Nair, 21 Sep 2026 15:10

Hi Cleo,

Thanks for the suggestion, and for laying out the use case so clearly. Delivery interval is currently a setting of the destination rather than of individual tables, and we don't have plans to change that in the near term: it would mean separate batching per table, which affects how we guarantee ordering and transactional consistency across the pipeline. I've logged your request with our product team so it counts towards future prioritisation, but I don't want to promise it.

One option that may reduce the overhead is to keep the two pipelines but have them share one source connection and replication slot, which is possible on Postgres from the pipeline creation screen ("Use existing slot"). Alerts can be shared by adding both pipelines to one alert policy.

Ravi

## Cleo Vogel, 21 Sep 2026 15:48

Thanks for the honest answer. I wasn't aware you could share the slot, will do that.

## System, 26 Sep 2026 15:49

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 28 Sep 2026 08:02

Satisfaction received: Good. No comment left.
