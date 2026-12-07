# Pendrith Commerce / Kelpwire: replication slots and WAL retention

Gong call 8839129914406 | 9 Sep 2026, 13:00 UTC | 37 min | Host: Sunil Menon
Kelpwire: Sunil Menon <sunil.menon@kelpwire.example>, Joanna Feld <joanna.feld@kelpwire.example>, Marisol Vega <marisol.vega@kelpwire.example>
Pendrith Commerce: Viktor Bergstrom <viktor.bergstrom@pendrithcommerce.example>, Kai Baptiste <kai.baptiste@pendrithcommerce.example>, Nadia Arslan <nadia.arslan@pendrithcommerce.example>

## Call brief

Sunil, Joanna and Marisol met with Viktor, Kai and Nadia from Pendrith Commerce for a technical session on Postgres replication slots and WAL retention following a recent disk space incident. Topics included slot lag, retention limits and monitoring. Next steps: Marisol to share the monitoring queries; Pendrith to decide on retention settings.

## 00:00 Settling in

**Sunil Menon** 00:05: Hello hello. We've got Marisol on from support, she's the one who did the actual work on the incident, so if I say anything wrong she's going to correct me.

**Marisol Vega** 00:13: I will do it gently.

**Viktor Bergstrom** 00:15: Hi. Thank you for doing this. I'll say upfront, Nadia and Kai are the ones who know Postgres better than I do. I'm the one who got the phone call.

**Nadia Arslan** 00:24: He got a phone call at four in the morning from a man at the data centre.

**Viktor Bergstrom** 00:28: It's not a data centre, it's a cloud, he just, he's from the old days.

**Joanna Feld** 00:33: Is that Ivan? Is that the same Ivan who rang us about the VPN?

**Viktor Bergstrom** 00:37: Different Ivan. We have a lot of Ivans.

**Joanna Feld** 00:40: I'm only here to listen, honestly. And to be useful if somebody says a number with a dollar sign. Sunil, it's yours.

**Sunil Menon** 00:46: Okay. So, I think what would be useful, and tell me if this is wrong, is to go through what happened on the second, then what a replication slot is doing in practice, then what you can set so it doesn't happen again. And Kai, you can stop me anywhere.

**Kai Baptiste** 01:00: Sure. I know what a slot is, I think. I want to know about the specifics.

**Sunil Menon** 01:05: Good.

## 01:15 What happened on the second

**Marisol Vega** 01:15: Okay, so I'll do the timeline. On the second, early hours UTC, your orders primary had its disk climb from about sixty percent to ninety-two. It was the WAL directory. The slot that Kelpwire's connector uses, `kw_orders_prod`, had a `restart_lsn` that hadn't moved in around nine hours.

**Nadia Arslan** 01:42: And confirmed flush.

**Marisol Vega** 01:44: Confirmed flush was moving. That was the odd part. Confirmed flush LSN was advancing, so the connector was acknowledging data. But restart LSN was stuck.

**Nadia Arslan** 01:55: Because there was an open transaction.

**Marisol Vega** 01:57: Yes. A long transaction. Started at nine in the evening, your time, I think. A batch update.

**Kai Baptiste** 02:06: That's the nightly price recalculation. It's one transaction. It's always been one transaction. It's about, I don't know, six million rows.

**Sunil Menon** 02:15: Right. And that's the thing that's easy to miss. Restart LSN, that's the oldest WAL that the slot might still need to decode. It's held back by the oldest transaction that was in progress when the slot last advanced. If there's a transaction that began at nine and is still going at two, Postgres has to keep every WAL segment since nine, because logical decoding of that transaction needs all of it, in order, at commit.

**Kai Baptiste** 02:42: But the confirmed flush, the thing you acknowledge, was moving.

**Sunil Menon** 02:46: Yes. Because other transactions were committing and we were acknowledging those. Confirmed flush is the position we say we've received up to. Restart is where Postgres can recycle up to. They're different, and the gap between them is the cost of the long transaction.

**Nadia Arslan** 03:00: I know this. I'm just saying that your docs say "monitor slot lag" and it doesn't say which lag.

**Sunil Menon** 03:07: That's, that's fair. I think that's a real hole in the docs. Marisol, would you agree?

