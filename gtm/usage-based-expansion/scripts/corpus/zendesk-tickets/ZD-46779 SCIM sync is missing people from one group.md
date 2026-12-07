# Ticket #46779: SCIM sync is missing people from one group

Organization: Zennor Assurance | Requester: Gael Jarvis <gael.jarvis@zennorassurance.example> | Assignee: Marisol Vega | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Problem | Tags: scim, sso, okta | Channel: Email | Satisfaction: Good

## Gael Jarvis, 25 Jun 2026 09:05

SCIM provisioning from our IdP pushes the "kelpwire-admins" and "kelpwire-members" groups fine, but 11 people from "kelpwire-viewers" never show up in the Kelpwire members list. The IdP says "provisioned successfully" for all of them. We assigned that group a week ago.

## Marisol Vega, 25 Jun 2026 09:40

Hi Gael, thanks for the details. Could you send me three of the email addresses that are missing, and tell me what the primary email attribute is mapped to in your IdP application (userName or emails[type eq "work"])?

Marisol

## Gael Jarvis, 25 Jun 2026 10:12

agnes.obi@zennorassurance.example, rafael.machado@zennorassurance.example, and tomas.lund@zennorassurance.example. Mapped to userName.

## Marisol Vega (internal note), 25 Jun 2026 11:20

SCIM log: viewers group is pushed as a Group with members, but we only create users from /Users POSTs. IdP sent PUT group membership for users that were never POSTed because the app assignment for the group is "push groups" only and not "assign users". The first two are in the members list actually, as members (they were assigned individually) so Gael's list is off. Tomas is the only truly missing one, and 10 others like him.

## Marisol Vega, 25 Jun 2026 11:34

Thanks Gael. I've looked at our provisioning log. Agnes and Rafael are in your members list already (assigned directly). The group "kelpwire-viewers" is being pushed to us as a group, but the people in it were never sent to us as users, because in the IdP application the group has been pushed but not assigned. Could you check the Assignments tab of the Kelpwire application in your IdP and make sure the group is assigned there too, and not just in Push Groups? Once assigned, the users are provisioned within a few minutes.

## Gael Jarvis, 25 Jun 2026 14:50

That was it. Assigned, all 11 are there now. Not sure why Agnes and Rafael were confusing me, it's because they were both in two groups.

## Marisol Vega, 25 Jun 2026 15:02

Great. People in more than one group get the role from the highest group, so they'd be members rather than viewers. If you want them as viewers, remove them from kelpwire-members.

## System, 30 Jun 2026 15:03

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 1 Jul 2026 06:55

Satisfaction received: Good. No comment left.
