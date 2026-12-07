# #support-escalations, 2026-10-29

Channel: #support-escalations (C08SE3Y7CN6)

**Zendesk** 07:58: Ticket #48241 opened by Gael Egan (Orlowick Medical): "Backfill stuck at 61%" Priority: High

**Keiko Aldana** 08:01: on it. backfill of the encounters table, 310 GB, i'll check the worker

**Keiko Aldana** 08:20: worker was fine, source db was throttling reads. told gael to lift the connection limit. waiting

**Ravi Nair** 08:22: Is the customer aware of the cost of a restart

**Keiko Aldana** 08:23: yes, I explained. it's not a restart anyway

**Ravi Nair** 08:23: Good.

**PagerDuty** 08:45: [TRIGGERED] lag-monitor-eu: p95 end to end lag > 60s on 2 pipelines (eu-dublin)

**Tobias Wren** 08:46: that's the EU pool again

**Ravi Nair** 08:47: Chidi is on call?

**Tobias Wren** 08:48: Chidi, yes

**PagerDuty** 08:58: [RESOLVED] lag-monitor-eu

**Tobias Wren** 08:58: self cleared

**Marisol Vega** 09:30: just FYI. I got a call from Nethercote Medical asking whether we know who "Tomasz" is, someone named Tomasz keeps emailing their admin from a kelpwire address about invoices. Anyone?

**Ravi Nair** 09:32: Do we have a Tomasz in billing?

**Owen Pritchard** 09:34: No Tomasz in Kelpwire. Forward me the email.

**Marisol Vega** 09:35: sending. it looks phishy

**Ravi Nair** 09:36: Send to security too.

**Owen Pritchard** 09:50: It's a fake domain, "kelpwires". Forwarded to security. Marisol, tell the customer to ignore it.

**Marisol Vega** 09:51: will do

**Keiko Aldana** 10:30: gael lifted the limit. backfill moving again, 64%

**Ravi Nair** 10:31: Good.

**Zendesk** 11:20: Ticket #48244 opened by Idris Alvarado (Lowdham Broadcasting): "Playout lag alert at 3am again" Priority: Normal

**Tobias Wren** 11:22: I'll take it. Probably Dublin pool as above.

**Ravi Nair** 11:30: Link it to the incident note.

**Tobias Wren** 11:30: linked

**Ravi Nair** 14:00: Holiday cover for Nov: please fill in the sheet. I will assign at random if you don't.

**Marisol Vega** 14:01: please don't

**Keiko Aldana** 15:50: backfill done. 100%. closing out

**Ravi Nair** 15:51: Good. Thank you Keiko.
