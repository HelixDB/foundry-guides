# Harlowe Broadcasting / Kelpwire: Iceberg destination

Gong call 8839152208746 | 22 Oct 2026, 15:00 UTC | 26 min | Host: Marcus Oyelaran
Kelpwire: Marcus Oyelaran <marcus.oyelaran@kelpwire.example>, Aoife Geraghty <aoife.geraghty@kelpwire.example>, Keiko Aldana <keiko.aldana@kelpwire.example>
Harlowe Broadcasting: Malik Castano <malik.castano@harlowebroadcasting.example>, Wen Brandvold <wen.brandvold@harlowebroadcasting.example>, Emil Hellstrom <emil.hellstrom@harlowebroadcasting.example>

## Call brief

Marcus, Aoife and Keiko spoke with Malik, Wen and Emil from Harlowe Broadcasting about changing one pipeline's destination to Iceberg. Topics included catalogs, compaction, partitioning and cutover. Next steps: Keiko to send the Iceberg destination setup guide; Harlowe to confirm the catalog choice.

## 00:00 Opening

**Marcus Oyelaran** 00:04: Hi all. Malik, Wen, Emil. We've got Keiko on from support engineering today, she's done a few of these.

**Keiko Aldana** 00:11: Hi. Four, I think. Four Iceberg ones. Hello.

**Malik Castano** 00:15: Hi. Thank you for the time. Emil's going to listen in, he's not going to say much.

**Emil Hellstrom** 00:20: I'll say a bit. I've got opinions and I'm trying to keep them in.

**Wen Brandvold** 00:25: He won't.

**Emil Hellstrom** 00:26: I won't.

**Marcus Oyelaran** 00:28: Wen, is that a, is that a cat?

**Wen Brandvold** 00:31: That's Biscuit. She sits on the keyboard when the call's on. She can tell. Biscuit, off. Off. Sorry. She's on the desk now. She's looking at me.

**Aoife Geraghty** 00:42: Hello Biscuit.

**Malik Castano** 00:45: Okay. Should I explain what we've got?

## 00:50 What they have

**Malik Castano** 00:50: So at the moment, the video events pipeline, playback events, writes into our warehouse stage. It lands as Parquet in S3, partitioned by day, and a job picks it up and loads the warehouse tables. We built that two years ago.

**Wen Brandvold** 01:10: And the problem is the job. It's a nightly thing, it's got retries, it fails. We've got maybe two failed days a month and someone has to rerun.

**Malik Castano** 01:20: And the second problem is that the data science side wants to query it directly, and they can't, because the Parquet is in your layout and nobody's registered it anywhere.

**Keiko Aldana** 01:32: So the idea is, write it as Iceberg tables straight from the pipeline, and register them in a catalog, and then the warehouse and the science people both query the same table.

**Malik Castano** 01:42: Exactly that. And no nightly job.

**Emil Hellstrom** 01:45: That's the pitch I got.

**Keiko Aldana** 01:47: Who from? Because I want to know what was promised.

**Emil Hellstrom** 01:50: Nobody from you. A colleague. Read a blog post.

**Keiko Aldana** 01:54: [laughs] Okay. I'll try to say what's true.

## 02:00 The catalog

**Keiko Aldana** 02:00: First thing to decide is the catalog. We support a REST catalog, and a Glue catalog. Which do you have?

**Malik Castano** 02:09: Glue. We're on AWS, we have Glue for something else.

**Keiko Aldana** 02:14: Then Glue is the easy one. We write the data files and the metadata files to your S3 bucket and we commit through Glue. You give us a role, we assume it. The role needs, I'll send the policy, S3 read and write on the prefix, and the Glue table permissions.

**Wen Brandvold** 02:34: Does it create the table?

**Keiko Aldana** 02:36: It can, the first time, if it doesn't exist. Or you create it and we write into it. I'd recommend you create it, because then you control the partitioning and the properties.

**Wen Brandvold** 02:46: What would we partition by?

**Keiko Aldana** 02:48: What do the data scientists filter on?

**Wen Brandvold** 02:50: Date. And show id. And sometimes country.

**Keiko Aldana** 02:55: I'd partition by day on the event time and not on the others. Hidden partitioning, so queries on the timestamp prune without people writing `day = `. Show id is high cardinality, you'd end up with a lot of tiny partitions.

**Malik Castano** 03:10: How many shows?

**Wen Brandvold** 03:11: Forty thousand episodes. Maybe six hundred shows.

**Keiko Aldana** 03:15: Six hundred times a day is a lot of small files.

**Wen Brandvold** 03:19: Okay, day only.

## 04:30 Small files and compaction

**Emil Hellstrom** 04:30: Can I ask my question now? The one about small files. Because that's what everyone says about this and I don't know whether it's real.