**Marisol Vega** 03:12: I'd agree. We have a page that says slot lag and uses `pg_wal_lsn_diff` against `confirmed_flush_lsn`. Which is the less useful one for the disk question.

**Nadia Arslan** 03:23: It's the useless one. It'd read zero all night.

**Marisol Vega** 03:26: It'd have read near zero, yes. I'll file a docs ticket. Honestly I'd like to rewrite that page.

**Joanna Feld** 03:34: Can I ask a stupid question. Did anything go wrong with the data? Or was it only the disk?

**Marisol Vega** 03:39: Only the disk. The transaction committed at ten past five, and we decoded it and shipped it, and the WAL was released, and the disk went back down by about six. There was no data loss and no gaps. It was only a very uncomfortable morning.

**Viktor Bergstrom** 03:56: It was a very uncomfortable morning.

## 04:30 How retention works

**Sunil Menon** 04:30: So here's the setting I think is the headline. Postgres has `max_slot_wal_keep_size`. Do you have it set?

**Nadia Arslan** 04:38: It's minus one.

**Sunil Menon** 04:40: Minus one is unlimited. Which means the slot can hold as much WAL as it likes until the disk is full and then the database stops accepting writes.

**Kai Baptiste** 04:49: Which is a worse outcome than losing the slot.

**Sunil Menon** 04:52: That's the trade. If you set a limit, say a hundred gig, then when the slot is behind by more than a hundred gig, Postgres will invalidate it. The slot's `wal_status` goes to `lost`. The database is safe, but the connector can't continue from where it was. It would need a resnapshot.

**Kai Baptiste** 05:12: So we trade a resnapshot for an outage.

**Sunil Menon** 05:15: You trade a resnapshot for the possibility of an outage, yes. Resnapshots count towards your processed GB, so there is a cost, but for orders it's, um, what's orders?

**Kai Baptiste** 05:26: Orders is about four hundred gig.

**Sunil Menon** 05:29: Four hundred. That's not nothing. You're on the fifty-thousand plan and at, ninety-one percent?

**Joanna Feld** 05:37: Ninety-one, it says here.

**Sunil Menon** 05:39: So a resnapshot of orders is under one percent of your month. It's not a number that should drive the decision. The decision is, do you want the database to go down, or do you want to take a resnapshot.

**Viktor Bergstrom** 05:50: That's not a hard decision. We'd take a resnapshot.

**Nadia Arslan** 05:53: It is a hard decision. If the slot goes during the nightly job, which is exactly when it'd go, we'd resnapshot at five in the morning, during the morning peak, and the snapshot reads from the primary.

**Viktor Bergstrom** 06:05: Hm. That's true.

**Marisol Vega** 06:07: There's a setting for that. You can point the snapshot at a replica, a read replica, for the initial table read, and only use the primary for the stream. But it needs a replica that's caught up to a known LSN, and, um, that's complicated, we can go through it.

**Nadia Arslan** 06:23: We have a replica.

**Marisol Vega** 06:25: Then we can look at it.

## 08:15 The heartbeat

**Kai Baptiste** 08:15: Different thing. We saw a message in the pipeline settings about a heartbeat table. What is it.

**Sunil Menon** 08:21: Good one. So if you have a database where nothing happens for a while, your Postgres has, say, several databases, and the one we're connected to is quiet, but the others are busy, the WAL still advances. Because WAL is cluster-wide. But our slot, which is for the quiet database, doesn't see any changes, so it doesn't advance its restart LSN. And the WAL piles up because of the busy databases.

**Nadia Arslan** 08:46: That's the thing where the slot is held back by the other databases.

**Sunil Menon** 08:50: Yes. So a heartbeat table: we write one row every minute or so into a small table, in the database we're tracking, and that gives the slot something to move forward on.

**Nadia Arslan** 09:00: We don't need that, we have one database that matters.

**Kai Baptiste** 09:03: We do have the reporting one.

**Nadia Arslan** 09:05: The reporting one isn't on a slot.

**Kai Baptiste** 09:07: Right. But it's on the same instance, and it's busy.

**Nadia Arslan** 09:10: Is it?

**Kai Baptiste** 09:11: Every night. The report builds.

**Nadia Arslan** 09:13: Hm. I'll look. That could be some of it, actually, on top of the long transaction.

