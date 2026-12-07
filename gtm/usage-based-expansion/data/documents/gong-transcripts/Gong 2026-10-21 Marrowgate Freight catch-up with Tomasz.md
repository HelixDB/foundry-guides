# Marrowgate Freight / Kelpwire: catch-up

Gong call 8841207733165 | 21 Oct 2026, 15:02 UTC | 9 min | Host: Joanna Feld
Kelpwire: Joanna Feld <joanna.feld@kelpwire.example>, Hannah Brandt <hannah.brandt@kelpwire.example>
Marrowgate Freight: Tomasz Wieczorek <tomasz.wieczorek@marrowgatefreight.example>, Lena Hofmann <lena.hofmann@marrowgatefreight.example>

## Call brief

Joanna and Hannah met with Tomasz and Lena to catch up on the Kelpwire deployment. The team discussed webhook retry behaviour, peak season readiness and lag on the warehouse dashboards. Next steps: Hannah to share lag metrics; Lena to raise a ticket for the retry header.

## 00:00 Getting started

**Joanna Feld** 00:03: Hi, hi, can you hear me okay?

**Lena Hofmann** 00:06: Yeah we can hear you. Tomasz is just, he's coming, he's walking over.

**Hannah Brandt** 00:13: No rush. How's, how's peak looking, are you all, are you in the bunker yet?

**Lena Hofmann** 00:19: Not yet. Three weeks. Ask me in three weeks. Um, yeah, there he is.

**Tomasz Wieczorek** 00:26: Hello, sorry, sorry. I was in a thing about pallets, you don't want to know.

**Joanna Feld** 00:32: [laughs] No that's fine. So thanks for making the time, I know it's, um, I know you've got a lot on your plate since, since the change. I just wanted to say hello properly and, you know, make sure you know who we are and, and what's what.

**Tomasz Wieczorek** 00:52: Sure. Yeah. Lena's told me most of it. I've only been looking at this stuff for like three weeks so, uh, be gentle.

## 01:01 Webhook retries

**Hannah Brandt** 01:01: So maybe we start with the webhook thing because I know that was the, that was the one on your mind Lena.

**Lena Hofmann** 01:12: Yeah. So we had the, the destination that was retrying forever. We fixed it on our side but we'd like to see a header on the retry, like which attempt it is, because at the moment the consumer can't tell. Um, and if it's the fourth attempt we'd handle it differently. We'd park it.

**Hannah Brandt** 01:34: Yep. I've got that from the ticket. I think, I want to say that's on the connectors roadmap for, for Q1 but let me check, don't hold me to it.

**Lena Hofmann** 01:46: That's fine, as long as it's on someone's list.

**Tomasz Wieczorek** 01:50: Is this the thing that woke Pawel up?

**Lena Hofmann** 01:53: That's the thing that woke Pawel up, yes.

**Tomasz Wieczorek** 01:59: Okay then it matters. [laughs]

## 02:04 Peak season and lag

**Hannah Brandt** 02:04: So peak. You went through last year's peak on, I think, a much smaller footprint, right, it was just Track and Trace and the fleet stuff.

**Lena Hofmann** 02:17: Right, and now we've got carrier feeds, all six teams, um, finance systems came on in the summer. So we're expecting, I mean you can see it, you can see where the volume's gone.

**Hannah Brandt** 02:32: Yeah it's, it's up a lot. So what I'd want to do is just, um, make sure the warehouse dashboards you've got are looking at the lag number and not the throughput number, because in peak the throughput looks great right up until it isn't.

**Lena Hofmann** 02:52: Yeah that's fair. The warehouse guys only look at one screen so whatever's on that screen is what's true.

**Hannah Brandt** 03:02: I'll send you the, I've got a sort of a template view for that. I'll send it over today.

**Tomasz Wieczorek** 03:09: Good. Can I ask a dumb question? When you say lag, is that lag from our database to you or lag from you to the warehouse?

