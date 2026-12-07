# Showing it to a revenue team

For a head of sales, a RevOps lead or a founder at a usage-priced company, with whoever runs their data. There's no script: set it up, then let them ask what they'd ask on a Monday after the usage report.

## Before the call

- **Set it up the day before,** as the README's steps 1 and 2 say: upload the sets, give your agent the brief, and let it draft and load. Our draft waited 55 minutes in a queue before its 17 minutes of work, so don't leave it to the morning.
- **Keep `data/live/Email 2026-11-03 Tallowbrook Payments budget.md` back.** It's the email that arrives at 07:40 on Tuesday. If a load has already read it, delete it and load again.
- **Keep the agent's conversation open:** the brief, the goal it wrote, and its summary of what it built and left out, including that it wrote no rules.
- **Have the report at hand:** `data/tables/app/account_usage_rollup.csv` sorted by `pqa_rank`, or Marrowgate Freight in the **Explorer**.
- **Ask the Monday question once yourself,** so you know what this data holds and how an answer reads. Rehearse on the workspace you'll show; on Helix Cloud, if the question hits its cap, split it as the README's step 4 says.

## On the call

**Show how it got there.** Show the brief, then the goal the agent wrote from it: it decided an account is the Kelpwire Account ID across four systems, that people match by email, and that the signed order form wins where Salesforce disagrees. Nobody mapped a field or wrote a rule. (The draft didn't carry that last one out: where the two disagree, the load keeps Salesforce's value and holds the order form's for review, as with Alderquay's renewal date. Open the order form.)

**Let them ask.** Hand them Monday 2 November 2026 and let them ask who to call, in their own words, or type for them. Say the date in the question. The report says Marrowgate Freight, Ostlers Cold Chain and Tallowbrook Payments.

**Follow what the answers flag.** Each answer says how it read the question and what it read only in part. Let them pick at that. The threads worth pulling in this data:

- **The report's top three.** If one is still on the list, ask what its calls, notes and email say: a tender on a Marrowgate call, a backfill that ends on 6 November at Ostlers, a freeze in the account executive's note on Tallowbrook's proposal.
- **The contact on file.** Marrowgate's is Priya Raman, active in the product the day before. Ask whether she's still there. Slack says she left on 2 October, and the activity is a nightly job on her key.
- **Where she went.** Thornmere Foods, 85th of 157, where she wrote in a support ticket that eight more plants move over in Q1. Ask who on the team knows her: Joanna Feld, her account executive at Marrowgate, offered the introduction.
- **The other buyer with money.** Quillhaven's VP Data needs Frankfurt and wrote "Budget's mine and it's there". Ask what her order form allows: the region add-on at $2,400 a month.
- **The size.** Ask how big Thornmere's rollout is. No answer of ours worked it out: nine plants at one plant's run rate come to about 50,000 GB a month, $35,000 a month on Scale 50K against $9,500 today.

**Open the citations.** Claims cite a query result, a record, a fact or the sentence in its document. Open the ones that changed the answer, and let them read the line in place: the Slack aside in a message about a QBR template, the SAML ticket support closed as solved, the tender at the end of a call.

**Drop in the email.** Upload it into **Customer emails** and carry on until it has been read; ours took 44 seconds. Then, in the same thread, ask whether Renata's email changes who to call, saying it's Tuesday 3 November. Ours put Tallowbrook first and read her order form: the 35,000 GB early ramp now, and an amendment for 50,000 GB from January.

## What to be straight about

- **Our answers came through the Helix MCP.** Founder asks the same questions for you, but its wording will differ.
- **Four of six cold answers gave the data's two calls and no decoy.** Two added Marrowgate, one Ostlers too: one read only its searches' hits and missed the tender; the other said its search stopped part way. All six called Thornmere and Quillhaven, five of them on Ngozi's email, and held off Tallowbrook.
- **The draft has no rules.** The agent wrote the playbook's rules, but they were refused and it ran out of budget. Every answer applied the playbook by hand from its text, and the tender, the freeze and the backfill are only text, not facts in the graph.
- **Documents wrote little to the graph:** 140 facts against 541 reviews. Answers still quote the documents, because a question searches their text.
- **It slips.** One answer never read Ngozi's email and said not to pitch Quillhaven's add-on because the load holds its region's name as unsure; asked, another thread corrected itself. Two took our real date, 7 December, as today. The live answer didn't say Thornmere and Quillhaven still stand.
- **Thornmere or Quillhaven first is the team's call.** The playbook puts both at the top and sets no order; different account executives own them.
- **Costs ran over Helix Cloud's question cap.** Each cold answer cost 55 to 70 cents on Helix's test environment, where a question may spend $1.00. On Helix Cloud a question stops at $0.50, so there the Monday question may end without an answer ("ask something narrower"); split it as the README's step 4 says. The draft cost $4.41 and the load $2.41, both under Helix Cloud's caps.

## The three objections

**"We already have a health score and a PQL model."** Keep them. In this data they'd all say Marrowgate. None of what changed the list is in a column: a departure in Slack, a tender on a call, a freeze in a rep's note, a rollout in a support ticket, a region in an email. Your score can be a table here, read beside the text. Foundry reads your systems and writes nothing back to them.

**"You wrote those documents so it would find them."** Yes: the data is made up, and each deciding line was checked to be readable. This was our third run; two before it, on earlier versions of the documents, missed more. What it did with them is the test: four of six answers reached the two calls unasked, and two let a decoy through. What's fair to test is your own data: a month of call notes, tickets and CRM activity would show quickly whether this holds. Don't take this demo as proof that it does.

**"Our call recordings and customer emails can't go just anywhere."** On Helix Cloud, your documents and tables are stored by Helix and read by Helix's Claude or your own key's provider. Owners and admins can restrict a member, a team or an agent's key to chosen sources. A local install keeps everything on your machine, and with a local model nothing goes to a provider; we haven't run this guide that way. Check that your privacy notice and call-recording consent cover it before uploading.