**Keiko Aldana** 04:40: It's real. Kelpwire commits every sixty seconds by default for an Iceberg destination, and a commit makes at least one new data file per partition touched. So you'd get a lot of small files in today's partition. A thousand four hundred and forty a day, give or take.

**Emil Hellstrom** 04:58: And does that hurt.

**Keiko Aldana** 05:00: For reading, yes. Every file is a request to S3 and a footer to read. Queries over a week of that are slow and they cost more. So you compact.

**Emil Hellstrom** 05:12: Who compacts.

**Keiko Aldana** 05:14: That's the question. We don't, as of now. We write the data and we commit. Compaction is a table maintenance job, which you'd run. In Glue there's an automatic compaction setting that you can switch on for the table, or you run a Spark job, or the warehouse can do it, depending on which one.

**Emil Hellstrom** 05:34: So there is still a job.

**Keiko Aldana** 05:36: There's still a job. It's a different job. It's a lot more boring than the one you have.

**Emil Hellstrom** 05:42: [laughs] Okay. That's honest. "A different job."

**Malik Castano** 05:46: Is that in the guide?

**Keiko Aldana** 05:48: It's in the guide. In a section called "maintenance." Nobody reads that section.

**Aoife Geraghty** 05:54: Can I add. You can reduce the small file problem by raising the commit interval. Five minutes instead of one. You'd get a fifth of the files. The cost is latency, the data lands up to five minutes later.

**Wen Brandvold** 06:07: The science people don't care about five minutes.

**Malik Castano** 06:10: Product does. The "continue watching" row.

**Wen Brandvold** 06:13: That's not on this pipeline. That's on the other one.

**Malik Castano** 06:15: Is it? I thought it was this one.

**Wen Brandvold** 06:17: No, that's the real-time one, it goes to Kafka.

**Malik Castano** 06:20: Oh. Right. Okay then, five minutes.

## 08:00 Updates, deletes

**Keiko Aldana** 08:00: Next. Is this append only or do rows change?

**Malik Castano** 08:05: Playback events, they're append only. Nothing changes.

**Wen Brandvold** 08:09: There's the other table. The subscriber table. That one has updates.

**Malik Castano** 08:13: We're not moving that. Not yet.

**Wen Brandvold** 08:15: I thought we were.

**Malik Castano** 08:16: Not in this phase.

**Wen Brandvold** 08:18: It was in the plan.

**Malik Castano** 08:19: It was in a plan. Not the plan.

**Keiko Aldana** 08:22: I'll answer both in case. For append only it's easy. For updates and deletes we write equality delete files, so the table is merge on read. The readers have to apply them, and some engines don't apply equality deletes properly, or are slow. So if the subscriber table goes to Iceberg, I'd check which engines read it before agreeing.

**Wen Brandvold** 08:48: We'd need the warehouse to read it. And Spark.

**Keiko Aldana** 08:52: Both do. How well is a thing to test, and I mean test with real volume.

**Emil Hellstrom** 08:58: Are we going to have a thing where the subscriber table goes in and we find out in production?

**Malik Castano** 09:02: No, Emil. We'll test it.

**Emil Hellstrom** 09:04: I'm checking.

## 10:30 Schema changes

**Wen Brandvold** 10:30: What happens when the source schema changes?

**Keiko Aldana** 10:34: Adds are carried, a new column becomes a new column in the Iceberg schema, and Iceberg tracks columns by id so old files are fine. A rename, we see it as drop and add, so you'd get both columns, one of them null. Drops we don't drop, we keep the column and write nulls, unless you tell us otherwise.

**Wen Brandvold** 10:58: A type change?

**Keiko Aldana** 11:00: Widening, int to long, is supported. Narrowing isn't, the pipeline pauses and alerts you.

**Wen Brandvold** 11:08: And it alerts. Where.

**Keiko Aldana** 11:10: To whoever you set as the contact.

**Wen Brandvold** 11:12: I can tell you now that goes to a shared inbox.

**Aoife Geraghty** 11:15: A lot of people say that.

**Wen Brandvold** 11:17: It's a horrible inbox.

## 14:00 The cutover

**Marcus Oyelaran** 14:00: The part I want to make sure we cover, because it's the part that touches the contract, is the cutover. How are you moving from the old destination to the new one?

**Malik Castano** 14:10: Run both for a while. The old one writes to the stage, the new one writes to Iceberg, and we compare. Then switch the consumers, then turn the old one off.

**Marcus Oyelaran** 14:22: Right. And so, to be clear, two destinations on the same source means two pipelines, or two outputs of one, depending how you set it up. Either way the GB is counted for each destination. For the weeks both are on, that's double.

**Emil Hellstrom** 14:38: How much double.

**Marcus Oyelaran** 14:40: Video events are, what, a third of your volume?

