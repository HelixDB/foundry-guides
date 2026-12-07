# Dunmere Analytics / Kelpwire: pricing question

Gong call 8839123350091 | 19 Aug 2026, 16:00 UTC | 10 min | Host: Marcus Oyelaran
Kelpwire: Marcus Oyelaran <marcus.oyelaran@kelpwire.example>
Dunmere Analytics: Tessa Oduya <tessa.oduya@dunmereanalytics.example>, Jonah Jarvis <jonah.jarvis@dunmereanalytics.example>

## Call brief

Marcus spoke with Tessa and Jonah from Dunmere Analytics about how Kelpwire billing works. Topics included the commit, overage and how costs relate to Dunmere's own customers. Next steps: Marcus to send a worked example of overage pricing.

## 00:00 Catching up

**Marcus Oyelaran** 00:03: Tessa, hi. Is it, what time is it for you, it's, you're in Denver?

**Tessa Oduya** 00:07: Boulder. Denver is where I lie to people about being. It's ten in the morning, I've had three coffees and a bike ride, so you're getting me at my best, or at my worst, it's one of the two.

**Marcus Oyelaran** 00:17: [laughs] I'll take either.

**Tessa Oduya** 00:19: Jonah's here, he's not going to talk much. Jonah, say hi.

**Jonah Jarvis** 00:22: Hi.

**Tessa Oduya** 00:23: That's the most he's said all week.

**Jonah Jarvis** 00:25: That's not true.

## 00:40 What she's asking

**Tessa Oduya** 00:40: So what I want to understand, and I'm going to be bad at saying it, is how your pricing maps to my pricing. Because you charge me by the gigabyte, right. And I charge my customers by the seat, and by the dashboard. And I don't have a way of knowing how many gigabytes a customer is. Like if I get a new customer next month, is that two gigs of yours or two hundred.

**Marcus Oyelaran** 01:08: Yeah. That's the question everyone with a multi-tenant product has. Do your customers have separate pipelines, or do they all share the one?

**Tessa Oduya** 01:17: One. It's one big Postgres, tenant ID on every row. Jonah?

**Jonah Jarvis** 01:23: It's two databases. The events one and the main one. The events one is where most of it is.

**Tessa Oduya** 01:29: Most of the gigs, yeah.

**Marcus Oyelaran** 01:31: So you can't tell directly from the pipeline how much one customer is, because it's one stream. You'd have to look at it from the source side. Count the bytes per tenant in your own events table, per month. That's a fair proxy.

**Jonah Jarvis** 01:46: We can do that. We have it for the storage dashboard. I'd have to check what's in it.

**Tessa Oduya** 01:52: See, this is why I wanted to talk to a human. Because the way I think is, right, I have, say, four hundred customers. What does Kelpwire cost me per customer per month. That's the number. In dollars. A dollar and thirty cents, a dollar and eighty. That tells me whether I can include you in the price of the product or whether it's a line item.

**Marcus Oyelaran** 02:15: Okay. Well, you're on the twenty-five hundred, I'm sorry, the two thousand gig plan. You're at about, um, seventy percent.

**Tessa Oduya** 02:23: Seventy-one, I looked.

**Marcus Oyelaran** 02:25: Seventy-one. [laughs] Yes. So your commit is the commit, you pay it whatever, and overage is above that. So honestly your marginal cost today is zero until the end of the commit and then it's the overage rate. I'd have to look at the exact overage rate, it's on the rate card, I don't have it in my head.

**Tessa Oduya** 02:45: You don't know your own rate card.

**Marcus Oyelaran** 02:47: I know the rate card on the plan you have. It's on the order form. I don't have the number in my head for sure, and I'd rather send you the right one than say a wrong one.

**Tessa Oduya** 02:56: Fine. That's a good answer actually. Go on.

## 03:10 The per-customer number

**Marcus Oyelaran** 03:10: So the way to think about it, and this is what I'd do, is divide your total bill by your customers. Four hundred. If your commit is X, that's X over four hundred, that's what you spend per customer today. And then ask, if a customer doubles their data, what happens to that. Does it double.

**Tessa Oduya** 03:30: It doesn't double. They don't double, they go up like ten percent. We have a few big ones and a lot of little ones.

