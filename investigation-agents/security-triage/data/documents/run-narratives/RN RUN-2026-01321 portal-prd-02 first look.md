# RUN-2026-01321 on portal-prd-02

Priya Venkataraman, 2026-02-11

Agent says carrier-sync.sh, benign, 0.91. I wanted to see what that actually was so I went and asked Tomasz.

- It's the rate job. Runs nightly at 00:10 and the detection ignores that window.
- When a carrier sends a corrected file during the day, ops re-run it for that carrier. That's what fires the alert.
- About twice a week across the pool, more in tender season.

So edr_process_tree naming the script is a good sign, and agent got there in eleven seconds. I'd have been twenty minutes. Confirmed. Suggest we stop reading these one by one.
