# Tamblyn Brewing / Kelpwire: new team onboarding

Gong call 8839120147762 | 11 Aug 2026, 14:00 UTC | 33 min | Host: Sunil Menon
Kelpwire: Sunil Menon <sunil.menon@kelpwire.example>, Dan Whitcombe <dan.whitcombe@kelpwire.example>
Tamblyn Brewing: Qing Calloway <qing.calloway@tamblynbrewing.example>, Greta Laurent <greta.laurent@tamblynbrewing.example>, Oren Ibarra <oren.ibarra@tamblynbrewing.example>

## Call brief

Sunil and Dan met with Qing, Greta and Oren from Tamblyn Brewing to help get the newly formed platform team set up on Kelpwire. Topics included workspace roles, API keys, pipeline regions and maintenance windows. Next steps: Sunil to share the onboarding checklist; Greta to review workspace roles.

## 00:00 Hellos

**Sunil Menon** 00:04: Okay we're recording, so if anyone says anything they regret, that's on, that's on Gong. Hi everyone.

**Qing Calloway** 00:11: Hi Sunil. Hi Dan. I've got Greta and Oren with me, they're the ones who've actually been in the product, I've just been, um, receiving the invoices.

**Greta Laurent** 00:20: Hello.

**Oren Ibarra** 00:21: Hey.

**Dan Whitcombe** 00:24: Is that a keg behind you, Qing? Is that, is that a work keg?

**Qing Calloway** 00:28: [laughs] It's a conditioning tank, it's the pilot kit, they put it next to the conference room because that's where the floor drain is. You should come and see it. We're doing a, a gooseberry sour that I'm told is a mistake.

**Dan Whitcombe** 00:41: I'll have a gooseberry sour. I'll have anything. I'm in an airport hotel in Columbus.

**Sunil Menon** 00:46: Okay. So, um, the plan. Qing said in the email there's a new team, so I'd love to hear who they are before we click on anything.

## 01:10 Who the new team is

**Qing Calloway** 01:10: Right. So up to now it was basically two people, it was Greta and one other who has since left, who ran the, the packaging line data into the warehouse. As of June there's a platform team, it's five people, Oren is on it, and they've inherited all of it plus the taproom point of sale stuff, which was a, which was a CSV that somebody emailed.

**Oren Ibarra** 01:38: It was an actual CSV that someone emailed. Every Monday. To a shared mailbox.

**Greta Laurent** 01:43: With a different column order sometimes.

**Sunil Menon** 01:46: And that's what you've been moving over?

**Oren Ibarra** 01:49: Yeah so I made a pipeline off the taproom Postgres directly, which is the thing I want to ask about, because I think I did some things wrong.

**Sunil Menon** 01:58: Okay good, that's, that's what we're here for. Share your screen if you can.

**Oren Ibarra** 02:03: Sure. One sec. It's on the other monitor. Hang on, I've got, there's a Slack thing. Okay. Can you see it?

**Sunil Menon** 02:14: We see a terminal.

**Oren Ibarra** 02:16: Wrong window. [crosstalk] Sorry. Sorry.

## 03:30 The mistakes

**Oren Ibarra** 03:30: Okay so this is the workspace. This is my pipeline, taproom orders. First thing, I made it in US East because that's the default, I didn't, I didn't think. And our warehouse is in Dublin.

**Dan Whitcombe** 03:44: Okay.

**Oren Ibarra** 03:45: So is that bad.

**Sunil Menon** 03:47: It's not bad in the sense of broken. It works. You're paying for the data to cross the Atlantic twice, in the sense that, um, well not paying us, it's not a line item for you, but latency's higher and some people care about where data sits. Do your people care about where data sits?

**Qing Calloway** 04:05: Not for taproom sales. It's beer and sandwiches. The packaging line is different, that has, that's got supplier contract stuff in it and legal said EU.

**Sunil Menon** 04:15: Is the packaging line pipeline in the EU?

**Greta Laurent** 04:18: Frankfurt. I set that one up. Years ago, when it was just me.

