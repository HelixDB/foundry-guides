# Penwarne Insurance / Kelpwire: quarterly business review

Gong call 8839148830317 | 14 Oct 2026, 09:00 UTC | 13 min | Host: Elif Demir
Kelpwire: Elif Demir <elif.demir@kelpwire.example>, Aoife Geraghty <aoife.geraghty@kelpwire.example>
Penwarne Insurance: Leila Lombardi <leila.lombardi@penwarneinsurance.example>, Idris Mazur <idris.mazur@penwarneinsurance.example>

## Call brief

Elif and Aoife held the quarterly business review with Leila and Idris from Penwarne Insurance. Topics included usage trends, pipeline reliability, support tickets and upcoming priorities. Next steps: Elif to send the QBR deck after the call; Penwarne to share priorities for the coming quarter.

## 00:00 Intro

**Elif Demir** 00:02: Morning, Leila, morning Idris. Thanks for making the time. I know it's, it's a busy week.

**Leila Lombardi** 00:08: Morning. Is it busy? I've lost track.

**Idris Mazur** 00:11: Morning. Hello.

**Elif Demir** 00:14: Right. So we sent a deck on Monday, I put it in the invite, I don't know if you've, um. Had a chance.

**Leila Lombardi** 00:22: I saw it arrive.

**Idris Mazur** 00:24: I saw it arrive too.

**Elif Demir** 00:27: [laughs] That's, okay. No, that's fine. I'll share it and we'll go through, we'll go through it together. It's only eleven slides. Aoife, can you, you can see my screen?

**Aoife Geraghty** 00:37: I can see slide one.

**Elif Demir** 00:39: Good. Slide one is a title. Let's go to two.

## 01:05 Usage

**Elif Demir** 01:05: So slide two is your usage over the last quarter. Leila, this is the chart in the, so the line going up is your processed volume, and the flat line is the commit. You can see you've been, um, sitting around sixty to sixty-five percent all quarter.

**Leila Lombardi** 01:25: Is that good?

**Elif Demir** 01:27: It's, it's healthy. You're not close to overage, you're not wasting loads.

**Leila Lombardi** 01:33: We're paying for a hundred percent and using sixty-four.

**Elif Demir** 01:36: That's how a commit works, yes. Some customers prefer to commit lower and pay overage when they spike. Some prefer headroom.

**Leila Lombardi** 01:44: Which do we prefer?

**Elif Demir** 01:46: I, um. I'd have to ask you.

**Leila Lombardi** 01:48: I'm asking you what people usually do.

**Aoife Geraghty** 01:51: Most of our insurance customers like headroom. Claims tend to arrive in bursts, after weather or whatever, and the cost of being surprised is higher than the cost of unused commit. But it's, it's your call, and it's only relevant at the renewal, which is not until, um, 2027.

**Leila Lombardi** 02:10: Fine. Let's not talk about renewal.

**Elif Demir** 02:12: No, no. Completely. Slide three.

## 03:00 Reliability

**Elif Demir** 03:00: Slide three is reliability. Uptime in the quarter, pipeline lag, the incident count.

**Idris Mazur** 03:08: What's the lag on?

**Elif Demir** 03:10: It's the, it's p95 lag across your pipelines, so it's, it's three seconds. Which is good.

**Idris Mazur** 03:17: Three seconds is the claims pipeline?

**Elif Demir** 03:20: Aoife, is that all of them, or the claims one?

**Aoife Geraghty** 03:23: It's all of them, averaged by volume. The claims pipeline is dominant so it's mostly the claims one.

**Idris Mazur** 03:30: Because the policy admin one is slow. It has been slow since September. I have raised it. I raised it with, with Tobias.

**Elif Demir** 03:38: Oh. I didn't know that.

**Idris Mazur** 03:40: It's in the ticket. It has your slide's number in it, actually, three seconds, because Tobias said it was fine because the number was fine.

**Aoife Geraghty** 03:50: Idris, can you remind me what the ticket is? I'll look at it right now. I'm sorry, I should have seen that before the call.

**Idris Mazur** 03:56: I don't remember the number. It's about the policy admin pipeline, the batch import, it holds up for twenty minutes after the nightly job.

**Aoife Geraghty** 04:06: A nightly batch is going to look like lag, yes. That's a big transaction, the pipeline can't ship it until it commits, so the lag is real. Let me find it. One second.

