# #incidents, 2026-10-06

Channel: #incidents (C01IN4Q5GJ9)

**PagerDuty** 02:41: [TRIGGERED] connector-pool-eu-dublin: connector restarts > 5 in 10 min

**PagerDuty** 02:44: [ACKNOWLEDGED] connector-pool-eu-dublin by Chidi Lund

**Chidi Lund** 02:52: seeing OOM on 2 connector pods, restarting with higher limit

**PagerDuty** 03:10: [RESOLVED] connector-pool-eu-dublin

**Chidi Lund** 03:12: ok. restarts stopped. lag alerts will have fired for some EU pipelines for ~30 min. i'll write a short note in the morning

**Ravi Nair** 07:30: Thanks Chidi. Support is aware. I'll tell CS in the morning.

**Chidi Lund** 07:45: note posted: https://status.kelpwire.example/incidents/2026-10-06. cause: memory leak in postgres decoder on large TOAST columns. fix in next release.

**Sunil Menon** 08:10: do we need to tell customers? I have a couple in dublin

**Ravi Nair** 08:11: Only those who ask. The status page is enough. If they open tickets I'll link it.

**Hannah Brandt** 08:30: ok. Lowdham Broadcasting got an alert at 3am, they'll ask. sunil, are you also contacted?

**Sunil Menon** 08:31: yes it's mine as well. I'll tell idris if he emails

**Hannah Brandt** 08:31: I said lowdham is mine in my head. my bad

**Sunil Menon** 08:32: mine, not yours, but thank you

**Daria Volkov** 09:00: followup: we're raising the memory limit permanently on that pool. change is going out tomorrow

**Ravi Nair** 09:01: Thanks Daria.

**Tobias Wren** 10:20: Zendesk macro for this is ready. "EU connector restart overnight". Please use it

**Marisol Vega** 10:22: nice

**Mira Castellan** 11:00: For revops: do we need to flag this for credits? It was 30 minutes.

**Ravi Nair** 11:02: No. Below the threshold.

**Mira Castellan** 11:02: Thanks. I'll note that.
