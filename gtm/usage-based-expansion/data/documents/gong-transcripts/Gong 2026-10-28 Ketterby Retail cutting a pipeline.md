# Ketterby Retail / Kelpwire: cost review

Gong call 8839158843120 | 28 Oct 2026, 17:00 UTC | 10 min | Host: Dan Whitcombe
Kelpwire: Dan Whitcombe <dan.whitcombe@kelpwire.example>, Sunil Menon <sunil.menon@kelpwire.example>
Ketterby Retail: Pete Sandoval <pete.sandoval@ketterbyretail.example>, Nora Lindahl <nora.lindahl@ketterbyretail.example>

## Call brief

Dan and Sunil spoke with Pete and Nora from Ketterby Retail about their Kelpwire spend and which pipelines are still needed. Topics included the commit, pipeline inventory and the renewal timeline. Next steps: Sunil to send a per-pipeline usage breakdown.

## 00:00 Start

**Dan Whitcombe** 00:02: Pete, hi, Nora. How are you? How's the, did the stocktake finish?

**Pete Sandoval** 00:08: Don't. Don't ask about the stocktake. We found eleven thousand pairs of socks in a trailer in Doncaster that are on nobody's books.

**Nora Lindahl** 00:16: They're on the books now. Pete's been telling people they're an asset.

**Pete Sandoval** 00:19: They're an asset. They're a, it's inventory. Hi Dan. Hi Sunil.

**Sunil Menon** 00:24: Hi. I'm sorry, I've got a cold, so if I cough, I'll mute.

**Dan Whitcombe** 00:29: He's been coughing since half past four. Okay. Pete, you asked for this one, so, over to you.

## 00:40 The ask

**Pete Sandoval** 00:40: Yes. So we're doing a pass on all the vendor costs ahead of next year's budget. Everything over a certain size, and you are over a certain size. And I want to know what we're paying for that we don't need.

**Dan Whitcombe** 00:55: That's a very reasonable question.

**Pete Sandoval** 00:57: It's the only question I've got. Nora?

**Nora Lindahl** 01:00: So there's a pipeline I think we could drop. It's the one that sends the enriched clickstream to the second warehouse, the one the marketing team set up. I've been looking at it and I can't find anyone who uses it. Not nobody. It's, like, one person.

**Pete Sandoval** 01:16: Who is the one person?

**Nora Lindahl** 01:18: Gareth. Gareth in marketing analytics. Pawel said he opens it once a month.

**Pete Sandoval** 01:24: Once a month. For this.

**Nora Lindahl** 01:26: It's about, Sunil, what is it, a fifth of our volume?

**Sunil Menon** 01:30: Let me, I've got the pipelines up. It's, um, it's twenty-two percent of last month's processed data. Roughly. Don't hold me to the decimal.

**Pete Sandoval** 01:41: So if we switch it off, we save twenty-two percent.

**Dan Whitcombe** 01:44: Okay. I want to be careful and honest here, because I think the answer is not the one you want. So the contract is a monthly commit. A commit. You're committed to a number of gigabytes a month, and you pay that whether you use it or not. You're using about thirty percent of your commit right now.

**Pete Sandoval** 02:03: Thirty.

**Dan Whitcombe** 02:04: Thirty. So switching off a pipeline that's twenty-two percent of your usage takes you from thirty to, I mean, around twenty-three, and your invoice does not change. It's the same invoice. Because you're far under the commit already.

**Pete Sandoval** 02:20: So I'm paying for seventy percent that I don't use.

**Dan Whitcombe** 02:23: In a way, yes. That's, I mean, that's what a commit is. You get a better rate for committing. And headroom.

**Pete Sandoval** 02:31: I don't need headroom of seventy percent. Nobody needs headroom of seventy percent. That's not headroom, that's a different building.

**Nora Lindahl** 02:38: [laughs]

**Dan Whitcombe** 02:40: It's, I agree it's a lot. Look. I think the honest thing is that you've over-bought, or things changed after you bought. The commit was set when you signed. There was a plan to move the stores and the e-commerce platform, wasn't there, Nora?

**Nora Lindahl** 02:55: There was. It's been postponed. It's been postponed three times. I stopped asking.

## 03:15 What can change

**Pete Sandoval** 03:15: So what are my options?

**Dan Whitcombe** 03:18: In the contract, you can't reduce the commit mid-term. At renewal you can. When's the renewal?

**Sunil Menon** 03:25: I've got it. It's, um, September. September next year, the twelfth.

