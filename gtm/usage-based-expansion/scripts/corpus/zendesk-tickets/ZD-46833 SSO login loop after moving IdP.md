# Ticket #46833: SSO login loop after moving IdP

Organization: Underley Rail | Requester: Uma Machado <uma.machado@underleyrail.example> | Assignee: Keiko Aldana | Group: Tier 2 | Priority: High | Status: Solved | Type: Problem | Tags: sso, saml, login_loop, escalated | Channel: Email | Satisfaction: Offered

## Uma Machado, 6 Jul 2026 08:21

We migrated our identity provider over the weekend. Since this morning nobody can log in to Kelpwire. Click "Sign in with SSO", get sent to the IdP, authenticate, get sent back to Kelpwire, and then straight back to the IdP, forever. Our IT team says the new IdP is configured identically to the old one. I am locked out of my own admin console and have two pipelines I need to look at. Please fix.

## Keiko Aldana, 6 Jul 2026 08:54

Hi Uma, sorry you're locked out. Redirect loops after an IdP change usually mean the SAML response is being rejected by Kelpwire. Could you send me (1) the new IdP's entity ID and (2) the ACS URL configured on the IdP side? If you can, a HAR file of one attempt would help.

In the meantime, workspace owners can still sign in with email and password from https://app.kelpwire.example/login?sso=off if "Allow owner bypass" is enabled in your SSO settings.

Keiko

## Uma Machado, 6 Jul 2026 09:10

Owner bypass not enabled, nobody ever turned it on. Entity ID is https://idp.underleyrail.example/saml/metadata and ACS is https://app.kelpwire.example/sso/acs/ur-7f3a. Attaching HAR.

## Keiko Aldana (internal note), 6 Jul 2026 09:30

HAR: SAMLResponse is posted to ACS, we respond 302 back to login. Decoded response: Issuer = https://idp.underleyrail.example/saml/metadata. Our config for the workspace has issuer https://sts.underleyrail.example/adfs/services/trust (the old ADFS). Signature cert also old. They never uploaded the new metadata. They changed the IdP but not our side. Straightforward, but she's locked out so need to do it for her. Need owner confirmation.

## Keiko Aldana, 6 Jul 2026 09:42

Hi Uma, thanks for the HAR, it shows the problem. The SAML response is signed by and issued from the new IdP, but your workspace's SSO settings still reference the old one (issuer and signing certificate). Kelpwire rejects the response and restarts the login, which is the loop you see.

The fix is to upload the new IdP metadata under Settings > Single sign-on. Since you can't reach the console, I can apply it for you: please attach the new IdP's metadata XML (or its URL) and confirm in writing that you are an owner of the workspace.

## Uma Machado, 6 Jul 2026 10:05

I am the owner. Metadata URL: https://idp.underleyrail.example/saml/metadata.xml. Please do it now.

## Ravi Nair (internal note), 6 Jul 2026 10:12

Verified Uma is the workspace owner in our records (owner since 2025). OK to apply. Keiko, do it and also check attribute mapping, they changed claim names probably.

## Keiko Aldana, 6 Jul 2026 10:30

Metadata applied. Please try signing in again in a private window. Also, the new IdP may send the group claim under a different name; if your members land in the wrong workspace or role, that's where to look.

## Uma Machado, 6 Jul 2026 10:48

I'm in. Others report they get in but all as Viewer. Previously the admins were Admin.

## Keiko Aldana, 6 Jul 2026 11:05

That matches what I suspected: the old IdP sent groups in a claim called "groups" and your attribute mapping looks for that. The new IdP's claim, from the HAR, is "memberOf" with full group DNs instead of names. In Settings > Single sign-on > Attribute mapping, change the group attribute to memberOf, and map "CN=Kelpwire Admins,OU=Groups,DC=underleyrail,DC=example" to Admin.

## Uma Machado, 6 Jul 2026 11:50

Done. Admins are admins. This was a day of my life. For the record I think you should have warned us that the config would stop working.

## Keiko Aldana, 6 Jul 2026 12:10

Understood, and thanks for working through it with me. The SSO settings page does show a notice when the IdP certificate is near expiry, but nothing exists to flag a changed issuer. I've passed your feedback to the product team. I'll leave this open until tomorrow in case anyone else is affected.

## Keiko Aldana (internal note), 6 Jul 2026 12:14

Feedback not filed anywhere yet, will add to CONN-0391 backlog? Actually that's connectors. No SSO board. Telling Ravi.

## System, 8 Jul 2026 12:15

Status changed from Pending to Solved. Satisfaction survey sent to requester.
