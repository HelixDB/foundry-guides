# Quenby Stores / Kelpwire: schema change follow-up

Gong call 8839136671204 | 23 Sep 2026, 15:30 UTC | 29 min | Host: Marcus Oyelaran
Kelpwire: Marcus Oyelaran <marcus.oyelaran@kelpwire.example>, Aoife Geraghty <aoife.geraghty@kelpwire.example>
Quenby Stores: Rhea Obi <rhea.obi@quenbystores.example>, Kirsten Achterberg <kirsten.achterberg@quenbystores.example>, Farah Schroeder <farah.schroeder@quenbystores.example>

## Call brief

Marcus and Aoife met with Rhea, Kirsten and Farah from Quenby Stores to follow up on a recent schema change on the orders pipeline. Topics included schema change alerts, the finance report and communication between teams. Next steps: Aoife to share documentation on schema change handling; Quenby to review internal process.

## 00:00 Start

**Marcus Oyelaran** 00:03: Hi, hi all. Rhea, can you hear us? You're on mute, I think. No, you're, you're muted.

**Rhea Obi** 00:09: Sorry. Hi. I'm here. I'm going to be direct about what I want from this call, if that's all right.

**Marcus Oyelaran** 00:14: Please.

**Rhea Obi** 00:15: I want to understand why a column rename on our side turned into a Monday where our finance director couldn't close the week. And I want to understand whether that was us or you.

**Aoife Geraghty** 00:28: Okay. Yes. Um, Rhea, thanks for putting it that plainly. I've got the timeline from Keiko in support, the ticket and the alerts. Do you want me to read it or do you want to tell it?

**Rhea Obi** 00:38: Kirsten, you tell it, you were there.

## 00:45 What happened

**Kirsten Achterberg** 00:45: So. Thursday the seventeenth. Farah's team renamed `discount_amt` to `discount_total` on the orders table, as part of the pricing cleanup, in the migration. They did it in the evening. Our pipeline carried on, because, because it's a rename, it comes through as a drop and an add.

**Farah Schroeder** 01:08: Which I knew. We knew that. We checked it, the pipeline would pick up the new column.

**Kirsten Achterberg** 01:13: Right. And it did. The new column showed up in the warehouse. And the old column just stopped getting values. It was still there, but null from the Thursday evening.

**Farah Schroeder** 01:22: Which, Kirsten, that's what happens with a rename on any CDC, we said that on the thread.

**Kirsten Achterberg** 01:27: We said it in a thread the finance people aren't on, Farah.

**Rhea Obi** 01:31: Okay. Let's not.

**Kirsten Achterberg** 01:34: So the finance dashboard reads `discount_amt`, and on Monday morning every discount since Thursday was zero. Revenue was up nine percent. The CFO sent a very happy email to the whole company and then at noon had to send another one.

**Marcus Oyelaran** 01:52: Oof.

**Kirsten Achterberg** 01:54: Yeah.

**Rhea Obi** 01:55: Our question is, you have schema change alerts. A feature. It's on our plan. Did it send one.

**Aoife Geraghty** 02:03: It did. It sent one Thursday at nine fourteen in the evening, to the pipeline's alert contact. That's, um, that's a distribution list that's set to, hold on, I've got the address, it's `data-alerts` at your domain.

**Farah Schroeder** 02:20: That list goes to nobody. I mean it goes to, it goes to a Slack channel nobody reads.

**Kirsten Achterberg** 02:25: It goes to the channel I muted in July.

**Rhea Obi** 02:28: Right, so it was sent.

**Aoife Geraghty** 02:30: It was sent. I want to be, I don't want to be defensive. The alert said "column removed, column added" which I think reads as, you know, unclear whether it's a rename. We can't tell from the stream if it's a rename. The database just says drop and add.

**Rhea Obi** 02:46: Mm.

**Marcus Oyelaran** 02:48: I think there's a fair point there, though, and I'd say it to our product people. If the alert had said "a column was dropped and a new one with the same type and position appeared, likely a rename," that would have been, that would be a better message.

**Aoife Geraghty** 03:00: It's a good idea. I can pass it on. I can't promise.

**Rhea Obi** 03:04: I'm not asking you to build a feature on the call.

**Marcus Oyelaran** 03:07: No, understood.

## 05:10 Who is to blame

**Rhea Obi** 05:10: I'll tell you where I am. I think a rename should have gone through a review that included the people who read the table. That's us, that's ours to fix. I also think a product that costs what yours does and calls itself managed should have a way to block a destructive change, or at least pause. And I think the alert wording is poor.

**Aoife Geraghty** 05:32: Okay. On pausing, there is a setting. Schema change policy per pipeline. It can be, apply automatically, which is yours I think, or pause the pipeline on any breaking change until someone approves it.

**Rhea Obi** 05:46: Is that on.

