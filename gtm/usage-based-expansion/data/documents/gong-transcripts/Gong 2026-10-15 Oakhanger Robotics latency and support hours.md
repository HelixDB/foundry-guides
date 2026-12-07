# Oakhanger Robotics / Kelpwire: latency and support hours

Gong call 8839155509231 | 15 Oct 2026, 02:30 UTC | 13 min | Host: Priyanka Sood
Kelpwire: Priyanka Sood <priyanka.sood@kelpwire.example>, Aoife Geraghty <aoife.geraghty@kelpwire.example>
Oakhanger Robotics: Mei Tan <mei.tan@oakhangerrobotics.example>, Saoirse Delacroix <saoirse.delacroix@oakhangerrobotics.example>

## Call brief

Priyanka and Aoife spoke with Mei and Saoirse from Oakhanger Robotics about pipeline latency and support response times for their Singapore team. Topics included lag, destination region, maintenance windows and ticket handling. Next steps: Aoife to look into the lag metrics; Priyanka to follow up on support hours.

## 00:00 Hello

**Priyanka Sood** 00:03: Morning Mei, morning Saoirse. Or good evening, I never know which one for you.

**Mei Tan** 00:09: It's half past ten in the morning. We're fine. We're in the office, it's raining outside, it has been raining for three days. Saoirse is wearing a coat indoors.

**Saoirse Delacroix** 00:19: The air conditioning is set to arctic. Nobody has the key to the box.

**Aoife Geraghty** 00:24: We've got the same thing in the Singapore office. The thermostat is in a locked cupboard and the cupboard key is with a man called Mr Lim.

**Mei Tan** 00:33: Every office has a Mr Lim.

**Priyanka Sood** 00:36: Right, before we get lost in the weather. Mei, you wrote to me about lag. Tell me what you're seeing.

## 00:45 The lag

**Mei Tan** 00:45: So the robots stream telemetry into Postgres, in Singapore, and the pipeline copies to our warehouse. And the lag is fine most of the day. It's two seconds, three. But from about, Saoirse what time?

**Saoirse Delacroix** 01:02: Starting at four in the afternoon. Our time. And it stays up until about seven.

**Mei Tan** 01:08: It goes to forty seconds. Sometimes ninety. And the analytics team have a dashboard that is supposed to be near real time for the fleet, and they ring me.

**Aoife Geraghty** 01:20: Four to seven local is eight to eleven UTC. Which is, hm. What's happening at your end at four?

**Saoirse Delacroix** 01:28: The robots come back. The day shift, they come off the floor and they upload their logs. Everything at once. It's a big spike. And there's a charging window.

**Aoife Geraghty** 01:40: So there's more data at that time. Not a fault.

**Saoirse Delacroix** 01:43: It's more data, yes. But it's not, I mean, the lag isn't proportional.

**Aoife Geraghty** 01:48: Where's the warehouse?

**Mei Tan** 01:50: US West.

**Aoife Geraghty** 01:52: So the pipeline's in Singapore, and it writes across the Pacific into Oregon.

**Mei Tan** 01:57: Yes. Is that the problem?

**Aoife Geraghty** 01:59: It might be part. When the spike hits, the pipeline batches. Each batch has a round trip to the warehouse stage, a hundred and seventy milliseconds or so, and the batch sizes shrink under load, at least on the older setting, so you get more round trips. It's a theory. I'd want to see the metrics to say.

**Priyanka Sood** 02:20: Can you tell them what the options are, Aoife.

**Aoife Geraghty** 02:23: One, move the pipeline to US West, so it sits next to the warehouse, and the Postgres read crosses the Pacific instead. That's usually worse, because the source read is chatty. Two, raise the batch size. There's a setting. Three, add a second pipeline for the busy tables, so they run in parallel.

**Mei Tan** 02:45: The third one costs more.

**Aoife Geraghty** 02:47: It would, if the second pipeline carries data that's also in the first. Not if you split the tables, then each is counted once.

**Mei Tan** 02:55: Splitting the tables. We have four hundred tables.

**Aoife Geraghty** 02:58: Four hundred. Ah.

**Saoirse Delacroix** 03:00: It's three tables that matter. The rest are small.

**Mei Tan** 03:03: Saoirse knows.

**Saoirse Delacroix** 03:04: The telemetry, the charging logs and the fault events.

## 05:00 Time zones

**Priyanka Sood** 05:00: Mei, can I raise another thing from your email? You said support response times.

**Mei Tan** 05:08: Yes. We opened a ticket on a Tuesday. At about nine in the morning our time. And the first reply came at, Saoirse?

