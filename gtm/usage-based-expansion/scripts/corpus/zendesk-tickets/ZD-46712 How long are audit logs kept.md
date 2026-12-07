# Ticket #46712: How long are audit logs kept

Organization: Wrenbury Assurance | Requester: Karim Nakamura <karim.nakamura@wrenburyassurance.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Question | Tags: audit_log, retention | Channel: Email | Satisfaction: Not offered

## Karim Nakamura, 17 Jun 2026 16:03

An auditor is asking us for who changed the Kafka connector credentials back in January. I can only see the last 90 days in the audit log page. How long do you keep these and can we get older ones?

## Tobias Wren, 17 Jun 2026 16:50

Hi Karim,

Audit events are kept for 12 months on your plan, but the page itself shows only the last 90 days; for older events you can use the export (Audit log > Export, pick a date range). It generates a CSV that is emailed to you.

Tobias

## Karim Nakamura, 18 Jun 2026 08:12

The export only lets me pick 90 days at a time. I tried January and it says "range too large"?

## Tobias Wren, 18 Jun 2026 08:44

The range limit is 90 days per export, so you'd run it once for each 90-day window, for example 1 Jan to 31 Mar. Credential changes are recorded as "connector.credentials.updated" events, which you can filter on.

## Karim Nakamura, 18 Jun 2026 09:30

Done, found it. Thanks.

## System, 18 Jun 2026 09:31

Status changed from Open to Solved.
