# Eskerby Games / Kelpwire: alerts

Gong call 8839142276013 | 30 Sep 2026, 11:30 UTC | 11 min | Host: Hannah Brandt
Kelpwire: Hannah Brandt <hannah.brandt@kelpwire.example>, Marcus Oyelaran <marcus.oyelaran@kelpwire.example>
Eskerby Games: Abena Alvarado <abena.alvarado@eskerbygames.example>, Lars Achterberg <lars.achterberg@eskerbygames.example>

## Call brief

Hannah and Marcus spoke with Abena and Lars from Eskerby Games about the alerts their team receives from Kelpwire. Topics included alert thresholds, routing to Slack, and upcoming alert improvements. Next steps: Hannah to review the alert configuration with Lars.

## 00:00 Start

**Hannah Brandt** 00:03: Morning Abena, morning Lars. Marcus is on too, he's, he wanted to listen.

**Marcus Oyelaran** 00:08: Morning. I'm only here as the person who can be blamed.

**Abena Alvarado** 00:12: Hello. Lars asked for this call, so, Lars.

**Lars Achterberg** 00:16: Yes. Hello. I want to say something and I'm going to say it badly.

**Hannah Brandt** 00:20: That's okay.

**Lars Achterberg** 00:21: Your alerts are noise. I don't mean they're wrong. I mean we've got so many that when a real one comes we don't see it. I counted last week. Three hundred and forty. From you. In Slack. In a week.

**Hannah Brandt** 00:36: Three hundred and forty in a week. Okay.

**Lars Achterberg** 00:38: I put a, I made a spreadsheet.

**Abena Alvarado** 00:40: He made a spreadsheet.

**Lars Achterberg** 00:42: It's a good spreadsheet.

## 00:50 The spreadsheet

**Hannah Brandt** 00:50: I'd love to see the spreadsheet. Can you share it?

**Lars Achterberg** 00:54: I'll put it in the chat. Hang on. Where's the chat. It's under the, there. Sent.

**Hannah Brandt** 01:01: Got it. Opening. Oh, this is detailed. You've got columns by type.

**Lars Achterberg** 01:08: Lag over threshold, that's two hundred and ten. Lag recovered, that's another eighty or so, because every lag alert has a recovered one. Schema change, nine. Pipeline paused, which we did on purpose, six. Maintenance window starting, maintenance window ended, thirty. Rest is odd.

**Hannah Brandt** 01:30: The lag ones, what's the threshold on them?

**Lars Achterberg** 01:33: Thirty seconds.

**Hannah Brandt** 01:35: On everything?

**Lars Achterberg** 01:36: On every pipeline. Someone set it. Probably me. In 2024.

**Abena Alvarado** 01:42: It was you.

**Lars Achterberg** 01:43: It was probably me.

**Hannah Brandt** 01:46: And what's the normal lag on those pipelines? Like on a normal day.

**Lars Achterberg** 01:51: The game events one is about, um, eight seconds. But it spikes when a patch goes out and a million players log in at once. Then it's a minute, two minutes. Then it recovers.

**Hannah Brandt** 02:03: So that's most of the two hundred and ten.

**Lars Achterberg** 02:06: It's all of them. It's patch day, and it's the Friday free weekend, and it's the, there's a Tuesday thing as well.

**Hannah Brandt** 02:14: Right. So the alert is right, in the sense that the lag was over thirty seconds.

**Lars Achterberg** 02:19: The alert is right and useless.

## 02:30 What can be done

**Hannah Brandt** 02:30: There are a few things. I'll give you the list and you tell me which ones you'd hate. One. Raise the threshold on the game events pipeline, to five minutes, say. Two. Make the alert need the lag to be over for a while, a duration, ten minutes, before it fires. Three. Turn off the recovered messages.

**Lars Achterberg** 02:55: You can turn off recovered?

**Hannah Brandt** 02:57: There's a checkbox. On the alert rule. "Notify on recovery."

**Lars Achterberg** 03:02: There's a checkbox.

**Hannah Brandt** 03:03: There's a checkbox.

**Lars Achterberg** 03:05: Eighty alerts. A checkbox. [laughs] Okay.

**Abena Alvarado** 03:09: You see why I told him to call you.

**Lars Achterberg** 03:12: I didn't ask her, I never asked her to call.

**Abena Alvarado** 03:14: I'm sorry, I'm being unfair.

**Hannah Brandt** 03:17: It's a common one, honestly. When people set up alerts the default is "notify me about everything," and it's sensible when you have two pipelines. At twenty it isn't.

