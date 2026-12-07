# Ostlers Cold Chain / Kelpwire: usage review

Gong call 8839114450921 | 6 Oct 2026, 13:30 UTC | 7 min | Host: Elif Demir
Kelpwire: Elif Demir <elif.demir@kelpwire.example>, Hannah Brandt <hannah.brandt@kelpwire.example>
Ostlers Cold Chain: Bram Visser <bram.visser@ostlerscoldchain.example>, Kavita Rao <kavita.rao@ostlerscoldchain.example>

## Call brief

Elif and Hannah reviewed usage with Bram and Kavita. Topics included sensor data pipelines, route planning data, connector versions and a question on invoices. Next steps: Hannah to confirm the connector upgrade path; Bram to send PO details.

## 00:00 Getting started

**Elif Demir** 00:05: Hi Bram, hi Kavita. Am I, is the audio okay? I'm on the train wifi so, sorry.

**Bram Visser** 00:13: You are fine. A little bit robot, but fine.

**Hannah Brandt** 00:19: Hi all. Bram how's Rotterdam, is it still raining?

**Bram Visser** 00:25: It is always raining. It is the Netherlands.

**Kavita Rao** 00:30: Morning. I have a hard stop at quarter to because we have a cutover review, just so you know.

**Elif Demir** 00:40: No problem, we'll be quick.

## 00:44 Sensor pipelines

**Hannah Brandt** 00:44: So on the sensor data side, um, you had those two pipelines that were sitting on the old connector version. Did those get moved?

**Kavita Rao** 00:54: One of them. The temperature one yes. The door events one no because it has, it has a custom transform and nobody wants to touch it.

**Hannah Brandt** 01:05: Who wrote it?

**Kavita Rao** 01:07: A contractor who is now, I think, in Portugal.

**Hannah Brandt** 01:12: [laughs] Okay. So the old version's supported until end of Q1, so you've got time, but I'd do it before, um, before peak next year rather than after.

**Kavita Rao** 01:24: Yeah. I've written it down.

## 01:28 Route planning data

**Bram Visser** 01:28: Route planning team asked me if they can get the events into their own warehouse, not the shared one. Is that another, is that a new destination, does that cost more?

**Hannah Brandt** 01:43: Destinations don't cost anything on their own, you pay for the GB. So if it's the same data going to two places it's counted once per pipeline, so two pipelines, twice.

**Bram Visser** 01:58: So it costs more.

**Hannah Brandt** 02:00: So it costs more, yes. [laughs] If they really want it. Otherwise they could read from the shared one with a view.

**Bram Visser** 02:10: I will tell them a view.

## 02:14 Door events

**Hannah Brandt** 02:14: Sorry, back on the door events thing for one second, can you send me the transform? Not to fix it, just so someone here's seen it before it, before it surprises us.

**Kavita Rao** 02:28: It's about four hundred lines of, um, of hope. I can send it.

**Hannah Brandt** 02:34: [laughs] That's fine. What does it do?

**Kavita Rao** 02:37: It decides if a door was really open. The sensors bounce, so it debounces, and then there's a rule for the Venlo depot because their sensors are in upside down.

**Bram Visser** 02:51: They are not upside down. They are mounted differently.

**Kavita Rao** 02:56: They're upside down, Bram.

**Hannah Brandt** 03:01: Okay, I'd love to meet the person who has to migrate that.

**Kavita Rao** 03:06: It's me. It will be me.

## 03:09 Alerts

**Hannah Brandt** 03:09: The lag alert on the temperature pipeline fired a few times last week, is that, did you see those?

**Kavita Rao** 03:18: I saw them. It's fine, that's when the depot wifi goes. Then everything comes in together.

**Hannah Brandt** 03:27: You could raise the threshold on that one, it'd be less noisy.

**Kavita Rao** 03:33: I prefer noise. The food people get very upset if a freezer goes warm and nobody knows.

**Bram Visser** 03:41: Very upset. There are auditors. There is a man who comes with a thermometer.

## 03:49 The numbers

**Elif Demir** 03:49: So I've got Ostlers Cold Chain up on my usage report and you've gone way up, like over your allowance. What's going on there, is that the new depots?

**Kavita Rao** 04:01: Oh no no, that's the broker migration, the backfill. It's finished on the sixth of November and then we drop back to about forty percent. So don't read anything into it.

**Elif Demir** 04:16: Oh. Okay. So it's not, so that's not sort of the new normal.

**Kavita Rao** 04:23: No. God no. It's one job. It's seven years of consignment history, we are replaying it. Once it's done it's done.

**Bram Visser** 04:32: And I would like to not pay the overage for it but I understand that is not a conversation.

**Elif Demir** 04:41: [laughs] I can, um, I can look at what's possible but yeah, it's metered.

**Bram Visser** 04:48: Yes. I read the contract. Unfortunately.

## 04:52 Invoices

**Bram Visser** 04:52: Small one. Your invoices go to the old finance address. Marieke left in the summer. Can you change it to the AP inbox?

**Elif Demir** 05:02: Yeah, send me the address. Do you need a PO on them now?

**Bram Visser** 05:08: From January yes. I'll send the PO details.

**Elif Demir** 05:12: Perfect.

## 05:14 Connector upgrade path

**Kavita Rao** 05:14: Before I go, the upgrade path for the Kafka connector, is it in place or do we need to redeploy?

**Hannah Brandt** 05:24: I think in place but it resets the consumer offset if you, um, I want to check. Let me confirm that in writing, I don't want to tell you the wrong thing.

**Kavita Rao** 05:37: Thank you. Okay I have to go to my cutover. Bye.

## 05:42 Wrap up

**Elif Demir** 05:42: I think that's everything from me. Bram anything else?

**Bram Visser** 05:48: No. Good. Enjoy your train.

**Hannah Brandt** 05:52: Bye Bram.
