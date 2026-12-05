# PM-2026-0147: web shell on the Partner Portal

INC-2026-0147, sev-1. Lead: Naledi Mokoena. Review held 2026-09-24. Written up by Naledi Mokoena and Farah Haddad. Blameless: the question is what made each decision look right at the time.

## Summary

On 2026-09-08 an attacker came in through CVE-2025-24813 on portal-prd-04, added two lines to the carrier rate job's script, used that to pull a second stage, and left a JSP web shell. We found out about nineteen hours later, from a beacon alert. Carrier API credentials for three partners were read. All rotated by 2026-09-11.

## Timeline

| UTC | What |
| --- | --- |
| 2026-09-08 01:52 | Partial PUT and session GET against portal-prd-04, reconstructed afterwards |
| 01:53 | carrier-sync.sh modified, two lines appended |
| 02:14 | Off-schedule carrier resend runs the job. DET-0412 fires, ALR-2026-115365 |
| 02:15 | RUN-2026-03546 closes it, benign at 0.93, citing EXC-0047, in under a minute |
| 21:40 | DET-0277 beacon-like HTTPS from portal-prd-04 to 198.51.100.23, ALR-2026-115414 |
| 21:58 | INC-2026-0147 opened from that alert, not from the first one |
| 2026-09-09 03:10 | Host isolated on Naledi Mokoena's call |
| 2026-09-09 16:30 | Farah Haddad connects the 02:14 alert while reading the file timeline |
| 2026-09-11 | Credentials rotated. portal-prd-03 and portal-prd-04 rebuilt on 9.0.104 |

## Why the agent closed it

edr_process_tree came back identical to any other resend: java>sh>curl under carrier-sync.sh, because they had added their curl to carrier-sync.sh and it ran inside the real job. RUN-2026-03546 called that decisive. The tree tells you whose job it is, not whether the job is still ours.

## What showed it in the end

edr_file_timeline on /opt/portal/bin: carrier-sync.sh written at 01:53, with no release that day. It was the first thing Farah Haddad looked at and it took under a minute. The agent's default paths for that tool are webapps, work and temp, so it would not have seen this even if it had asked.

## The second stage

curl went to a storage bucket on a large public cloud, created that morning, and the portal's egress allowlist lets that provider through for carrier rate files. Every reputation source we pay for rates that provider clean and ti_reputation_lookup still does. Don't read anything into a clean result on these hosts.

## What the records still say

ALR-2026-115365 was a true positive. The alert store still has its disposition as benign_true_positive: it refuses changes more than 72 hours after closure without a Tier 2 override, and by the time anyone looked it was past that.

## The run's verdict

RUN-2026-03546 still reads confirmed. That came through on 2026-09-14, six days into the incident the alert had started, with that week's other closures. Nobody chose that. Nobody's fixing it either: the case tool has no way to reopen a verdict.

## Impact

Partner API credentials for three carriers were readable from the host's configuration and our logs show them read. One carrier saw a failed sign-in from an address we don't recognise. No shipment data left that we can find. We notified all three on 2026-09-10, and the Data Protection Officer, Greta Olsen, recorded it as not reportable on the evidence at that date.

## What went well

The beacon detection worked and it was only there because Yuki Tanabe tuned it in the spring. Isolation took eleven minutes once someone decided. The carriers were decent about it.

## What went badly

The obvious conversation in the room was about EXC-0047. It names the detection and the asset class, so it covered every resend on the portal and everything that looks like one. That's what the actions below deal with, and it's fair. It's not the whole of it.

The portal's August patch window didn't happen. The rate engine freeze took it, and took it again in September for portal-prd-01 and portal-prd-02, which are still on 9.0.98.

The default servlet on the portal pool had writes enabled (readonly set to false), left over from a carrier upload feature we retired in 2024. That's what CVE-2025-24813 needs: partial PUT is on by default. The rebuilt hosts have it read-only again.

The tomcat service account can write to /opt/portal/bin. It shouldn't be able to, and on the rebuilt hosts it can't.

## Actions

| Action | Owner | Status |
| --- | --- | --- |
| EXC-0047 no longer closes anything on its own | Yuki Tanabe | Done, SOC-MEMO-2026-014 |
| Withdraw yara_sweep on production hosts, it took the portal down during containment | Yuki Tanabe | Done, SOC-MEMO-2026-014 |
| Upgrade portal-prd-01 and portal-prd-02 | Tomasz Wrona | Waiting on the rate engine freeze |
| Bin directory read-only for tomcat on portal-prd-01 and portal-prd-02 | Tomasz Wrona | With the upgrade |
| Review what the harness counts as decisive on this detection | Emeka Obi | Open, no date |
| Rotate carrier credentials on a schedule | Lucia Ferreira | Done 2026-10-01 |