**Marisol Vega** 09:20: It's worth checking. It's one of those where you can't tell from the slot alone. You can look at `pg_current_wal_lsn` and compare it with the slot's restart over a day, and if restart doesn't move on a quiet night, you have your answer.

**Nadia Arslan** 09:35: I'll look at it. It's a good tip.

## 12:00 Limits and alerts

**Viktor Bergstrom** 12:00: Practically, then. What should we set. If I have to tell my boss something.

**Sunil Menon** 12:06: Tell your boss, three things. One, `max_slot_wal_keep_size`, something like fifty to eighty percent of the WAL volume's free space, so the database never fills. Two, an alert on restart LSN lag in bytes, not confirmed flush, with a threshold of, say, thirty gig, so you hear about it before the limit. Three, split the price recalculation into batches, so it doesn't hold a transaction open for eight hours.

**Kai Baptiste** 12:35: Number three is a conversation.

**Sunil Menon** 12:37: I'd expect.

**Kai Baptiste** 12:38: The recalculation has to be atomic. If it's half done, prices are inconsistent.

**Nadia Arslan** 12:44: It doesn't have to be atomic. We've said that for a year. It's atomic because it was easier to write it that way.

**Kai Baptiste** 12:50: I wrote it that way.

**Nadia Arslan** 12:52: I know. [laughs]

**Kai Baptiste** 12:53: In 2023. In a hurry.

**Joanna Feld** 12:58: This is the nicest argument I've seen on a customer call.

**Kai Baptiste** 13:02: It's not an argument. It's a historical review.

**Marisol Vega** 13:06: I can say, other customers with this shape, they usually write the new prices into a staging table in one transaction, and then swap with a rename or a quick update. The long part happens in the staging table and nobody decodes it, if it's outside the publication.

**Kai Baptiste** 13:24: That's, huh. That's actually good. We'd write into a table that isn't replicated, and then do one fast update.

**Marisol Vega** 13:31: One fast update of six million rows is still big, but it's seconds instead of hours. Mostly.

**Kai Baptiste** 13:38: Mostly.

## 17:00 Failover

**Nadia Arslan** 17:00: Okay, bigger question. Failover. We're on a managed Postgres, there's a standby. If the primary fails over, what happens to the slot.

**Sunil Menon** 17:10: Depends on the version and the provider. Which version are you on?

**Nadia Arslan** 17:13: Sixteen.

**Sunil Menon** 17:14: On sixteen, a logical slot doesn't survive a failover on its own. It lives on the primary. On seventeen there are failover slots, if you enable them, and the provider supports the sync. Does your provider?

**Nadia Arslan** 17:27: I think so but I haven't tried it.

**Sunil Menon** 17:30: Then I'd say, don't rely on it. Marisol, what do we tell people?

**Marisol Vega** 17:34: We tell people to assume the slot is gone after a failover, and let Kelpwire recover. The pipeline detects the missing slot, it creates a new one, and it does a resnapshot of the tables. Or, if you have the setting on, it does a catch-up from the last known position by re-reading just the gap. That second one only works if the gap is small and the tables have a good key.

**Nadia Arslan** 17:58: How small.

**Marisol Vega** 18:00: It depends how much changed. If it's minutes, then it's fine. If it's hours, we'd recommend a full resnapshot.

**Nadia Arslan** 18:08: When did you last test that?

**Marisol Vega** 18:10: I did one last month. On a customer's staging. I can't say whose.

**Nadia Arslan** 18:15: Hm.

**Marisol Vega** 18:16: It worked.

**Nadia Arslan** 18:17: That's not what I asked.

**Marisol Vega** 18:19: It worked and it took about forty minutes.

**Nadia Arslan** 18:22: Okay. Better.

## 22:30 Monitoring queries

**Kai Baptiste** 22:30: Can you give us the queries. For the alert.

**Marisol Vega** 22:34: I'll send them in the email. But to say what they are: you want `pg_replication_slots`, `restart_lsn`, `confirmed_flush_lsn`, `wal_status`, and `safe_wal_size`. And you take `pg_current_wal_lsn()` minus restart LSN. That's the number that eats your disk.

**Kai Baptiste** 22:58: And `safe_wal_size` is only there when the keep size is set.

