# Ticket #47990: Consumer group offsets after topic recreate

Organization: Iverstone Freight | Requester: Arjun Castano <arjun.castano@iverstonefreight.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: Normal | Status: Open | Type: Question | Tags: kafka, offsets, replay | Channel: Email | Satisfaction: Not offered

## Arjun Castano, 7 Oct 2026 14:22

We had to drop and recreate the telemetry.raw topic on our Kafka cluster (partition config was wrong). The Kelpwire connector now logs "offset out of range" and the pipeline is in a retry loop. What do we need to do? Do we lose data from before the recreate? We don't care about the old data, the new topic is empty-ish.

## Tobias Wren, 7 Oct 2026 15:08

Hi Arjun, thanks. Because the topic was recreated, the offsets we stored belong to the old topic and no longer exist, so the connector can't resume. You'll need to reset the connector's position: Pipeline > Connector > Reset offsets, and choose "Latest" (skip everything that was there) or "Earliest" (read what the new topic holds from the beginning).

Since the old data is not needed, "Earliest" on the new topic is probably what you want. It will read whatever has been produced since the recreate.

## Arjun Castano, 8 Oct 2026 07:41

Did earliest. Pipeline is healthy, but lag shows 0 and no rows have arrived in the destination. Our producers are running.

## Tobias Wren, 8 Oct 2026 09:02

Could you confirm the topic name the connector is subscribed to? The pipeline's connector settings show the topic as a comma list, and a recreated topic with different capitalisation would be a different topic.

## Arjun Castano, 8 Oct 2026 09:30

Looking.