**Sunil Menon** 04:23: Good. So that's, that's fine. For the taproom one you can recreate it in Dublin whenever, there's no rush. Don't edit it, a pipeline's region is fixed once it's made, you'd make a new one and retire the old.

**Oren Ibarra** 04:36: Right. I thought I could just change the dropdown.

**Sunil Menon** 04:39: Everybody thinks that. It's a good dropdown.

**Oren Ibarra** 04:42: [laughs] Okay. Second thing. API key. I made it from my own account and then I put it in the, the deploy script, in the repo.

**Dan Whitcombe** 04:52: In the repo repo? Like committed?

**Oren Ibarra** 04:55: It was a private repo.

**Greta Laurent** 04:57: It's in the history, Oren. It's in the history.

**Oren Ibarra** 05:00: I know, I know. I rotated it Friday. I did rotate it.

**Sunil Menon** 05:05: Okay, that's the right move. Two things. One, in the workspace, keys belong to a person. If you leave, or if somebody takes your member role away, those keys stop. So for anything in a deploy script you want a key from an admin, ideally a service-y one, and Greta or Qing should own it.

**Qing Calloway** 05:26: I don't want to own a key.

**Sunil Menon** 05:28: [laughs] You'd own it in name only. You'd get an email once a year.

**Qing Calloway** 05:33: That I can do.

**Greta Laurent** 05:35: I'll do it. I'm an admin already. What's the role difference again, between admin and member, because I think we made all five people admins in June, to be fast.

**Sunil Menon** 05:46: Which is, honestly, um, quite common. Admins can create and delete pipelines, manage keys, invite people. Members can create and edit pipelines but not delete workspace things or see billing. Viewer is read only. If it were me I'd keep Greta and Qing as admin, and the other three members, but it's your call, it's all, um, it's a politics thing more than a product thing.

**Greta Laurent** 06:10: Okay. I'll think about that. Honestly I don't want to be the person who demotes three colleagues in their second month.

**Oren Ibarra** 06:17: I'd be fine being a member.

**Greta Laurent** 06:19: You say that now.

## 08:40 Slots and the stuck pipeline

**Oren Ibarra** 08:40: Okay the third thing is the one I'm actually worried about. There's a, I made a second pipeline, a test, on the same Postgres, and then I deleted the test in the UI, and then Greta said the database disk was growing?

**Greta Laurent** 08:55: Yeah. I got an alert at like two in the morning that the taproom db was at eighty percent and it's normally at thirty. I looked and there's a replication slot just sitting there with a huge, huge lag.

**Sunil Menon** 09:08: Right. So when you delete a pipeline in the UI we try to drop the slot, but if the source wasn't reachable at that moment, or the user the pipeline connects as doesn't have permission to drop it, we leave it and we, we tell you. Did you get an email?

**Oren Ibarra** 09:25: I don't think so. I get a lot of email.

**Sunil Menon** 09:28: It might be in a notification you didn't look at. Dan, do we send that to the pipeline creator or the owners?

**Dan Whitcombe** 09:34: I, uh. I don't know, honestly. I'd guess the creator.

**Sunil Menon** 09:38: I'll find out. Anyway, you can drop the slot yourself, it's a one-liner, I'll put it in the chat. Do it from the database side, make sure the name is the one with the test pipeline's id in it and not the real one.

**Greta Laurent** 09:50: I already dropped it. Wednesday. I just wanted to know why.

**Sunil Menon** 09:55: Oh, fine. Good. Well, now you know. Brace for the next question: is the real pipeline's slot healthy?

**Greta Laurent** 10:03: It's, um, it's fine, it's low. It reads down to about a second.

**Oren Ibarra** 10:08: Wait, how do you see that?

**Greta Laurent** 10:10: There's a lag graph on the pipeline page. You've not been looking at the lag graph?

**Oren Ibarra** 10:15: I've been looking at the, the row counts.

**Greta Laurent** 10:18: Row counts don't tell you anything!

**Sunil Menon** 10:21: [laughs] They tell you something. It's a different something. Let me show, I'll, I'll share. Okay, here's a pipeline, this is a demo one, lag is the top chart. If that's flat and low, you're fine. If it's climbing, something downstream is slow or something upstream stopped.

