# Ticket #48041: Destination retrying forever

Organization: Marrowgate Freight | Requester: Lena Hofmann <lena.hofmann@marrowgatefreight.example> | Assignee: Marisol Vega | Group: Tier 2 | Priority: High | Status: Solved | Type: Incident | Tags: webhook, retries, destination | Channel: Web | Satisfaction: Good

## Lena Hofmann, 8 Oct 2026 22:14

One of our webhook destinations is retrying the same batch again and again since 19:40. Our consumer returns 500 on it. It paged an engineer. Can you stop it without pausing the pipeline?

## Marisol Vega, 8 Oct 2026 22:31

Hi Lena, sorry about that! Retries on webhook destinations continue until the batch is accepted or the destination is paused. Could you confirm which pipeline this is? I can see `carrier-feed-eu-3` in an error state on our side.

## Lena Hofmann, 8 Oct 2026 22:40

Yes that one. We found the bad record, fixed on our side, it has gone through now. Can we talk about a retry count header, the consumer can't tell how many attempts it's on.

## Marisol Vega (internal note), 9 Oct 2026 08:12

Feature ask, logged against CONN. Customer's fine. Hannah is on a call with them today.

## Marisol Vega, 9 Oct 2026 08:20

Glad it's through! I've passed the header idea to the connectors team. I'll mark this solved for now.
