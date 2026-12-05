# PB-009: Reported phishing

Owner: Detection and Response. Version 1.8. Applies to DET-0140.

## Steps

Trace the message: who else got it, did anyone click, is the sender's domain new. Tool: mail_trace.

If there's an attachment or a link and the trace isn't conclusive, send it to the sandbox. Tool: sandbox_detonate. A sandbox that saw nothing has seen nothing. It hasn't cleared the message.

Reply to the reporter in every case. People who report and hear nothing stop reporting.

## Closure

false_positive for legitimate mail. true_positive if anyone else needs to act.
