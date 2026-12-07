# Ticket #47489: Notification emails are bouncing

Organization: Mossgarth Travel | Requester: Teo Baptiste <teo.baptiste@mossgarthtravel.example> | Assignee: Marisol Vega | Group: Tier 1 | Priority: Normal | Status: Pending | Type: Problem | Tags: alerts, email, bounce | Channel: Email | Satisfaction: Not offered

## Teo Baptiste, 10 Sep 2026 09:55

I haven't had any alert emails from Kelpwire in weeks although alerts show as firing in the console. Other people on my team say the same. Is the email service down?

## Marisol Vega, 10 Sep 2026 10:30

Hi Teo, thanks for letting us know. Our email service is running normally. I checked the delivery log for your workspace and notifications to the addresses on your alert channels have been suppressed since 19 August, after our provider received hard bounces from mossgarthtravel.example's mail server (550 5.7.1, rejected as spam). Once an address bounces we stop sending to it to protect our sending reputation.

Could you ask your mail admins to allow-list mail from alerts@mail.kelpwire.example? Once they have, let me know and I'll clear the suppression list for your workspace.

## System, 10 Sep 2026 10:31

Status changed from Open to Pending. Waiting on requester.

## Marisol Vega (internal note), 10 Sep 2026 10:33

Bounce reason in the log is from their gateway, not recipient. Could be a new spam filter. SPF/DKIM for our sender passes. Not much more to do from here. Pending on them.

## System, 24 Sep 2026 10:34

Reminder sent to requester: no reply in 14 days.