**Hannah Brandt** 03:20: Not a dumb question, it's both, um, and they're two different numbers, and the dashboard by default adds them together which is, I've complained about this.

**Lena Hofmann** 03:35: Oh it adds them? Okay. I did not know that.

**Hannah Brandt** 03:40: Yeah. So split them. I'll put that in the note.

## 03:44 Connector versions

**Hannah Brandt** 03:44: The two pipelines on the old Postgres connector, did you get a chance to look at those?

**Lena Hofmann** 03:51: One's moved. The other one I want to leave till after peak, it's the depot master data, I'm not touching that in November.

**Hannah Brandt** 04:01: No that's fair, it's supported until end of Q1, so January's fine.

**Tomasz Wieczorek** 04:08: What breaks if we don't?

**Hannah Brandt** 04:10: Nothing today. You just don't get fixes on it after that.

**Tomasz Wieczorek** 04:16: Okay. So January.

**Lena Hofmann** 04:18: January. It's on the list.

## 04:23 Who does what

**Joanna Feld** 04:23: Tomasz, just so I've got it right, who should I, who's the right person for me on, on the account side now? Is that you?

**Tomasz Wieczorek** 04:34: For now. Probably for now. Platform budget sits with me, data platform got rolled in with it, so yeah. Lena's your person day to day, I'm the one who gets the invoice. Which by the way, is that invoice normal?

**Joanna Feld** 04:51: [laughs] It's, it's, so you're over your commit, that's why. There's the commit and then the overage. I can walk you through it. I'll send you the order form too.

**Tomasz Wieczorek** 05:05: Yeah, I haven't seen the order form. Send me that.

**Lena Hofmann** 05:11: It's somewhere in Priya's stuff.

**Tomasz Wieczorek** 05:15: A lot of things are somewhere in Priya's stuff.

## 05:21 Dashboards and access

**Lena Hofmann** 05:21: Oh, one more thing, seats. We've got a bunch of people in there who've moved around. What's the process, is it just me removing them or do I need to tell you?

**Hannah Brandt** 05:35: Just you, you're an admin, go to the workspace and, um, yeah, remove. API keys are separate though, so if any jobs run under somebody's key, move those first or they'll stop.

**Lena Hofmann** 05:51: Yeah, okay. I'll put it on the list, the list is long.

**Hannah Brandt** 05:58: I know the feeling.

## 06:00 Commercials

**Joanna Feld** 06:00: So on the Marrowgate Freight commit, we'd started talking about going up to seventy five thousand a month, I can send that over?

**Tomasz Wieczorek** 06:10: Yeah, look, I'd hold off. Everything on that vendor list is going out to tender in Q1, that's from our CFO, so nothing new gets signed till that's done. Don't send me anything for now.

**Joanna Feld** 06:26: Okay. Okay, understood. And that's, is that all vendors, or is that sort of a

**Tomasz Wieczorek** 06:34: All of them. It's, um, he wants to see what we're paying for. New broom, you know how it is. I'm not saying you're out, you're, you know, Lena likes you. I'm just saying it's not a good time for a bigger number.

**Joanna Feld** 06:53: No that's, that's really helpful, thank you for being straight. So overage just carries on in the meantime?

**Tomasz Wieczorek** 07:02: I suppose it has to, we need the pipelines. I'd rather not look at it. [laughs]

**Joanna Feld** 07:09: Fair enough. I'll, um, I'll check in in the new year then.

## 07:16 Wrap up

**Hannah Brandt** 07:16: Okay so from me, the lag template, and I'll check on the retry header for Lena.

**Lena Hofmann** 07:23: And I'll raise a ticket so it's written down.

**Joanna Feld** 07:28: And I'll send the order form. Thanks both, good to meet you properly Tomasz.

**Tomasz Wieczorek** 07:35: You too. Good luck with your, with your Thursday drinks or whatever Hannah said.

**Hannah Brandt** 07:43: [laughs] Yes. Bye all.