## 14:20 Maintenance windows and the Monday thing

**Qing Calloway** 14:20: Can I ask about maintenance windows? Because I got a message from somebody in the packaging line that data was late on a Tuesday, and I think it was you doing something.

**Sunil Menon** 14:32: When was it, do you remember?

**Qing Calloway** 14:34: Early. Like six in the morning UK. We're in Leeds so UK.

**Greta Laurent** 14:40: Oh, that's the window. I never set it. It's on whatever the default is.

**Sunil Menon** 14:45: The default is Tuesday, about four to six, UTC, for the region. So in Frankfurt that's a bit before your morning. Pipelines pause a few minutes, tops, and catch up. If the packaging line is time critical you can move it, or you can say never during the line's shift.

**Qing Calloway** 15:03: It's not time critical. It's just somebody noticing. I'll tell them it's Tuesday.

**Sunil Menon** 15:09: Maybe don't tell them, maybe just move it to Sunday night and then it's nobody's problem.

**Qing Calloway** 15:13: Sunday night is when the, hm. Sunday night is when we run the stock count.

**Greta Laurent** 15:17: We run the stock count on a Sunday?

**Qing Calloway** 15:19: Since June.

**Greta Laurent** 15:20: Nobody tells me anything.

**Dan Whitcombe** 15:23: This is the most, um, honest onboarding call I've had all year, I'm just going to say.

## 22:00 Warehouse side

**Oren Ibarra** 22:00: The other thing, and this is not a Kelpwire thing probably, but the orders table arrives in the warehouse with a column called, um, `_kw_deleted` or something?

**Sunil Menon** 22:11: `_kw_deleted`, yeah. That's the soft delete marker. When a row's deleted at the source we don't remove it from the destination, we flag it, because, well you chose that. There's an option for hard deletes.

**Oren Ibarra** 22:24: I didn't choose. I accepted the defaults.

**Sunil Menon** 22:27: That's choosing. [laughs] But yeah you can flip it. It only affects new events though. The old ones stay flagged.

**Oren Ibarra** 22:35: Okay. Do I need to resnapshot?

**Sunil Menon** 22:38: If you want the history to match, yes, and a resnapshot's a, a full read of the table, which counts as processed GB. Your taproom table is small. It's, what, two gig?

**Oren Ibarra** 22:48: Closer to six. The loyalty cards.

**Sunil Menon** 22:51: Six is fine. You're at, um, what are you at on the plan, you've got room.

**Dan Whitcombe** 22:57: They're at about eighteen percent of the commit, we were looking before the call.

**Qing Calloway** 23:01: Is that low? Should we be using more?

**Dan Whitcombe** 23:04: No. No no. It's, it's whatever you need. Honestly I'd rather you were happy at eighteen than miserable at ninety.

**Qing Calloway** 23:12: Because the thing is, I think next year we might bring the brewing side over, the actual fermentation sensors, but I haven't, nobody's said yes to that, I just said it in a meeting once.

**Dan Whitcombe** 23:23: Sure. Say it in as many meetings as you like.

## 31:40 What's left

**Sunil Menon** 31:40: So to sum, and I don't like summing, but. Dublin copy of taproom, keys owned by Greta, roles maybe, lag graph in somebody's browser tab, and a maintenance window that nobody's decided on.

**Greta Laurent** 31:55: I'll put the window in the ticket for the platform team. If we have a ticket.

**Oren Ibarra** 31:59: We have a board. It's not really a board.

**Sunil Menon** 32:03: I'll send the checklist anyway. It's got a lot of boxes and you can ignore most of them.

**Qing Calloway** 32:08: Please do. And Sunil, if you ever want to come to Leeds, the gooseberry thing should be ready in October. Or it'll have been poured down the drain.

**Sunil Menon** 32:17: I'm putting it in the calendar. Both outcomes.

**Greta Laurent** 32:21: Thanks both. Bye.

**Oren Ibarra** 32:22: Bye. Sorry about the key.

**Dan Whitcombe** 32:25: It happens to all of us. Not me, I'm perfect. [laughs] Bye.
