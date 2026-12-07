# Ticket #46302: Rotated API key and the nightly job died

Organization: Larkmoor Software | Requester: Luka Lindholm <luka.lindholm@larkmoorsoftware.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: High | Status: Solved | Type: Incident | Tags: api_keys, terraform, outage | Channel: Email | Satisfaction: Good

## Luka Lindholm, 15 Apr 2026 06:48

Our security team made us rotate every key this week. I rotated the Kelpwire API key yesterday at 17:00 and deleted the old one. Since then our nightly Terraform apply that manages pipelines fails with 401 and the replay job we run from CI is also dead. I put the new key in the secrets store. What else is there to do?

## Tobias Wren, 15 Apr 2026 07:30

Hi Luka,

Thanks for the details. A 401 usually means the key isn't being picked up. Could you tell me where the new key is stored, and whether the Terraform runner has been restarted since? Some runners cache environment variables for the length of the session.

Tobias

## Luka Lindholm, 15 Apr 2026 07:52

Runner doesn't cache, it reads from the vault at start. I checked the vault, key is there. The key prefix in the vault is kw_live_8Hq... and the one in the console is kw_live_3Tz...

## Tobias Wren (internal note), 15 Apr 2026 08:05

Different prefix = vault has a stale or different key. Console's 3Tz key was created 17:02 yesterday. Audit log shows two key creations from Luka's account, 16:55 (8Hq, then deleted 16:59) and 17:02 (3Tz). He pasted the first one, deleted it, made another.

## Tobias Wren, 15 Apr 2026 08:09

Hi Luka, looking at the audit log, two keys were created yesterday. The first (starting 8Hq) was deleted four minutes later and the second (starting 3Tz) is the one currently active. So the vault looks to have the first key, which no longer exists. Could you update the vault with the key beginning 3Tz? If you no longer have the full value we can't show it again, you'd need to create a new one.

## Luka Lindholm, 15 Apr 2026 08:40

I don't have it. Created a new one, put it in the vault, rerunning. Hold on.

## Luka Lindholm, 15 Apr 2026 08:57

Terraform is fine. CI replay job still fails but that's got its own copy of the key in the repo variables. Found it, fixing. Sorry for the noise.

## Tobias Wren, 15 Apr 2026 09:10

No problem at all, it's a common one when keys live in more than one place. We'd suggest creating one key per integration, named after it, so you can see what uses what. Docs: https://docs.kelpwire.example/api-keys/best-practices

## System, 20 Apr 2026 09:11

Status changed from Pending to Solved. Satisfaction survey sent to requester.

## System, 20 Apr 2026 12:48

Satisfaction received: Good. Comment: "Thanks for the quick look"
