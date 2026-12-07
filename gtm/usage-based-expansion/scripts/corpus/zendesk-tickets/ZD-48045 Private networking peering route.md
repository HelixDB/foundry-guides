# Ticket #48045: Private networking peering route

Organization: Brindlow Automation | Requester: Diego Pereira <diego.pereira@brindlowautomation.example> | Assignee: Ravi Nair | Group: Tier 1 | Priority: Normal | Status: Pending | Type: Question | Tags: private_networking, peering, singapore | Channel: Email | Satisfaction: Not offered

## Diego Pereira, 9 Oct 2026 03:14

Hello, we set up private networking to the APAC Singapore region last month and the Postgres connection works. We added a second database in a different VPC (10.40.0.0/16) and the connection test times out. First one is on 10.20.0.0/16. Is there something we need to add on your side for the second range?

## Ravi Nair, 9 Oct 2026 08:40

Hi Diego,

Thanks for your message. Private networking is configured per connection, so a second VPC needs its own peering. Could you open Settings > Private networking > Add connection, enter the new VPC ID and CIDR, and accept the peering request on your side once it appears in your cloud console? After that, add a route for our CIDR (shown on the page) in the new VPC's route tables.

Let me know when it's done and I'll check the status from our end.

## System, 9 Oct 2026 08:41

Status changed from Open to Pending. Waiting on requester.

## Diego Pereira, 12 Oct 2026 02:55

Thanks, I did it and accepted the peering but the status still says "Pending acceptance" on your page. Is it slow?

## Ravi Nair (internal note), 12 Oct 2026 08:20

Looks like they accepted in the wrong region. Request was for ap-southeast-1, I see an accept in us-east-1 in the audit trail? Can't tell for sure, our side only sees peering state. Ask them.

## Ravi Nair, 12 Oct 2026 08:31

Hi Diego, thanks for the update. Could you check which region you accepted the peering request in? It needs to be accepted in the region of the requester VPC, ap-southeast-1.
