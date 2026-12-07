# Ticket #48184: Iceberg small files on the events table

Organization: Oakhanger Robotics | Requester: Saoirse Delacroix <saoirse.delacroix@oakhangerrobotics.example> | Assignee: Marisol Vega | Group: Tier 1 | Priority: Low | Status: Pending | Type: Question | Tags: iceberg, compaction, performance | Channel: Email | Satisfaction: Not offered

## Saoirse Delacroix, 22 Oct 2026 10:50

Our Iceberg events table has ~2 million small data files (avg 400 KB) and Trino queries are getting slow. Does Kelpwire compact them? Or is that on us? Delivery interval is 30 seconds.

## Marisol Vega, 22 Oct 2026 11:35

Hi Saoirse, thanks for the question. Kelpwire writes a new file for each delivery batch per partition, and doesn't currently run compaction on Iceberg tables, so that part is on your side (rewrite_data_files and expire_snapshots on a schedule are the usual approach). A longer delivery interval also produces larger files: moving from 30 seconds to 5 minutes would cut the file count by roughly 10x if lag allows. You can change that under Destinations > Iceberg > Delivery.

Docs: https://docs.kelpwire.example/iceberg/maintenance

## System, 22 Oct 2026 11:36

Status changed from Open to Pending. Waiting on requester.
