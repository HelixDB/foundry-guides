# Ticket #48155: Kafka connector upgrade path

Organization: Ostlers Cold Chain | Requester: Kavita Rao <kavita.rao@ostlerscoldchain.example> | Assignee: Tobias Wren | Group: Tier 2 | Priority: Normal | Status: Solved | Type: Question | Tags: kafka, connector, upgrade | Channel: Web | Satisfaction: Good

## Kavita Rao, 19 Oct 2026 09:12

Hannah said she would confirm if the Kafka connector upgrade resets offsets. I have not heard. Please confirm.

## Tobias Wren, 19 Oct 2026 11:30

Hi Kavita! The in-place upgrade keeps committed offsets as long as the consumer group name doesn't change. If you redeploy from scratch it starts a new group. Hope that helps.

## Kavita Rao, 19 Oct 2026 11:41

OK. Thank you.
