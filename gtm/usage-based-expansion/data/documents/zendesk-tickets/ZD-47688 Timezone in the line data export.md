# Ticket #47688: Timezone in the line data export

Organization: Thornmere Foods | Requester: Gareth Hollis <gareth.hollis@thornmerefoods.example> | Assignee: Marisol Vega | Group: Tier 1 | Priority: Low | Status: Solved | Type: Question | Tags: timezone, export | Channel: Web | Satisfaction: Not offered

## Gareth Hollis, 14 Sep 2026 07:21

Timestamps in the export are an hour out from what's on the line since the clocks. Is that you or me

## Marisol Vega, 14 Sep 2026 10:02

Hi Gareth! Exports are always in UTC, so during British Summer Time they'll read an hour behind local. There's a setting on the pipeline to convert at the destination if you'd prefer: https://docs.kelpwire.example/pipelines/timezones

## Gareth Hollis, 14 Sep 2026 10:15

Me then. Cheers