**Pete Sandoval** 03:34: Next September. So for ten months I pay for the same thing, and then I can pay less.

**Dan Whitcombe** 03:40: At renewal you'd have a conversation about the right size, yes. And I'd say honestly, based on where you are, a smaller plan would be reasonable. I'm not going to try to talk you out of that.

**Pete Sandoval** 03:52: That's a very unusual thing for a salesman to say.

**Dan Whitcombe** 03:55: I'd rather you stayed for ten years at the right size than left at the end of one year at the wrong one.

**Pete Sandoval** 04:00: Hm. Okay. Is there any way to move to the smaller plan earlier. Like, now.

**Dan Whitcombe** 04:05: It's possible I could ask. I don't know what the answer would be. Beatriz in deal desk handles that kind of thing. I'm not going to promise something and then not deliver.

**Pete Sandoval** 04:16: Ask. Don't promise.

**Dan Whitcombe** 04:18: I'll ask. Don't promise. Got it.

## 05:00 Is the pipeline worth keeping anyway

**Nora Lindahl** 05:00: So if the invoice doesn't change, there's no reason to switch it off now. Right? I mean, I'd like to, to be tidy.

**Pete Sandoval** 05:08: There might be a reason. If it's not used, it's a risk. It's a thing that can break and page somebody.

**Nora Lindahl** 05:14: It's never paged anyone.

**Pete Sandoval** 05:16: Not yet.

**Nora Lindahl** 05:17: It's a very quiet pipeline.

**Sunil Menon** 05:20: One thing I'd say, if you do pause it rather than delete, the slot stays on the source database, and it'll hold WAL until you drop it. So pausing for a few weeks, fine. Pausing and forgetting, that's how people end up with a full disk.

**Nora Lindahl** 05:36: I'd delete it, not pause.

**Sunil Menon** 05:38: Then you'd lose the position, and if Gareth wanted it back, it'd start from a fresh snapshot. For a clickstream, that may not matter.

**Nora Lindahl** 05:48: It doesn't matter. We keep the raw events anyway.

**Pete Sandoval** 05:52: Nora, ask Gareth first. Don't just delete it.

**Nora Lindahl** 05:55: I'll ask him.

**Pete Sandoval** 05:56: And tell me what he says.

**Nora Lindahl** 05:57: He'll say he needs it.

**Pete Sandoval** 05:58: Then ask him what for.

## 07:30 The rest of the list

**Pete Sandoval** 07:30: What about the other ones. Sunil, can you give me a per pipeline list. How much each one is.

**Sunil Menon** 07:36: I can, I'll export it. The usage page has it per pipeline, per month, and I can put twelve months in a CSV. It's in the metering export too.

**Pete Sandoval** 07:46: Great. And what's the next smaller plan. Not a number, just what's it called.

**Dan Whitcombe** 07:52: You're on the five thousand. The one below is the two thousand. I'd have to model it. At thirty percent of five thousand you're at fifteen hundred gigs, so two thousand would be a tight but workable fit. And I wouldn't recommend going right down to the line, you'd want some room.

**Pete Sandoval** 08:12: How much room?

**Dan Whitcombe** 08:14: For a retailer? Christmas. You have a peak.

**Pete Sandoval** 08:18: We have a peak.

**Nora Lindahl** 08:19: The peak is, honestly, in the second week of December through the first week of January. It's about double.

**Dan Whitcombe** 08:27: Double. Then fifteen hundred doubles to three thousand for a month or so. So the two thousand would have overage in December, and there's a price for overage, and it'd cost more in that month. Whether it comes out ahead over the year, I'd have to compute.

**Pete Sandoval** 08:42: Would you? Please. Both. Smaller plan with overage, and this plan, with what we've got now.

**Dan Whitcombe** 08:48: I'll do a comparison. I'll send it with Sunil's list.

**Pete Sandoval** 08:53: Thank you. And for the record. I'm not leaving. I just want it to make sense.

**Dan Whitcombe** 08:59: Understood. Thank you for saying it.

## 09:30 Close

**Pete Sandoval** 09:30: Anything else? I've got to go and look at a trailer.

**Dan Whitcombe** 09:34: Socks?

**Pete Sandoval** 09:35: More socks. Different trailer.

**Nora Lindahl** 09:37: I'll see you on Friday.

**Pete Sandoval** 09:39: Yes. Thanks both. Bye.

**Sunil Menon** 09:41: Bye. [coughs] Sorry.
