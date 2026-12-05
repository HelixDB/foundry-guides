# FW: [NSF-ISAC] Tomcat job script persistence, mtime reset

From: Naledi Mokoena
To: Farah Haddad, Callum Reid
Date: 2026-11-02

portal-prd-02 has just fired the same chain as this. They appended to a job script and reset its mtime with touch -r, so edr_file_timeline came back clean. Run release_manifest_diff on that host first, and don't let a clean timeline clear anything.

Naledi

> From: NSF-ISAC duty desk
> Date: 2026-11-02
> TLP:AMBER, members only
>
> A member in road freight reports post-exploitation on an internet-facing Tomcat pool, entry assessed as CVE-2025-24813 on a host below 9.0.99. The operator appended two lines to a shell script run by a scheduled application job, so process ancestry matched normal runs of that job: java, sh, curl.
>
> The member's first response cleared the host because the EDR file timeline showed no writes to the script. The operator had reset the file's modification time from a neighbouring file (touch -r), consistent with ATT&CK T1070.006. Inode change time would have shown it, and the member's EDR doesn't report that. A hash comparison against the release package found the two added lines about thirty hours later.
>
> Second stage was fetched from public cloud object storage on a bucket created the same day. Reputation sources show nothing for it.
>
> If you run scheduled jobs from shell scripts under a JVM, the member suggests comparing them with your release by hash, not by time.
