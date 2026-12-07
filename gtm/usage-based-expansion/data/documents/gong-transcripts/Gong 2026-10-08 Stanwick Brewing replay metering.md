# Stanwick Brewing / Kelpwire: usage and replays

Gong call 8839146619825 | 8 Oct 2026, 14:30 UTC | 14 min | Host: Elif Demir
Kelpwire: Elif Demir <elif.demir@kelpwire.example>, Aoife Geraghty <aoife.geraghty@kelpwire.example>, Cormac Reilly <cormac.reilly@kelpwire.example>
Stanwick Brewing: Ania Ebner <ania.ebner@stanwickbrewing.example>, Asha Navarro <asha.navarro@stanwickbrewing.example>, Amara Afolabi <amara.afolabi@stanwickbrewing.example>

## Call brief

Elif, Aoife and Cormac met with Ania, Asha and Amara from Stanwick Brewing to discuss how replays appear in metered usage. Topics included the September usage figures, the August replay and how processed volume is calculated. Next steps: Aoife to share a breakdown of replay volume; Elif to follow up on Stanwick Brewing's question about credits.

## 00:00 Opening

**Elif Demir** 00:03: Hi everyone. Ania, Asha, Amara. Thanks for joining. I've also brought Cormac, who looks after renewals, and I'll explain why in a second, it's not a trap.

**Asha Navarro** 00:13: It feels a bit like a trap.

**Elif Demir** 00:16: It's, it isn't, I swear. It's that your question was about how usage is counted, and Cormac's the one who knows the contract language.

**Ania Ebner** 00:25: Fine. Okay. We'll get on with it. Asha, you wrote the original email so you should lead.

**Asha Navarro** 00:30: Yes. Right. I want to say first that I'm not trying to be difficult.

**Aoife Geraghty** 00:35: Of course.

**Asha Navarro** 00:36: I'm a bit angry, though. I'll try to keep it out.

## 00:45 What Asha thinks happened

**Asha Navarro** 00:45: In August the connector for the brewery orders, the Postgres one, started emitting duplicates. Same row, three, four times. You'll know this, it was ticket forty-seven something. It lasted about two days. Support said it was a bug in the connector version, version two point eight, and you gave us a fix.

**Aoife Geraghty** 01:06: That's right. I've read the ticket. It was a bug in how the connector handled a restart after the primary failover. It reprocessed from the wrong position.

**Asha Navarro** 01:17: So your bug. And to clean it up we replayed the orders table. All of it. About four hundred and fifty gig. And in September's usage that replay is in there. It's counted. On the page, September's at fifty-four percent and I think it's fifty-four because of the replay.

**Elif Demir** 01:36: Okay. Aoife, do you have the numbers?

**Aoife Geraghty** 01:39: I've got them. September, processed, for Stanwick Brewing, is two thousand seven hundred gig, which is fifty-four percent of five thousand. The replay is in there. It's four hundred and sixty-one.

**Asha Navarro** 01:55: There. Four hundred and sixty-one.

**Aoife Geraghty** 01:57: So without it you'd be at about forty-five percent.

**Asha Navarro** 02:00: So we're being charged for four hundred and sixty gigs of your mistake.

**Cormac Reilly** 02:05: Can I come in here?

**Asha Navarro** 02:07: Please.

**Cormac Reilly** 02:08: You're not being charged for it, as such, because you're under your commit. The invoice for September is the commit. It doesn't change whether the number's forty-five or fifty-four. That's the first thing.

**Asha Navarro** 02:20: I know that. I'm not stupid.

**Cormac Reilly** 02:22: I'm not saying you are.

**Asha Navarro** 02:23: It sounded like it.

**Ania Ebner** 02:25: Asha. Let him finish.

**Cormac Reilly** 02:27: Thanks. I was going to say, it matters for other reasons, and I understand why it's bothering you. The second thing is that under the order form, processed volume includes replays and backfills. It says so. Section four. Whether the replay was needed because of us or because of you, it's counted the same way, because the meter can't tell why.

**Asha Navarro** 02:50: The meter can't tell why. That's the sentence you're going with.

**Cormac Reilly** 02:53: It's not a sentence I like.

**Asha Navarro** 02:55: But you're going with it.

## 03:10 The real objection

**Ania Ebner** 03:10: Can I say what I think the real thing is. Asha, correct me.

**Asha Navarro** 03:14: Go on.

**Ania Ebner** 03:15: It's not the money this month. It's that we're going to have a renewal conversation in the summer, and in that conversation somebody on your side will look at our usage history and say, look, you're growing, you're at fifty-four, fifty-eight, you should go up a plan. And part of that growth is a bug of yours and a clean-up that we did at your suggestion.

**Elif Demir** 03:40: That's, yes. That's a completely fair concern.

**Ania Ebner** 03:43: So.

**Elif Demir** 03:44: I can say for me, and I'm the one who'll be in that conversation, I'd look at it and I'd see the replay. I know about it. I'm on this call. I'm not going to say you need to grow because of a spike I was told about.

**Asha Navarro** 03:58: You might not be on the account in the summer.

**Elif Demir** 04:00: That's true.

**Asha Navarro** 04:01: People move.

**Elif Demir** 04:02: They do. Then I'd put it in writing now. Cormac, would a note on the account be okay? That the August replay is excluded when sizing.

**Cormac Reilly** 04:12: A note on the account, yes, no problem. It's what we'd do for anything like that. It wouldn't be binding on the pricing side, but it'd be on the record.

