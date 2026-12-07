# Marrowgate Freight / Kelpwire: Q3 business review

Gong call 8822306617740 | 18 Aug 2026, 14:00 UTC | 7 min | Host: Joanna Feld
Kelpwire: Joanna Feld <joanna.feld@kelpwire.example>, Hannah Brandt <hannah.brandt@kelpwire.example>
Marrowgate Freight: Priya Raman <priya.raman@marrowgatefreight.example>, Lena Hofmann <lena.hofmann@marrowgatefreight.example>

## Call brief

Joanna and Hannah reviewed Q3 usage with Priya and Lena. The team discussed carrier feeds, finance systems onboarding, commit options and next steps for the coming quarter. Next steps: Joanna to prepare a proposal for a higher commit; Hannah to review pipeline health before peak.

## 00:00 Getting started

**Joanna Feld** 00:04: Priya, hi, how was the holiday?

**Priya Raman** 00:07: Too short. My kids have decided they hate the sea now. So that was, that's an expensive way to find that out.

**Hannah Brandt** 00:18: [laughs] Hi Lena.

**Lena Hofmann** 00:21: Hi. I've got you on the big screen, you're very large.

## 00:27 Where the volume's going

**Hannah Brandt** 00:27: So I've got the usage up. You've gone from, um, about sixty percent of your allowance in the spring to basically at it. Is that the carrier feeds?

**Priya Raman** 00:40: Carrier feeds, and finance systems came on in July. And carrier feeds are permanent, that's not going away, that's how we track everything now. I keep telling people this is the most boring important thing we run.

**Lena Hofmann** 00:59: Track and trace is still the biggest. Maybe forty percent of the total.

**Hannah Brandt** 01:05: Okay. Any lag complaints?

**Lena Hofmann** 01:08: Only from people who don't know what lag is.

## 01:12 Warehouse dashboards

**Hannah Brandt** 01:12: Can I ask about the warehouse dashboards while we're here, did those get rolled out to the, um, the Daventry people?

**Lena Hofmann** 01:21: Daventry yes, Tilburg no. Tilburg has a guy, he's got his own spreadsheet, he prints it. He actually prints it.

**Hannah Brandt** 01:32: [laughs] Okay. And is the spreadsheet right?

**Lena Hofmann** 01:38: That's the annoying part, it's usually right.

**Priya Raman** 01:42: I've told them, I don't care what they look at as long as when the feed's late somebody knows it's late. Last peak we found out from a driver.

**Hannah Brandt** 01:53: Yeah. So that's the lag alert, and I think you've got that going to, is it still going to the shared inbox?

**Lena Hofmann** 02:03: It's going to the shared inbox and nobody reads the shared inbox. I'll, I'll move it to the on-call channel.

**Hannah Brandt** 02:13: I'd do that before peak if you can, it takes two minutes.

**Lena Hofmann** 02:19: Everything takes two minutes, that's how you end up with, um, four hundred things.

## 02:28 Schema changes

**Lena Hofmann** 02:28: Another one, the schema change alerts. Carrier feeds change their columns like every other week because each carrier does what it wants. So we get a lot of alerts and they all look the same.

**Hannah Brandt** 02:45: Do you want them per pipeline or per table?

**Lena Hofmann** 02:51: Per pipeline, once a day. Is that possible?

**Hannah Brandt** 02:55: I think there's a digest setting, let me check, I don't want to, um, I think it's in the alert config but it might only be for the enterprise, you are enterprise so. Yeah. I'll check.

**Priya Raman** 03:11: And what happens when a carrier adds a column, does it just flow through?

**Hannah Brandt** 03:18: Adds flow through by default. Renames look like a drop and an add, so that's the one that bites.

**Lena Hofmann** 03:28: Yeah that bit us in June. The big one, no, not the big one, the other, the Dutch one. Anyway.

## 03:35 Commit

**Joanna Feld** 03:35: So that brings me to the, to the commercial bit. You're going to cross your commit in the next few weeks on this trend, and overage is about forty percent over your committed rate. So I'd rather we talk now than you get a surprise invoice.

**Priya Raman** 03:55: Yes. I've looked at it. I think we're at seventy five, realistically. Seventy five thousand a month by next year. If you can put that in writing at our current rate I'll take it to finance. I've got a good relationship with them, this won't be hard.

**Joanna Feld** 04:16: That's great. Yeah, your order form lets you add volume at the unit rate so it's a, it's a simple amendment.

**Priya Raman** 04:26: I signed that thing, I know what it says. [laughs] Send me the number.

**Joanna Feld** 04:32: Will do. Is end of September realistic for you?

**Priya Raman** 04:36: Should be. I'll be honest I've got a lot going on but yes. Should be.

## 04:42 Pipeline health before peak

**Hannah Brandt** 04:42: Before peak I'd like to do a, just a health review. There's a couple of pipelines still on the older connector.

**Lena Hofmann** 04:52: That's mine, I know. It's on the list.

**Hannah Brandt** 04:57: And I noticed a nightly job on an API key that's tied to, um, is that your key Priya?

**Priya Raman** 05:06: Probably. I set a lot of those up years ago. Lena, remind me to move those.

**Lena Hofmann** 05:14: I've reminded you.

**Priya Raman** 05:18: Remind me again.

## 05:20 Retention

**Lena Hofmann** 05:20: Do we still have the seventy two hours on everything? Finance systems asked me if they could replay a whole week.

**Hannah Brandt** 05:30: Default's seventy two hours per pipeline. You can extend it on a pipeline, it's priced on what's retained, so I'd just do it on that one and not across the board.

**Lena Hofmann** 05:43: Okay. And a replay counts as volume?

**Hannah Brandt** 05:48: A replay you ask for counts, yeah. If we redeliver because something failed on our side, that doesn't.

**Priya Raman** 05:57: Good to know. Lena, tell them no.

**Lena Hofmann** 06:01: I've told them no. They've asked again. [laughs]

**Priya Raman** 06:06: Tell them no, louder.

## 06:10 Wrap up

**Joanna Feld** 06:10: Great. So proposal from me, health review from Hannah. Anything else?

**Priya Raman** 06:18: No, this is one of the easy ones. Thanks both.