**Malik Castano** 14:44: More than that. Closer to half.

**Marcus Oyelaran** 14:47: So for the overlap you'd be at, um. You're at fifty-one percent now. You'd be up in the seventies.

**Emil Hellstrom** 14:55: That's inside the commit.

**Marcus Oyelaran** 14:57: That's inside the commit. And it's temporary. I only bring it up so nobody's surprised at the usage page.

**Emil Hellstrom** 15:05: How long is the overlap.

**Malik Castano** 15:07: Three weeks.

**Wen Brandvold** 15:08: Two weeks.

**Malik Castano** 15:09: Three weeks, because we do month end.

**Wen Brandvold** 15:12: Two weeks plus month end. So three.

**Malik Castano** 15:14: Three weeks.

**Emil Hellstrom** 15:16: Marcus, will you remember this when it comes up in a review? That we told you the overlap was three weeks?

**Marcus Oyelaran** 15:22: I will. I'm also writing it down, this call is recorded.

**Emil Hellstrom** 15:26: Good.

## 18:00 History

**Wen Brandvold** 18:00: The history. We have two years of Parquet in the stage. Can we get it in the Iceberg table or do we need to replay from the source?

**Keiko Aldana** 18:10: A replay from the source is the supported way. Your source retains what?

**Wen Brandvold** 18:14: Ninety days in Kafka. Not two years.

**Keiko Aldana** 18:18: Then you can't replay two years. You'd register the existing Parquet files into the Iceberg table. Iceberg has an add files procedure, the engines have it, it doesn't copy, it just references them. But the layout has to match the table's partition spec, or at least the schema, and the files can't have been written with different column names.

**Wen Brandvold** 18:42: They were all written by Kelpwire.

**Keiko Aldana** 18:44: Then the column names are the same. The partition layout is by day, folders, which fits the hidden day partition if the timestamp column is the same one.

**Wen Brandvold** 18:55: Is it?

**Keiko Aldana** 18:56: I don't know. I'd have to look at your files.

**Wen Brandvold** 18:58: I can send a listing.

**Keiko Aldana** 19:00: Please. And one file. Just one.

**Malik Castano** 19:05: A real one? There's customer ids in it.

**Keiko Aldana** 19:08: Just the schema is enough. Not the rows. `parquet-tools schema`.

**Malik Castano** 19:13: That we can do.

## 22:00 Cost of the thing

**Emil Hellstrom** 22:00: Last thing from me and then I'll go. I want to know whether this is cheaper. For us. Not for you. Overall.

**Marcus Oyelaran** 22:08: Honestly I don't know. On Kelpwire's side it's the same GB. On your side you stop paying for the nightly job's compute, you start paying for compaction, you stop having two copies of the data, if you delete the old stage after. S3 is probably a wash.

**Emil Hellstrom** 22:30: And on the warehouse side. Reading Iceberg from the warehouse is slower than native.

**Malik Castano** 22:35: A bit.

**Emil Hellstrom** 22:36: How much is a bit.

**Malik Castano** 22:37: I don't know. Ten, thirty percent. It depends.

**Emil Hellstrom** 22:42: So it's not cheaper, necessarily. It's tidier.

**Malik Castano** 22:45: It's tidier and the science people can use it. That's what I'd say.

**Emil Hellstrom** 22:50: Fine. I'm in. As long as we write down that it's for tidiness and not for savings, so nobody comes back in a year and asks where the savings are.

**Malik Castano** 22:58: I'll put it in the doc.

**Wen Brandvold** 23:00: Biscuit's back.

**Marcus Oyelaran** 23:02: Say hi to Biscuit from me.

## 25:00 Next

**Aoife Geraghty** 25:00: So next steps. Keiko sends the guide and the Glue policy. Wen sends the file listing and one schema. Malik decides the catalog, I think you've decided, but confirm. And then you create the test table, and we do a trial pipeline from a staging source.

**Malik Castano** 25:20: Staging has no real data.

**Aoife Geraghty** 25:22: That's fine. We want to see the metadata files land. Not the volume.

**Malik Castano** 25:28: Okay. I'll look at the calendar. November is a bit mad.

**Aoife Geraghty** 25:32: Is there a freeze?

**Malik Castano** 25:34: There's a thing. A launch. I don't know if it's a freeze. Emil?

**Emil Hellstrom** 25:38: There's a freeze from the ninth. Or the sixteenth. I'll tell you.

**Malik Castano** 25:42: So maybe December.

**Keiko Aldana** 25:44: December is fine. Or the first week of November before the freeze, if you're quick.

**Malik Castano** 25:50: We won't be quick.

**Wen Brandvold** 25:52: We won't.

**Marcus Oyelaran** 25:54: Then December. Thanks all. Bye, Biscuit.

**Wen Brandvold** 25:57: She says bye.