**Marisol Vega** 23:01: Yes. When it's minus one it's null, which is, um, it's a trap, because null looks like nothing is wrong.

**Nadia Arslan** 23:09: Right. I've been caught by that.

**Viktor Bergstrom** 23:12: I'm lost, but I can hear that it's useful.

**Sunil Menon** 23:15: Viktor, the summary for you is, there's a number, and we'll send you a graph of it, and when it's high you have a problem.

**Viktor Bergstrom** 23:22: That I can use.

## 28:00 Odds and ends

**Joanna Feld** 28:00: Can I jump in with something dull. Viktor, did the invoice for August go through okay? I saw the PO number.

**Viktor Bergstrom** 28:07: I think so. Finance said something about the PO number being wrong on it.

**Joanna Feld** 28:12: Was it?

**Viktor Bergstrom** 28:13: I don't know. I'll find out. I'm sorry, I'm not the person.

**Joanna Feld** 28:17: Not at all. I'll send the PO from our side and you can compare.

**Viktor Bergstrom** 28:22: Thank you.

**Kai Baptiste** 28:25: Sorry, one more technical. The replay. When the slot was fine and I replayed a table last week to fix a bad row, did that go through the slot?

**Marisol Vega** 28:36: No. A replay of a table is a snapshot read of that table, it doesn't touch the slot, and it's interleaved with the stream, with a watermark so you don't get duplicates. It's all in the connector's incremental snapshot.

**Kai Baptiste** 28:50: Okay. Because I thought I'd made it worse.

**Marisol Vega** 28:53: You didn't. Disk was fine last week.

**Kai Baptiste** 28:56: Good.

**Nadia Arslan** 28:57: One more thing. Does a paused pipeline hold the slot.

**Sunil Menon** 29:02: Yes. Pause keeps the slot. It keeps the position. WAL keeps piling up. That's why we email you after 24 hours of pause.

**Nadia Arslan** 29:12: We don't get that email.

**Sunil Menon** 29:14: Who's it go to?

**Nadia Arslan** 29:16: I don't know. Whoever created the pipeline.

**Viktor Bergstrom** 29:19: That's Chen. Chen left in the spring.

**Sunil Menon** 29:23: Okay, then that's something to fix as well. Add yourself as an alert contact, Viktor. Kai, you too.

**Kai Baptiste** 29:30: Doing it now. Where is it.

**Sunil Menon** 29:32: Pipeline settings, notifications. Third tab. No, fourth.

**Kai Baptiste** 29:38: Found it.

## 35:00 What next

**Viktor Bergstrom** 35:00: So what we'll do. Nadia and Kai decide on the keep size. I'll ask for the price job to be split but I'm not promising. We add the alert. And we have the replica thing to look at.

**Nadia Arslan** 35:15: I'd also like to see the write-up from the second. Not the ticket. A proper one.

**Marisol Vega** 35:20: Our post-incident note is internal. I can write you a customer version, a cleaned-up one. It'll take me a few days.

**Nadia Arslan** 35:28: That's fine. Take your time.

**Joanna Feld** 35:31: And I'll be quiet and send the PO.

**Sunil Menon** 35:34: One thing before we go. Kai, Nadia, the pricing job, it's a lot of data going through. Six million rows a night. Has anyone looked at whether it needs to be in the pipeline at all? If the prices are derived, you could recompute downstream.

**Kai Baptiste** 35:50: Interesting. We do actually. The warehouse computes its own.

**Nadia Arslan** 35:54: Then why are we replicating the price table.

**Kai Baptiste** 35:56: Because somebody wanted to compare them.

**Nadia Arslan** 35:58: Who?

**Kai Baptiste** 35:59: I don't know. It's been two years.

**Nadia Arslan** 36:02: Okay. That's a thing I want to look at. Possibly it goes away.

**Sunil Menon** 36:07: Well, I'd be careful, it's your call, I'm just saying it's worth asking who reads it.

**Nadia Arslan** 36:13: Yes. Thank you. That's useful.

**Viktor Bergstrom** 36:16: I have another call. Thank you everyone. I understood about forty percent.

**Sunil Menon** 36:21: That's a good number.

**Viktor Bergstrom** 36:23: Bye.
