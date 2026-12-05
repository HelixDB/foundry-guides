# RUN-2026-02185: backup agent

Alert ALR-2026-107736 on fs-ops-03, LSASS access.

Priya Venkataraman, overturning. The agent treated an LSASS read by the backup agent as benign because the process name matched an approved tool. The backup agent doesn't read LSASS, and this copy was running from a temp folder. We don't conclude from names.

Took it to Farah Haddad. It turned out to be a support engineer's diagnostic build, left behind in 2024, and now removed. Still.