**Aoife Geraghty** 05:48: Um. It's, hold on. It's on automatic.

**Farah Schroeder** 05:50: Who set it to automatic?

**Aoife Geraghty** 05:52: It's the default. I don't see that anyone changed it.

**Kirsten Achterberg** 05:55: So nobody changed it.

**Rhea Obi** 05:57: Right. So I owe myself an apology and you owe us a wording fix. Is that fair.

**Marcus Oyelaran** 06:03: [laughs] That's, I mean, I think that might be fair.

**Rhea Obi** 06:06: I'm being funny, partly. I'm quite annoyed.

**Marcus Oyelaran** 06:09: I'd be annoyed too. A Monday like that.

**Farah Schroeder** 06:12: Can I say, for the record, I'm not the villain here. I renamed a column.

**Kirsten Achterberg** 06:16: Nobody said villain.

**Farah Schroeder** 06:17: It was implied. [crosstalk]

**Rhea Obi** 06:19: Farah. Nobody thinks it's you. We think it's the, it's the shape of the process.

## 09:30 Fixing the report

**Aoife Geraghty** 09:30: Can I ask about the repair? Did you backfill the old column, or are the three days still null?

**Kirsten Achterberg** 09:36: We backfilled. We did a resnapshot of orders on the Tuesday, but then we found the resnapshot counted against our usage, which I didn't expect.

**Marcus Oyelaran** 09:45: Yes. It's processed data, so a resnapshot is a full read. How big is orders?

**Kirsten Achterberg** 09:50: Eighty gig, about.

**Marcus Oyelaran** 09:52: And you're on the twenty-five thousand tier, right?

**Kirsten Achterberg** 09:56: Twenty-five, yes.

**Marcus Oyelaran** 09:58: Right so eighty is nothing, it's a third of a percent. You won't see that on an invoice. You're at, I've got it here, at fifty-six percent of the commit. It's nowhere near overage.

**Kirsten Achterberg** 10:08: I wasn't worried about the money. I was worried that you'd call and tell me off.

**Marcus Oyelaran** 10:12: [laughs] No. We don't tell people off for resnapshots. Please, do them when you need to.

**Aoife Geraghty** 10:18: Actually there is a lighter way. For a rename specifically you can backfill just the one column rather than the whole table. It's in the, it's a partial replay. I'd have to check whether it's available on your connector version.

**Kirsten Achterberg** 10:30: A partial replay of a column.

**Aoife Geraghty** 10:32: Or of a table slice. It's a replay with a filter. I'd want to check before I promise.

**Kirsten Achterberg** 10:38: I would have liked to know that on Tuesday.

**Aoife Geraghty** 10:41: Yes. That's fair. That's on us. You hadn't asked, but you shouldn't have to.

## 14:20 Process

**Rhea Obi** 14:20: What do other customers do. Practically.

**Aoife Geraghty** 14:24: The ones I see, they put the pipeline's schema policy on pause-on-breaking, and they route the alert to somebody on call, rather than a shared channel. And a few of them put a check in the migration pipeline that fails if you touch a table that's in a Kelpwire pipeline.

**Farah Schroeder** 14:44: That second one is doable. We have a list of replicated tables already. It's in a YAML.

**Kirsten Achterberg** 14:50: Is it up to date?

**Farah Schroeder** 14:52: It's, um. Mostly.

**Rhea Obi** 14:54: Farah, make it up to date. That's your homework. Kirsten, change the alert contact to something that pages, and I mean pages a person.

**Kirsten Achterberg** 15:02: Fine. And the policy to pause?

**Rhea Obi** 15:05: I don't know. If it pauses, the finance data stops. Then the finance people are angry in a different way. Let me think about that one.

**Marcus Oyelaran** 15:14: It's a trade, yeah. There's no right answer, it's late data or wrong data.

**Rhea Obi** 15:19: Late is better than wrong. But I want to hear it from the CFO.

**Aoife Geraghty** 15:24: I can sit in on that conversation if it would help. Not to sell anything. Just to explain how it behaves.

**Rhea Obi** 15:30: Let me ask. Don't hold your breath.

## 28:00 Wrap

**Marcus Oyelaran** 28:00: Anything else we should cover? We've got a couple of minutes.

**Rhea Obi** 28:04: I don't think so. I appreciate you not going straight to a slide. Last time somebody went straight to a slide.

**Marcus Oyelaran** 28:10: I don't even own a slide. [laughs]

**Rhea Obi** 28:13: I've still got a view on the alert wording. Put it in writing for me, whatever you decide.

**Aoife Geraghty** 28:18: I will, I'll write to you after I've asked the product side. Might be a couple of weeks.

**Rhea Obi** 28:23: A couple of weeks is fine. A couple of months is not.

**Aoife Geraghty** 28:26: Understood.

**Rhea Obi** 28:27: Thanks everyone.