**Elif Demir** 04:16: While Aoife is looking, I'll say we should have an honest conversation about whether that is a, a lag problem or a transaction size problem.

**Idris Mazur** 04:25: I know what it is. I know it's a big transaction. I was told it was fine, that's all. I wasn't told, here's how to make it smaller.

**Elif Demir** 04:33: Fair.

**Aoife Geraghty** 04:35: Found it. Forty-eight forty-something, I'll paste. It was closed as "working as expected". With a note. The note is, um, not helpful.

**Idris Mazur** 04:44: No.

**Aoife Geraghty** 04:46: I'll reopen it and I'll write to you today with what you can do, there are settings for splitting batches, and a way to ask for a bigger buffer on that pipeline. I'm not sure you'd like either of them but you should get to choose.

**Idris Mazur** 05:00: Thank you. I'd appreciate it.

## 06:15 Support

**Elif Demir** 06:15: Slide five. Support tickets. You raised, um, nine tickets this quarter, median first response was, it says, fifty minutes?

**Leila Lombardi** 06:28: I don't think I raised nine tickets.

**Idris Mazur** 06:30: I raised most. Some Dara raised.

**Leila Lombardi** 06:34: Who's Dara?

**Idris Mazur** 06:36: Dara in the platform group. Left in August. You've met Dara.

**Leila Lombardi** 06:40: I haven't.

**Idris Mazur** 06:41: You have. Anyway.

**Elif Demir** 06:44: Okay. Is the support experience, is it okay generally?

**Idris Mazur** 06:48: It's okay. People are polite. I'd say the thing is sometimes you get a really good answer and sometimes it reads like a template.

**Aoife Geraghty** 06:57: That's useful. I'll pass it on to Ravi. He'd want to know.

**Idris Mazur** 07:01: Don't get anyone in trouble.

**Aoife Geraghty** 07:03: [laughs] I won't. I'll say it nicely.

## 09:20 Priorities

**Elif Demir** 09:20: Let's go to slide nine, which is for you. It's "what are you planning next quarter". It's blank, deliberately. I thought we could just talk.

**Leila Lombardi** 09:30: Okay. Um. So we have the policy admin migration, which is a thing that might happen, and it's pushed back twice. And there's an audit.

**Elif Demir** 09:41: What does the policy admin migration do to your pipelines?

**Leila Lombardi** 09:45: I don't know yet. Idris?

**Idris Mazur** 09:47: If it goes ahead the source database changes. It moves from the old one to a, to a newer version of the same thing. So the connector would stay the same, the host would change, some tables would be renamed. It's not decided. Honestly I'd say fifty-fifty it's postponed again.

**Elif Demir** 10:00: Okay. Will you tell us before? So we can prepare, so we're not surprised.

**Idris Mazur** 10:05: If it happens, yes.

**Leila Lombardi** 10:08: And our finance person leaves in December, which is relevant because she's the one who does the, the POs. So the renewal paperwork is going to go to someone, I don't know who. So you might want to ask in November.

**Elif Demir** 10:20: Noted. Cormac handles renewals on our side, I'll tell him to ask.

**Leila Lombardi** 10:25: Don't make it a thing. I'm only telling you because otherwise nobody will.

**Elif Demir** 10:30: I understand.

## 12:00 The rest of the deck

**Elif Demir** 12:00: There are two more slides, one is a roadmap, one's a thank you. Do you want to see the roadmap?

**Leila Lombardi** 12:07: Is there anything on it that affects us?

**Elif Demir** 12:10: SQL Server CDC is going to GA, which I don't think you use. Some alert changes.

**Leila Lombardi** 12:18: We use Postgres.

**Elif Demir** 12:20: Right. So, then, not really. Alert changes, I'd say, maybe.

**Idris Mazur** 12:26: What alert changes?

**Elif Demir** 12:28: Um. Aoife?

**Aoife Geraghty** 12:30: Grouping, so similar alerts are rolled into one. It's rolling out in Q1, I'd think.

**Idris Mazur** 12:38: That would be good. I get a lot of those.

**Leila Lombardi** 12:42: I have to jump. Elif, thank you. I'll read the deck. I mean it, I'll read it.

**Elif Demir** 12:48: Of course. Thank you both. Aoife will send the ticket details.

**Aoife Geraghty** 12:52: Today.

**Idris Mazur** 12:54: Thanks. Bye.
