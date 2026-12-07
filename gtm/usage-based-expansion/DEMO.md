# Showing it to a revenue team

For a head of sales, RevOps lead or founder at a usage-priced company, with their data person. There's no script: set it up, then let them ask what they'd ask on a Monday after the usage report.

## Before the call

- **Set it up the day before**, as the README's steps 1 to 3 say: upload the folders, tell your agent about the company, and let it build and load the ontology. About 40 minutes of drafting and loading, and on dev the draft can wait in a queue first: ours waited about 90 minutes.
- **Keep `data/live/Email 2026-11-03 Tallowbrook Payments budget.md` back.** It's the email that arrives at 07:40 on Tuesday. Leave it off, or in a set of its own that the draft doesn't read, as our run did. If it went into **Customer emails** while you were trying things out, delete it and load again, so the load you show hasn't read it.
- **Try it yourself once, in a thread of its own.** Ask a few things a revenue lead would, so you know how long answers take (18 seconds to 2 minutes on dev) and what this data holds. Our two sessions' first answers differed: one led with Thornmere Foods and kept the report's four after it, the other kept only Tallowbrook Payments. Know what yours says.
- **Keep the agent's conversation open** in a tab: your brief, the goal it wrote and its summary of what it built, including its open question about the stated values the documents hadn't filled. Have the report at hand too: `data/tables/app/account_usage_rollup.csv` sorted by `pqa_rank`, or Marrowgate Freight in the **Explorer**.

## On the call

**Show how it got there.** The agent's conversation: what you told it about Kelpwire, the goal it wrote from that, and what it built. Nobody mapped a field or wrote a rule.

**Hand them the question.** Ask them who they'd call this week, or let them type, and have them say the date. The report's answer is Marrowgate Freight, at 141% of its allowance last week, in the forecast at Commit, its contact on file last seen on 1 November. The first answer reads the playbook as well as the report, so it may lead with an account well down the report, or drop some of the top. Either way it says what it didn't read.

**Follow what it flags.** The answers say what they didn't read and what they're unsure of. Let them pick at that, in their own words. In this data, the threads worth pulling are:

- the report's top three, each ruled out by a line in a document: a departure in Slack and a tender on a call at Marrowgate, a backfill that ends on 6 November at Ostlers, a freeze in the account executive's note on Tallowbrook's proposal;
- anyone who has said the money is there or a rollout is coming, which the playbook puts first whatever the rank: a new VP Data's support ticket at Thornmere, 85th of 157 on the report, and a buyer's email at Quillhaven asking for a Frankfurt region;
- the person who left Marrowgate, where she went, and who on Kelpwire's side knew her there;
- how big Thornmere's rollout is: eight more plants on one plant's run rate.

Where an answer says it read a set "whole", check it against what it cites. Asking it to search every set for one thing (budget, new teams or sites) got further than asking it to go account by account.

**Open the citations.** Every claim opens the row, or the sentence in the document. Open the ones that changed the answer, and let them read the line in its place: the Slack aside in a message about a QBR template, the SAML ticket support closed as solved, the CFO's tender at the end of a call.

**Drop in the email.** Upload `Email 2026-11-03 Tallowbrook Payments budget.md` to **Customer emails**, or move it there. The load reads it with nobody starting anything: on dev, 43 seconds after it went in. Then ask whether it changes the week's calls, saying it's Tuesday 3 November.

## What to be straight about

- **The draft's rules hold nothing from the documents.** It routed the freeze, the tender, the backfill and the departure to fields the load left empty, so the rules qualify accounts on the tables alone. What the documents decide comes from the Analyst reading them, when asked or when the playbook sends it there.
- **Answers take the real date as today.** In our session the first answer to the email called Renata's Friday deadline "already past". Say the date in each question, and again if an answer drifts: restating it put the answer right.
- **A read can stop short.** One answer stopped a section before the tender and said so; another said it had read a set whole and missed the freeze. That session's last list still pitched Marrowgate and Tallowbrook.
- **No answer used the introduction or gave a size.** The data has Joanna Feld, Priya's account executive at Marrowgate, introduce Kelpwire at Thornmere, and nine plants at about 50,000 GB a month. Say so if the answer doesn't.
- **Thornmere or Quillhaven first is the team's call.** The playbook puts both at the top and doesn't order them, and different account executives own them. Our session put Thornmere first in its first answer and Quillhaven first in both final lists.
- **Check citations.** One answer backed a line about Marrowgate with a quote from a Ketterby Retail call.

## The three objections

**"We already have a health score and a PQL model."** Keep them. In this data they'd all say Marrowgate. None of what changed the list is in a column: a departure in Slack, a tender on a call, a freeze in a rep's note, a rollout in a support ticket, a region in an email. Your score can be a table here, read beside the text. Foundry reads your systems and writes nothing back to them.

**"Can I trust what it read from a call or a Slack message?"** Check it, as you would a new rep's work. Every claim carries a citation, and a quote opens the sentence in the document. It says what it didn't read: "Those searches are keyword matches, so a customer who put it in other words could be missed." It can also overstate what it read, so open the citations a call rests on. And it knows only what people wrote down: one line in Slack says Priya left. Treat "nothing found" as nothing found, not as all clear.

**"Our notes aren't this tidy, and we don't have time to model anything."** You don't model anything: your agent writes the goal from what you tell it, and Foundry drafts the model from your files. The documents here have filler, mishearing, first names and asides. What helps is structure and names: a heading per chapter, comment or activity, and an account or a person named the way your systems name them somewhere in each.
