# Ticket #46902: Metering export is in the wrong timezone

Organization: Glasmere Media | Requester: Noor Ueda <noor.ueda@glasmeremedia.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Question | Tags: metering_export, timezone, billing | Channel: Email | Satisfaction: Good

## Noor Ueda, 16 Jul 2026 13:34

I'm building the cost allocation sheet for finance from the metering export. The daily GB numbers for 30 June don't match what I see on the usage page for the same day (export says 412 GB, page says 396 GB). Is one of them wrong?

## Tobias Wren, 16 Jul 2026 14:10

Hi Noor,

Thanks for the question. The metering export is always in UTC, while the usage page shows days in your workspace timezone, which is set under Settings > General. If your workspace is set to something other than UTC the daily totals will be split differently across midnight. Which timezone is your workspace set to?

Tobias

## Noor Ueda, 16 Jul 2026 14:30

Eastern. OK but the monthly totals are the same, right? Then I can just use the page for days and the export for the month.

## Tobias Wren, 16 Jul 2026 14:52

Monthly totals are both measured in UTC for billing purposes, so the month will agree with the invoice. Using the page for days won't match the export day by day though. If you want daily numbers that tie exactly to the invoice, use the export's hourly file and group by hour in UTC.

## Noor Ueda, 16 Jul 2026 15:11

Hm. Finance does want it to tie to the invoice. Will use hourly.

## System, 21 Jul 2026 15:12

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 22 Jul 2026 09:01

Satisfaction received: Good. No comment left.
