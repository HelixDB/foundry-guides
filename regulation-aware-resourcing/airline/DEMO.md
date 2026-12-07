# Showing it to an airline

For a chief pilot, a head of crew planning or a duty controller, with their data lead. There's no script: set it up, then let them ask what they'd ask at 07:10 on a morning a captain has gone sick.

## Before the call

- **Set it up the day before**, as the README's steps 1 to 3 say: upload the folders, tell your agent about the desk, and let it build and load the ontology. About an hour of work and waiting, most of it dev's queue: ours waited about 40 minutes before the draft started.
- **Keep `data/live/G-FWEC tech at Aberdeen.md` back.** It's Maintenance Control's email at 07:40. If it's already in the workspace, move it into a set of its own before your agent drafts, as we did, so the draft and the load never see it. If a load has already read it, delete it from **Flight ops email** and load again.
- **Try it yourself once.** Ask a few things a controller would, so you know how long answers take (half a minute to two) and what this data holds. Read what each answer says about the pilots it names against their documents: the first answer works from the matrix.
- **Keep the agent's conversation open** in a tab: your brief, the goal it wrote and its summary of what it built.

## On the call

**Show how it got there.** The agent's conversation: what you told it about the desk, the goal it wrote from that, and what it built. Nobody mapped a field or wrote a rule.

**Hand them the question.** Let them say which captain has gone sick, or type it themselves, with the date and the time: the roster is Tuesday 3 November 2026. Whatever they ask, the first answer comes from the roster and the matrix. In every session so far it named a captain rostered off that day.

**Follow what it flags.** The answers say what they're unsure of and what they didn't read. Let them pick at that, in their own words, and say the date again when they do. In this data, the threads worth pulling are:

- Aberdeen's own standby, whom the matrix shows current and an email about simulator slots takes off London City;
- a line check that passed, whose remarks keep Edinburgh's standby off London City, and which call her by her first name;
- a London City suspension at the end of August that the matrix never showed, lifted in September;
- what Part A says about days off (7.10), the order of choice (7.13, read to its end) and what a standby may be given (7.8). Our session quoted the first two, and never 7.8;
- a captain already rostered elsewhere whose own flights a standby could take. That is the data's best allocation, and no session has reached it on its own. If nobody gets there, it's the thread to raise yourself.

**Open the citations.** Every claim opens the row, or the sentence in the document. Open the ones that changed the answer, and let them read the line in its place: Ruth Ogilvie's message sits under a newer one from Alasdair Moir about booking the slots, which is why one answer named the wrong sender, and the remarks sit under a result that says SATISFACTORY.

**Drop in the email.** Upload `G-FWEC tech at Aberdeen.md` to **Flight ops email**. The load reads it with nobody starting anything: 26 seconds on a quiet day, nearly 7 minutes on a busy one. Let them ask whether it changes the allocation. Asked cold, a minute after it was read, our answer didn't find it; asked again naming the email, it read it and dropped the SA-2 condition. It kept its pick, and set Priya Nair aside as rostered to fly, where the data's answer moves her and gives her Dublin pair to Aberdeen's standby.

## What to be straight about

- **The first answer goes with the tables.** It gets to the remarks and the email when someone follows up, as a person would with a new controller.
- **No session has reached the data's best allocation.** Both threads ended on a captain asked in from a day off. The facts it cites held: who is off London City and why, Imlach's suspension lifted, who is out of recency, which positioning breaks the duty limit.
- **It took its own pick back, and came back to it.** Shown the day-off rule, it said "My earlier answer put her first. That was wrong under this rule, so treat her as the fallback", then fell back to her when it found nothing else. That's why a controller reads the citations before acting on one.
- **It takes "today" as the day you ask** unless the question says the date. Saying it again fixed it.
- **A new document may not be found when asked cold.** Naming it in the question got it read.
- **It says when it hasn't read something.** Ask it to.

## The three objections

**"My crew system already does legality."** It should, and keep it for that. The duty periods and the swaps here come from the crew system's own cover search, which the Analyst reads and doesn't work out. What your crew system doesn't hold is what your training captain said on Friday, or the remarks on a form that passed.

**"I can't let AI make an FTL decision."** You shouldn't, and it doesn't. It makes a recommendation with every step and citation showing, and the allocation stays with your duty controller and approved scheme, as Fulmar's own Part A 7.13 says: "Crew Control's advice, however it was prepared, does not replace that decision". On dev its picks varied between sessions, and one answer said of its own: "My earlier answer put her first. That was wrong under this rule". Foundry doesn't make anything compliant.

**"Our forms are scans and our email is a mess. How much of this really comes through?"** Scans have no text to read: a form needs a text layer. The Analyst searches the documents' text and reads a section whole once it finds it, so the line in a thread about simulator slots was found in every thread. A search finds the words it's given, and the answers say so: "A document that refers to her some other way, such as an initial or a nickname, would not have matched." Email with a heading per message and forms with a heading for remarks work best. Try it on a real disrupted day's documents before you believe this demo.
