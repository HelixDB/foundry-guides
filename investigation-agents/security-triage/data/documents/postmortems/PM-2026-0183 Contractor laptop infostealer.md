# PM-2026-0183: infostealer on a commercial laptop

INC-2026-0183, sev-3. Lead: Callum Reid. Review held 2026-10-28.

## Summary

Noor Rahman opened an attachment on LT-73044 on 2026-10-19 that claimed to be a customer's freight tender. DET-0122 fired. RUN-2026-03956 sent the attachment to the sandbox, which saw nothing in five minutes, and the agent marked it inconclusive and passed it on rather than closing it, which was correct.

Callum Reid looked at it at the start of lates. The loader waits ten minutes before doing anything. By then it had read browser credential stores.

## What it got

Saved passwords for about a dozen sites, none of them ours because SSO doesn't save there. Session cookies for the CRM, which were revoked within the hour.

## Actions

| Action | Owner | Status |
| --- | --- | --- |
| Longer sandbox wait for tender-shaped attachments | Emeka Obi | Done |
| Stop browsers saving passwords on Commercial laptops | Aisling Byrne | In the December policy |
| Tell Commercial what happened, without naming anyone | Ingrid Solheim | Done |
