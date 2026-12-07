# Activity history: Greyfriars Logistics

Salesforce account 001HVg0td6Zik9MBO2 | Kelpwire account ACC-11644 | Owner: Elif Demir | CSM: Hannah Brandt | Report: Activity by account, newest first | Exported by Mira Castellan, 2 Nov 2026

## 27 Oct 2026, Hannah Brandt: Depot pipeline paused, maintenance window

Type: Call | Status: Completed | Contacts: Hamid Farahani, Hector Machado

Second time the depot pipeline has paused itself over a maintenance window. Hector had set the window to Sunday 02:00 UTC but their Postgres failover runs at 01:30 local, so we stop mid-flight. Walked him through moving it. He was a bit short with me, said they'd already raised this in September. Checked, they had (ticket in Sept, closed as "how-to"). Apologised. Will ask Ravi whether that should have been a bug.

## 14 Oct 2026, Elif Demir: Check in

Type: Call | Status: Completed | Contacts: Hamid Farahani

LVM, no answer

## 9 Oct 2026, Hannah Brandt: Replication slot lag

Type: Email | Status: Completed | Contacts: Hector Machado, Agnes Achterberg

Hi Hector, Agnes. Following up on the slot lag you flagged on the warehouse pipeline. We looked and the slot is retaining WAL because the consumer was paused for about 6 hours on Tuesday. It caught up on its own by Wednesday morning. Disk on your side peaked at 71%. If you want an alert on slot size we can set one at 60%, let me know and I'll do it. Best, Hannah

## 30 Sep 2026, Elif Demir: Intro Edith as platform lead

Type: Meeting | Status: Completed | Contacts: Edith Jankowski, Hamid Farahani

Edith is the new-ish platform lead (since Aug). Sharp. Wants SCIM at some point, Okta, not this quarter. Hamid sat in but mostly let her talk. She asked how overage is calculated and I sent the rate card page. Nothing else.

## 2 Sep 2026, Hannah Brandt: Usage page question

Type: Call | Status: Completed | Contacts: Dmitri Schroeder

Dmitri couldn't find where the monthly GB shows. Pointed him at the usage page and the metering export. he said nobody on his team had looked at it before, fine.

## 18 Jun 2026, Elif Demir: QBR

Type: Meeting | Status: Completed | Contacts: Hamid Farahani

Went fine. They're happy with latency. Hamid said the carrier tracking feed is the one that matters to them. Next QBR in Sept, will see if we can fit it.

## 6 Mar 2026, Hannah Brandt: Onboarding wrap

Type: Task | Status: Completed | Contacts: Hamid Farahani

Closed out onboarding tasks. 3 pipelines live.
