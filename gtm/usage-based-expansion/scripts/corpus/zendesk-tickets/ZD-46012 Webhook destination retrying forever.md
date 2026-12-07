# Ticket #46012: Webhook destination retrying forever

Organization: Pallister Brewing | Requester: Arjun Okoye <arjun.okoye@pallisterbrewing.example> | Assignee: Keiko Aldana | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Problem | Tags: webhook, destination, retries | Channel: Email | Satisfaction: Good

## Arjun Okoye, 3 Mar 2026 08:52

Our webhook destination for the orders pipeline has been "retrying" since yesterday afternoon. The receiving service is up, I can curl it fine. The retry counter on the pipeline page says 1,412 and it keeps going up. Is it ever going to give up?

## Keiko Aldana, 3 Mar 2026 09:40

Hi Arjun, thanks for getting in touch. Webhook destinations retry with backoff for up to 24 hours before a delivery is parked, so the counter will keep climbing until then. Could you share the destination URL and the first failing timestamp so I can take a look at the response codes we're getting back?

Thanks,
Keiko

## Arjun Okoye, 3 Mar 2026 09:58

URL is https://hooks.pallisterbrewing.example/kelpwire/orders , first failure around 16:10 UTC yesterday.

## Keiko Aldana (internal note), 3 Mar 2026 10:21

Delivery log shows 301 from the hook URL since 16:09, Location is the same path with a trailing slash. We don't follow redirects on POST. Not a Kelpwire problem, their proxy config changed.

## Keiko Aldana, 3 Mar 2026 10:23

Hi Arjun, we're getting a 301 redirect back from that URL, pointing to the same path with a trailing slash. Webhook deliveries don't follow redirects. If you update the destination URL to include the trailing slash the retries should clear on their own, and the parked events will be redelivered in order.

## Arjun Okoye, 3 Mar 2026 11:05

Ah. Someone put a rewrite rule in front of it on Monday, I'll ask them. Changed the URL on our side for now, counter is dropping.

## System, 6 Mar 2026 11:06

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 6 Mar 2026 15:30

Satisfaction received: Good. No comment left.
