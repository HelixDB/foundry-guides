# Ticket #47602: Kafka partition count change

Organization: Stanwick Brewing | Requester: Maeve Benali <maeve.benali@stanwickbrewing.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Question | Tags: kafka, partitions | Channel: Email | Satisfaction: Not offered

## Maeve Benali, 16 Sep 2026 10:12

We're going to increase the partitions on the brew_batches topic from 6 to 12 on Friday. Does the Kafka connector pick them up by itself or do I need to touch the pipeline?

## Tobias Wren, 16 Sep 2026 10:45

Hi Maeve, the connector rediscovers partitions every 5 minutes, so new ones are picked up automatically and read from their earliest offset. Ordering is only guaranteed within a partition, so if anything downstream relies on key ordering across the change, keep in mind that keys may map to different partitions after the increase.

## System, 16 Sep 2026 10:46

Auto-reply from maeve.benali@stanwickbrewing.example: I am out of the office until Monday 21 September with limited access to email. For urgent matters please contact Amara Afolabi.

## System, 16 Sep 2026 10:46

Ticket reopened by requester reply (auto-reply).

## Tobias Wren (internal note), 16 Sep 2026 10:52

Auto-reply reopened this. Nothing more to say, putting it back to solved.

## System, 16 Sep 2026 10:53

Status changed from Open to Solved.