**Lars Achterberg** 03:28: We have thirty-one.

**Hannah Brandt** 03:30: Thirty-one. Right.

**Marcus Oyelaran** 03:32: Can I ask whether the other pipelines are noisy as well, or is it only the game events one?

**Lars Achterberg** 03:39: It's the game events one and the billing one. The billing one is noisy because it's a different problem, it's, the billing system does a big end of day thing and holds a transaction, so the lag sits at forty seconds for ten minutes.

**Marcus Oyelaran** 03:55: Same fix, then. A duration.

**Lars Achterberg** 03:57: Probably. But the thing is, if I put a duration, I'll miss a real problem for ten minutes.

**Hannah Brandt** 04:03: Yes. That's the trade-off. Though I'd say for the real problem, the one that's not a spike, you don't care about the first ten minutes. You care about lag that has been climbing for half an hour. You can have a second rule, a "climbing" rule, which fires on the slope.

**Lars Achterberg** 04:20: A slope.

**Hannah Brandt** 04:21: It's, the lag has increased every minute for fifteen minutes. It's in the advanced section.

**Lars Achterberg** 04:28: I didn't know about the advanced section.

**Hannah Brandt** 04:30: It's a tab. It's called "advanced." [laughs] It's not hidden, it's just not interesting-looking.

## 06:00 Routing

**Abena Alvarado** 06:00: Can I ask about where they go? Because right now it's one Slack channel, and everyone's in it. Platform, data, the game servers people, some product managers.

**Hannah Brandt** 06:11: That's the second thing, really. Alerts have a severity. Info, warning, critical. You can route by severity. Critical to a pager, or a channel with just the on-call, warning to a channel people can mute, info to a channel nobody reads, or nowhere.

**Abena Alvarado** 06:28: Is info anything useful?

**Hannah Brandt** 06:30: Maintenance windows, mostly. Pipeline paused by a person. Things that you'd want in a log, not in your face.

**Lars Achterberg** 06:40: Sure. Honestly I'd turn the maintenance window ones off. We know it's Tuesday.

**Hannah Brandt** 06:46: You can. There's a setting.

**Lars Achterberg** 06:48: Of course there's a setting.

**Marcus Oyelaran** 06:50: [laughs]

**Lars Achterberg** 06:51: I'm not being rude. I'm just, it's, we pay for this, and the default experience is a firehose and the fix is eleven settings.

**Hannah Brandt** 07:00: I think that's fair. I'll pass it on. I do mean pass it on. I'll write it up with your numbers, Lars, three hundred and forty, and the spreadsheet if you're okay with it.

**Lars Achterberg** 07:12: Fine. Strip the names.

**Hannah Brandt** 07:14: There aren't any names.

**Lars Achterberg** 07:15: There's my name on the tab.

**Hannah Brandt** 07:17: I'll strip your name.

## 09:00 Grouping

**Marcus Oyelaran** 09:00: Hannah mentioned grouping to somebody else the other day. Is that something we can say.

**Hannah Brandt** 09:05: I can say what's public. We're working on grouping similar alerts into one thread. It's on the roadmap. I don't have a date. I'd be guessing.

**Lars Achterberg** 09:15: Guess.

**Hannah Brandt** 09:16: Next year.

**Lars Achterberg** 09:17: That's not a guess, that's a calendar.

**Hannah Brandt** 09:19: I know. [laughs] It's the answer I've got.

**Abena Alvarado** 09:23: In the meantime, can you sit with Lars for an hour and fix the rules? Not forever. An hour.

**Hannah Brandt** 09:30: Yes. Absolutely. When?

**Lars Achterberg** 09:32: I'm out next week. Back the Monday after. I'm at a wedding.

**Hannah Brandt** 09:37: Whose?

**Lars Achterberg** 09:38: My sister's. In Gothenburg. I'm giving a speech and I haven't written it.

**Hannah Brandt** 09:44: Oh no.

**Lars Achterberg** 09:45: It's fine. I'll write it on the plane. It's going to be mostly about alerts.

**Abena Alvarado** 09:50: [laughs] Please don't.

**Hannah Brandt** 09:52: I'll send a few slots for the week after.

**Lars Achterberg** 09:55: Okay. Thanks. Sorry for the tone.

**Hannah Brandt** 09:58: No, it's good. It's more useful than "everything's fine." Everything's never fine.

**Lars Achterberg** 10:04: No.

**Abena Alvarado** 10:05: Thanks Hannah. Bye Marcus.

**Marcus Oyelaran** 10:07: Bye. Good luck with the speech.
