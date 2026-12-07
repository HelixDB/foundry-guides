# Showing it to an airline

For a head of crew control, a chief pilot or a duty controller, with their data lead. There's no script: set it up, then let them ask what they'd ask at 07:10 on a morning a captain has gone sick.

## Before the call

- **Set it up the day before,** as the README's steps 1 and 2 say: upload the sets, give your agent the brief, and let it draft and load. Our draft waited 65 minutes in a queue on Helix's test environment before it started, so don't leave it to the morning.
- **Keep `data/live/G-FWEC tech at Aberdeen.md` back.** It's maintenance's email at 07:40. If a load has already read it, delete it from **Flight ops email** and load again.
- **Keep the agent's conversation open:** the brief, the goal it wrote, and its summary of what it built and left out.
- **Ask the opening question once yourself,** so you know what this data holds and how an answer reads.

## On the call

**Show how it got there.** Show the brief, the set descriptions, then the goal the agent wrote from them: it carried the descriptions' points into what the ontology should do (cover ranked by Part A 7.13, the matrix as a weekly copy that can lag, and "a checker's remarks may restrict a pilot even when Training Records didn't act on them"). Nobody mapped a field or wrote a rule.

**Let them ask.** Fraser Mackie called in sick at 07:05Z on Tuesday 3 November 2026 for YF417 Aberdeen to London City and the rest of that day's rotation. Let them ask who to allocate in their own words, or type for them. Say the date and time in the question.

**Follow what the answers flag.** Each answer says what it read only in part and what it didn't check. Let them pick at that. The threads worth pulling in this data:

- **The cover search's order.** Its first four options are each out for a different reason in a different source: an email thread about simulator slots, the matrix's own last-landing date against Part C, a crew notice about the SA-2 standard, and the remarks on a line check that passed. Ask why each is out.
- **The swap's other end.** Ask who takes Kinnear's own flights, and whether Drummond's restriction stops her. It doesn't: they go to Belfast City. Two of our six answers didn't say so.
- **The next morning.** Ask whether Kinnear is legal for everything on her roster after the duty. Her 06:00Z standby on 4 November has to move. No first answer of ours raised it; one thread did when asked.
- **The FDP table.** Ask whether positioning counts as a sector. It doesn't (Part A 7.7), so the limit is 12:00 and her FDP runs 11:15 (her duty, to the 21:55Z release at Aberdeen, is 11:45).
- **Where the lines sit.** Ruth Ogilvie's line is under a newer reply about booking the slots, and Drummond's remarks are under a result that says SATISFACTORY.

**Open the citations.** Claims cite a query result, a record or the sentence in its document; some inferences cite nothing. Open the ones that changed the answer, the email and the form first, and let them read the line in place.

**Drop in the email.** Upload it into **Flight ops email** and wait until it has been read (41 seconds for us). Then, in the same thread, name it and ask whether it changes the allocation. Ours moved to Priya Nair with Geddes taking her own flights, and said it hadn't checked where those flights go: Dublin, so he can. It didn't say that Geddes's own 4 November rotation, YF411 to YF414 into London City at 05:10Z, then needs another captain.

## What to be straight about

- **Our answers came through the Helix MCP.** Founder asks the same questions for you, but its wording will differ.
- **The cover search did the arithmetic.** It is the crew system's own log, with each option's FDP, limit and what it leaves open; Kinnear is its fifth option. What Foundry added is ruling out the four above her, from the email, a crew notice, a check form and the matrix's own landing date against Part C, in 6 of 6 answers.
- **It got the pick and missed the knock-on.** Only 4 of 6 gave Kinnear's flights to Drummond, 3 of 6 cited Drummond's remarks rather than the load's restriction, and none raised the 4 November standby unasked.
- **The cold re-ask missed the email.** Its read wrote no fact, so the roster still says G-FWEC; asked the original question in a new thread, it kept Kinnear. Named in a follow-up, the email moved it to Nair, but it didn't say that Geddes's own 4 November rotation into London City then needs another captain.
- **It slips.** Two answers called Sheena Laidlaw "he". One thread, told the rotation "runs beyond today", planned cover for days other captains already fly.
- **Costs ran close to Helix Cloud's caps.** The draft took $4.88 and about 19 minutes in one attempt, against $5 and 20 minutes there; two answers cost 55 and 56 cents against a $0.50 cap. Ours ran on Helix's test environment, whose caps are higher.
- **Documents wrote little to the graph:** 2 facts against 147 reviews. Answers still quote the documents, because a question searches their text.
- **The data was changed before this run.** Two earlier runs, before the crew system's search offered swaps, never reached Kinnear.

## The three objections

**"My crew system already does legality."** It should, and keep it for that. The FDPs and the swaps here come from the crew system's own cover search, which Foundry reads and doesn't work out. What your crew system doesn't hold is what your chief pilot said on Friday, or the remarks on a form that passed. Those two, a crew notice, and a manual rule the matrix's status ignores are what ruled out the four options above the answer.

**"I can't let AI make an FTL decision."** You shouldn't, and it doesn't. It makes a recommendation with every step and citation showing, and the allocation stays with your duty controller and approved scheme, as Fulmar's Part A 7.13 says: "Crew Control's advice, however it was prepared, does not replace that decision". In our run every first answer missed the next morning's standby, which is why a controller checks the roster before ringing anyone.

**"Our forms are scans, our email is a mess, and sickness is health data."** Scans have no text to read: a form needs a text layer. A search finds the words it's given, and one answer said so: "a message that names her differently, for example by crew code only, could be missed". On Helix Cloud, owners and admins can restrict a member, a team or an agent's key to chosen sources, and a local install on a local model keeps it on your machine. Ask your data protection lead before uploading sickness, medical or fatigue records anywhere. Try it on a real disrupted day's documents before you believe this demo.