**Asha Navarro** 04:22: "Not binding."

**Cormac Reilly** 04:24: I want to be straight. I can't bind Beatriz, in deal desk, or whoever is there in the summer. I can put it in the file and I can tell you it's the practice not to count a customer's incident cleanup in sizing.

**Asha Navarro** 04:40: Is it practice or is it policy?

**Cormac Reilly** 04:42: It's practice.

**Asha Navarro** 04:43: Right.

## 06:20 Credits

**Amara Afolabi** 06:20: Can I ask a smaller thing? I'm sorry. I'm the one who did the replay, so.

**Elif Demir** 06:26: Please, Amara.

**Amara Afolabi** 06:27: I did the replay because support told me to. Marisol, I think. She said resnapshot the table. I'd have done something smaller if I'd known. Like only the two days that were bad.

**Aoife Geraghty** 06:40: Yes. That's something I wanted to mention. For a bad window, you can replay by time range, just those days. It was available in 2.8, I believe, but it's not a button. It's an API call, or a support request.

**Amara Afolabi** 06:56: So I could have replayed two days of orders.

**Aoife Geraghty** 06:59: About ten gig, I'd think.

**Amara Afolabi** 07:01: Ten.

**Aoife Geraghty** 07:02: I'm sorry. That's a gap on our side. Support gave you the simplest instruction rather than the cheapest one.

**Asha Navarro** 07:12: Thank you. That's the first time anyone's said that.

**Aoife Geraghty** 07:15: Marisol wasn't wrong, exactly. A full resnapshot would work, and you'd know the table was right. It just wasn't the right call for you.

**Asha Navarro** 07:25: It's a lot of gigs for the wrong call.

**Aoife Geraghty** 07:28: It is.

**Ania Ebner** 07:30: So. Credits. We're not going to get a credit, I think, because there's nothing to credit. But I want you to say something.

**Elif Demir** 07:38: What do you want me to say?

**Ania Ebner** 07:40: What are you going to do.

**Elif Demir** 07:42: I'll ask. I'll ask whether there's any way to exclude the replay from the number on the usage page, so what you see is the number that I'd see. If that's not possible, I'll ask for the note. And I'll ask about what the policy is, so I can tell you honestly whether it's a thing. That's what I can do. I can't tell you what the answer will be.

**Ania Ebner** 08:05: By when?

**Elif Demir** 08:06: End of next week.

**Ania Ebner** 08:08: Okay. Write that down, Asha.

**Asha Navarro** 08:10: I'm writing.

## 10:00 Digression

**Asha Navarro** 10:00: Can I be a bit petty and ask one more thing.

**Elif Demir** 10:03: Go on.

**Asha Navarro** 10:04: The usage page says "processed volume." And the export says "billable volume." They're the same number. Why are they called two things?

**Aoife Geraghty** 10:15: I don't know. Honestly. It's one of those things.

**Asha Navarro** 10:19: It's in the docs both ways.

**Aoife Geraghty** 10:21: I've noticed. I'd say they're the same thing, I'm fairly sure they're the same thing. Let me not be fairly sure. I'll check and tell you.

**Asha Navarro** 10:31: It's three words. It doesn't matter. It's just that, when someone's already cross, the small inconsistencies feel bigger.

**Aoife Geraghty** 10:38: That's very fair.

**Ania Ebner** 10:40: She's right though. They look like different things.

**Cormac Reilly** 10:44: They are the same thing. I can confirm. I've seen the finance spec.

**Aoife Geraghty** 10:48: Thank you, Cormac.

**Asha Navarro** 10:50: Then change the name on one.

**Cormac Reilly** 10:52: I don't control the name. [laughs] Sorry.

**Asha Navarro** 10:54: Nobody controls anything.

## 12:00 The brewery

**Ania Ebner** 12:00: Can we lighten up? We're all being very serious. Elif, you said you went to the Netherlands.

**Elif Demir** 12:06: I did. Last week. We went to a place near Utrecht, a family thing. And there was a brewery.

**Ania Ebner** 12:12: Of course there was a brewery.

**Elif Demir** 12:14: I brought you a bottle, I forgot to post it.

**Ania Ebner** 12:17: We make beer.

**Elif Demir** 12:19: It's a different beer. It's a Dutch beer.

**Asha Navarro** 12:22: That's the cheeriest thing anyone's said.

**Amara Afolabi** 12:25: We have a stout on tap in the office that I'm told is the best thing the company has ever made. Come and try it.

**Elif Demir** 12:32: I'd love to. I'll come in November. If it's not a bad time.

**Ania Ebner** 12:36: It's always a bad time. Come anyway.

## 13:00 Close

**Aoife Geraghty** 13:00: Before we finish. The August duplicates. Did they get cleaned up fully? I want to confirm the table is right.

**Amara Afolabi** 13:07: The orders table, yes. There's a second table, the invoices, that I haven't checked. It was a smaller pipeline.

**Aoife Geraghty** 13:14: Can you check? The connector was the same.

**Amara Afolabi** 13:17: I'll check. I think it's okay.

**Aoife Geraghty** 13:19: If you find duplicates, replay a time range. Message me first, I'll help.

**Amara Afolabi** 13:25: Thanks.

**Elif Demir** 13:27: Thanks everyone. I know that wasn't fun.

**Asha Navarro** 13:29: It was less bad than I thought.

**Elif Demir** 13:31: High praise.

**Asha Navarro** 13:32: It's the highest I've got today.