**Saoirse Delacroix** 05:17: Four in the afternoon. Singapore. And it asked us a question.

**Mei Tan** 05:22: A question we'd already answered in the ticket.

**Saoirse Delacroix** 05:25: Which means that a fix that should have taken a day took three.

**Aoife Geraghty** 05:30: I read the ticket. I'm sorry. Our support team is mostly in Dublin, and some in the US. In the APAC morning, there's a gap. We have people on a late shift in Dublin who cover, but it's thin, and Tier 1 doesn't always read the whole history.

**Mei Tan** 05:50: It's not the people. They're perfectly nice.

**Aoife Geraghty** 05:53: It's the shape. I'm going to say what I'd like to do, and I can't promise any of it. One, for your account I can be named on the tickets so that I see them as they arrive, and I'm awake for them.

**Saoirse Delacroix** 06:08: Awake when? What are your hours?

**Aoife Geraghty** 06:10: Eight thirty to six, Singapore. And I check at night sometimes. It's a bad habit.

**Priyanka Sood** 06:18: Don't promise nights, Aoife.

**Aoife Geraghty** 06:20: I'm not promising nights.

**Mei Tan** 06:22: We'd be happy with eight thirty to six.

**Priyanka Sood** 06:25: Two, I'm going to ask whether we can get an APAC support engineer, not a CSM, an actual engineer, or at least a named follow-the-sun hand-off. I don't know where that stands. I'll ask Ravi.

**Mei Tan** 06:38: When would we hear?

**Priyanka Sood** 06:40: I'd say two weeks for an answer. I won't say a date for the thing itself.

**Mei Tan** 06:46: Okay.

## 08:30 Maintenance windows

**Saoirse Delacroix** 08:30: While we're on time zones. Maintenance windows. The default is a Tuesday at four UTC.

**Aoife Geraghty** 08:38: Four to six UTC, yes.

**Saoirse Delacroix** 08:40: That is noon in Singapore. It's lunch. Everyone is at the canteen and the dashboards are being looked at by people who are not paying attention. It's not a problem, but I'd change it.

**Aoife Geraghty** 08:52: You can set the window per region. The region's time zone, not UTC, if you choose that. Let me see if I can find where.

**Saoirse Delacroix** 09:01: I changed it last year. It went back.

**Aoife Geraghty** 09:04: It went back?

**Saoirse Delacroix** 09:05: I changed it for one pipeline. The next pipeline I created had the default.

**Aoife Geraghty** 09:10: Ah. That's right. The setting is per pipeline. There's no workspace default. People ask for that.

**Saoirse Delacroix** 09:17: I'd like that.

**Aoife Geraghty** 09:18: I'd like that too. I'll add your vote.

**Priyanka Sood** 09:22: We put votes in a spreadsheet. They're real, I promise. I've seen the spreadsheet.

**Mei Tan** 09:30: [laughs] Is the spreadsheet big?

**Priyanka Sood** 09:32: It's longer than your four hundred tables.

## 11:00 Lag follow-up

**Aoife Geraghty** 11:00: Back to the lag. Can I look at it with Saoirse? Not now. I'd pull the lag metrics for the three pipelines and the batch size history. It might be something simple, or it could be your network.

**Saoirse Delacroix** 11:12: Our network is fine.

**Mei Tan** 11:14: Saoirse.

**Saoirse Delacroix** 11:15: It's, our office network is fine. The robots' network is not fine. But the robots' network isn't involved.

**Aoife Geraghty** 11:23: Is the Postgres on the robots' network?

**Saoirse Delacroix** 11:26: No. Well. Yes. Partly. The Postgres is in the cloud, and the robots reach it over a VPN.

**Aoife Geraghty** 11:34: Is the pipeline reading from the same Postgres, over the same VPN?

**Saoirse Delacroix** 11:38: No. Private networking. A direct link.

**Aoife Geraghty** 11:42: Then the robots' VPN isn't in the path. Okay. Then it is probably the batches. Let me look. I'll message you tomorrow, which is, for me, today.

**Saoirse Delacroix** 11:55: It's already tomorrow here.

**Aoife Geraghty** 11:57: It is. Time zones.

**Mei Tan** 12:00: This is why we have the problem.

**Priyanka Sood** 12:03: [laughs] That's the summary of the call.

**Mei Tan** 12:06: Thank you. I have to go to a thing about a gripper. Saoirse, stay for any more questions.

**Saoirse Delacroix** 12:12: I have none. I'll see you at the thing about the gripper.

**Mei Tan** 12:15: Bye all.

**Priyanka Sood** 12:17: Bye. Thanks both.
