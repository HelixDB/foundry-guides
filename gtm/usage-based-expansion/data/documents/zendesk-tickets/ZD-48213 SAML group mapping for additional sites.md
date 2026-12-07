# Ticket #48213: SAML group mapping for additional sites

Organization: Thornmere Foods | Requester: Priya Raman <priya.raman@thornmerefoods.example> | Assignee: Marisol Vega | Group: Tier 1 | Priority: Normal | Status: Solved | Type: Question | Tags: sso, saml, how_to | Channel: Email | Satisfaction: Good

## Priya Raman, 27 Oct 2026 09:14

Hi, I joined Thornmere Foods as VP Data on 14 October. We're moving the other eight plants onto Kelpwire in Q1, first cutover on 11 January 2027, and our board signed off the budget on 24 September. So SAML group mapping has to cover all nine sites, right now it only does Leeds. Also who's our account manager these days? Nobody's been in touch.

Thanks
Priya

Priya Raman
VP Data, Thornmere Foods

## Marisol Vega, 27 Oct 2026 11:41

Hi Priya, thanks for reaching out and welcome!

Group mappings live under Settings > Single sign-on > Attribute mapping. You can add one row per IdP group and choose the workspace it lands in. If your plants come through as separate groups in your IdP you'll want one row each, and it's worth setting a default workspace for anyone who doesn't match. Here's our guide: https://docs.kelpwire.example/sso/attribute-mapping

Your account details are on the Billing page in the admin console. Let me know if the mapping gives you any trouble!

Marisol

## Priya Raman, 27 Oct 2026 14:03

Thanks, the mapping works, tested with Hull. Will you close this.

## Marisol Vega, 28 Oct 2026 08:30

Great to hear! I'll mark this as solved. Have a great day!

## System, 28 Oct 2026 08:31

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 29 Oct 2026 10:12

Satisfaction received: Good. No comment left.
