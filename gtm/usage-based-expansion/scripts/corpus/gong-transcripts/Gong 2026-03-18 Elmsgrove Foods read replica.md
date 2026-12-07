# Elmsgrove Foods / Kelpwire: read replica question

Gong call 8839087705512 | 18 Mar 2026, 15:00 UTC | 3 min | Host: Dan Whitcombe
Kelpwire: Dan Whitcombe <dan.whitcombe@kelpwire.example>, Sunil Menon <sunil.menon@kelpwire.example>
Elmsgrove Foods: Saoirse Teixeira <saoirse.teixeira@elmsgrovefoods.example>, Diego Yilmaz <diego.yilmaz@elmsgrovefoods.example>

## Call brief

Dan and Sunil spoke with Saoirse and Diego from Elmsgrove Foods about connecting a Postgres read replica as a pipeline source. Topics included replica configuration and Postgres version. Next steps: Sunil to send documentation on replica sources; Saoirse to confirm the Postgres version.

## 00:00 Start

**Dan Whitcombe** 00:03: Saoirse, hi. Diego. I'll be quick, Sunil's here for the real answers.

**Saoirse Teixeira** 00:09: Hi. Thank you. Quick, because I might get pulled. There's a fire drill at three. A real one. They said it's real, they've said that before.

**Sunil Menon** 00:18: Okay. So the question in your email was, can you point a pipeline at the read replica instead of the primary. Because the primary's busy.

**Saoirse Teixeira** 00:26: Right. Diego's team doesn't want us on the primary. We've got it at, what is it, seventy percent CPU in the mornings, and anything extra is a, a thing.

**Diego Yilmaz** 00:36: It's a political thing as much as a CPU thing.

## 00:40 The answer

**Sunil Menon** 00:40: Okay. So I'll give you the short version and you'll hate it. Logical replication, which is what we use for change data, on Postgres works on the primary. A read replica is a physical standby. Until Postgres sixteen you can't create a logical slot on a standby at all. On sixteen and up you can, with some conditions.

**Saoirse Teixeira** 00:58: We're on, um. Fifteen. I think. Diego?

**Diego Yilmaz** 01:01: Fifteen point four.

**Sunil Menon** 01:03: Then no. Not on fifteen. The replica can't host the slot.

**Saoirse Teixeira** 01:08: So the answer is no.

**Sunil Menon** 01:09: For the stream, yes, the answer is no. What you can do is the initial snapshot from the replica. The big table read, which is the heavy part. That we can point at the replica. The ongoing stream still has to come from the primary, but the stream is light. It's a few percent of the load, usually.

**Diego Yilmaz** 01:30: How light. Because "a few percent" on seventy.

**Sunil Menon** 01:34: It's the decoding of the WAL, one walsender process, it's basically one core, a fraction of one core, for most workloads. I'd want to see your write volume. What is it, writes a second?

**Diego Yilmaz** 01:46: I don't, I'd have to look.

**Saoirse Teixeira** 01:48: Can I, sorry, can I step out for, they're calling the, I think this is the drill. I think that's the drill. Hang on. [inaudible]

**Dan Whitcombe** 02:00: Of course. Go.

**Saoirse Teixeira** 02:02: I'm so sorry. Diego, can you stay?

**Diego Yilmaz** 02:04: I've got to go as well, it's the whole floor. Is it okay if we, if we finish by email? Sunil, you'll send the thing?

**Sunil Menon** 02:12: I'll send the replica doc and a query to measure your write rate. Run it for a day, send me the number.

**Diego Yilmaz** 02:20: Will do. Sorry. Sorry.

**Dan Whitcombe** 02:22: No no. Stay safe. Don't get stuck in the lift.

**Diego Yilmaz** 02:25: Ha. Bye.
