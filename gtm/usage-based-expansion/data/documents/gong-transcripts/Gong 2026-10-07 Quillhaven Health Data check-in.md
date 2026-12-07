# Quillhaven Health Data / Kelpwire: check-in

Gong call 8839927714402 | 7 Oct 2026, 16:00 UTC | 5 min | Host: Marcus Oyelaran
Kelpwire: Marcus Oyelaran <marcus.oyelaran@kelpwire.example>, Sunil Menon <sunil.menon@kelpwire.example>
Quillhaven Health Data: Ngozi Adeyemi <ngozi.adeyemi@quillhavenhealth.example>, Callum Reid <callum.reid@quillhavenhealth.example>

## Call brief

Marcus and Sunil checked in with Ngozi and Callum. Topics included the September incident, WAL disk warnings, usage trends and team changes. Next steps: Marcus to send the post-incident summary; Sunil to review alert thresholds.

## 00:00 Getting started

**Marcus Oyelaran** 00:04: Hey Ngozi, hey Callum. Good to see you. Sunil's joining, he's, there he is.

**Sunil Menon** 00:10: Hey all. Sorry, I was on mute talking to nobody.

**Ngozi Adeyemi** 00:14: That's most of my day too.

## 00:19 The September incident

**Sunil Menon** 00:19: So I wanted to start with the incident, because I know that wasn't a good day for you. The WAL disk filled on your primary, the slot got invalidated, three hours of lag on claims.

**Callum Reid** 00:35: Yeah. Our disk, to be fair. Our alert was set at ninety five which is, you know, you find out when it's over.

**Sunil Menon** 00:44: We've shipped a warning now that fires a lot earlier, on our side. It's on by default for new pipelines, and I think you've got it on.

**Callum Reid** 00:55: I turned it on. It's already told me off twice.

**Ngozi Adeyemi** 01:00: Our compliance lead wants a written summary. Can you send that?

**Marcus Oyelaran** 01:06: Yep. Will do.

## 01:09 Alert thresholds

**Sunil Menon** 01:09: On the thresholds, you've got it at seventy now, right Callum, seventy percent of the disk?

**Callum Reid** 01:19: Seventy warns, eighty five pages. I went back and forth on it. Seventy's already gone off twice because of a vacuum job.

**Sunil Menon** 01:31: Is that vacuum on a schedule? You could mute it for that window.

**Callum Reid** 01:36: I could. I also don't trust myself to unmute it.

**Sunil Menon** 01:40: [laughs] Yeah, it does auto-expire if you set it that way. I'll send you the, there's a setting. Let me look at your thresholds across all of them, because I think imaging is still on the old default.

**Callum Reid** 01:56: It is. I looked. Imaging is its own world, they have their own DBA and he doesn't take calls.

**Ngozi Adeyemi** 02:05: He takes my calls.

**Callum Reid** 02:08: He takes Ngozi's calls.

## 02:12 Usage

**Marcus Oyelaran** 02:12: On usage you've climbed pretty steadily, you're around ninety percent of your allowance now and no overage yet. That imaging team's come on a lot.

**Callum Reid** 02:25: Clinical analytics too. It's not a spike, it's just more people doing more things.

**Ngozi Adeyemi** 02:33: We know we'll be over at some point. I'd like to see the number before that happens and not after. Not urgent today.

## 02:43 Imaging pipelines

**Sunil Menon** 02:43: Is imaging metadata only, or are you pushing anything bigger through there?

**Callum Reid** 02:50: Metadata only. If they tried to push the images we'd have a much shorter conversation. It's, um, DICOM headers basically, and there's a lot of them.

**Sunil Menon** 03:04: Got it. And de-identification happens before us?

**Callum Reid** 03:08: Before you. Compliance would have my head. It's a step in the source view.

**Ngozi Adeyemi** 03:14: Put that in writing somewhere for me, Callum, she'll ask.

**Callum Reid** 03:21: It's in the runbook.

**Ngozi Adeyemi** 03:23: She'll ask anyway.

## 03:27 People

**Ngozi Adeyemi** 03:27: Sofia's running the Berlin team now by the way, Sofia Lindgren. You've probably seen her in there. They're still on spreadsheets for half of it, it's quite something.

**Sunil Menon** 03:41: Oh nice. Do they need anything from us?

**Ngozi Adeyemi** 03:46: Not yet. I'll tell you.

## 03:48 Wrap up

**Marcus Oyelaran** 03:48: Okay, summary from me, thresholds from Sunil.

**Callum Reid** 03:52: Thanks. And don't send me any more warnings.

**Sunil Menon** 03:58: [laughs] No promises.