**Marcus Oyelaran** 03:37: How big are the big ones?

**Tessa Oduya** 03:39: Eight of them are about half the data. I think. Jonah?

**Jonah Jarvis** 03:44: Nine. It's nine. It was eight in June.

**Tessa Oduya** 03:48: See, that's what I mean, he knows things.

**Marcus Oyelaran** 03:51: So I think the real answer to your question is you don't have a per customer cost. You have a per big customer cost and a rounding error.

**Tessa Oduya** 04:00: Oh, I like that. "A rounding error." I'm putting that on a slide.

**Marcus Oyelaran** 04:04: Please don't. I'm only a salesperson.

**Tessa Oduya** 04:07: No, no. That's helpful. Okay. So then what do the nine cost me. Same thing, divide?

**Marcus Oyelaran** 04:14: Roughly, but only if you can split the bytes, which brings it back to Jonah's events table. If you want to know which tenant is generating the volume, you'll find out quicker that way than from anything we give you. We have the pipeline view but it doesn't know about tenants.

**Jonah Jarvis** 04:30: Could it? Could you tag it?

**Marcus Oyelaran** 04:33: Not that I know of. That's a product question, I'd have to ask. I don't think so. Not today.

**Jonah Jarvis** 04:40: Okay. We'll do it from our side.

## 06:00 Someone asked what the next plan costs

**Tessa Oduya** 06:00: Okay. Different thing. And this is just curiosity, don't write it down. Somebody on my board asked what the next plan up costs. What's above us.

**Marcus Oyelaran** 06:10: The next one up's the five thousand.

**Tessa Oduya** 06:13: And that's, is it double?

**Marcus Oyelaran** 06:15: It's not double. It's cheaper per gig. I'd send you the number, I'm not going to say it from memory, you'll quote me.

**Tessa Oduya** 06:22: I would quote you. I'd quote you in a board meeting.

**Marcus Oyelaran** 06:25: Then no.

**Tessa Oduya** 06:26: [laughs] Okay. Send me both, the one we're on and the next. I don't think we need it. At seventy-one percent we're not there. I just like to know where the cliff is.

**Marcus Oyelaran** 06:36: You're a long way from the cliff. Honestly. Growth is, what is it, a little under fifteen percent over a quarter?

**Tessa Oduya** 06:44: Fifteen. Over the quarter. Something like that.

**Marcus Oyelaran** 06:47: At that rate you'd be at the top of the commit, I guess, late next spring. But I wouldn't plan on it, that's a straight line, and lines aren't straight.

**Tessa Oduya** 06:57: Mine are. I'm a founder. [laughs]

## 08:20 Odds and ends

**Jonah Jarvis** 08:20: Can I ask a question that's not pricing?

**Marcus Oyelaran** 08:22: Please.

**Jonah Jarvis** 08:23: The usage page. When I look at last month it shows a number, and when I download the metering export it shows a different number. Slightly. Like three tenths of a percent.

**Marcus Oyelaran** 08:34: Hm. What's the date you pulled the export?

**Jonah Jarvis** 08:37: The third.

**Marcus Oyelaran** 08:38: Probably late events. The usage page is live, and the export's finalized after a couple of days, and the invoice uses the export. So the export is the one that counts. But I'm guessing. I'll ask.

**Jonah Jarvis** 08:50: It's fine. It was just bugging me.

**Tessa Oduya** 08:53: It bugs him a lot.

**Jonah Jarvis** 08:55: It's three tenths of a percent.

**Marcus Oyelaran** 08:57: I'll find out, Jonah. I'll put it in the email with the rate card and a worked example. Per customer, if I can make you one.

**Tessa Oduya** 09:05: A worked example in dollars per customer, please. With a hundred customers and four hundred. And a thousand, so I can see what the future looks like.

**Marcus Oyelaran** 09:13: I'll do it as a table.

**Tessa Oduya** 09:15: Marcus, you're a good one. Thank you. I have to go and tell a man why his dashboard is blank.

**Marcus Oyelaran** 09:21: Go. Bye both.

**Jonah Jarvis** 09:23: Bye.
