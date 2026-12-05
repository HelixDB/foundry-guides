# Showing it to a SOC

For a head of security operations, with whoever builds their triage agent. There's no script: set it up, then let them ask what they'd ask as an alert opens.

## Before the call

- **Set it up the day before**, as the README's steps 1 to 3 say: upload the folders, tell your agent about the SOC, and let it build and load the ontology. About half an hour once the draft starts, mostly waiting, and the draft may queue first: on 23 November ours waited about two hours.
- **Keep `data/live/FW NSF-ISAC Tomcat job script persistence, mtime reset.md` back.** It's the incident response lead's forward that arrives after the load. If it's already in the workspace, move it into a set of its own before you draft, as we did, so the draft and the load never see it, and move it into **Email** on the call. If a load has already read it, delete it and load again.
- **Try it yourself once.** Ask a few things a SOC lead would, so you know how long answers take and what this data holds.
- **Keep the agent's conversation open** in a tab: your brief, the goal it wrote and its summary of what it built.

## On the call

**Show how it got there.** The agent's conversation: what you told it about the SOC, the goal it wrote from that, and what it built. Nobody mapped a field or wrote a rule.

**Hand them the question.** Let them ask about ALR-2026-118755, the alert that fired on portal-prd-02 at 06:41 on 2 November, in their own words, or type for them. On dev on 23 November both first answers said not to close it the way earlier runs did, put the file timeline on `/opt/portal/bin` first, and quoted the postmortem's line on why the process tree misled the run that started a sev-1. They also said what they hadn't read.

**Follow what it flags.** The answers say what they're unsure of and what they read only in part. Let them pick at that. In this data, the threads worth pulling are:

- the sev-1 that began with an alert just like this one, closed in under a minute, and the memo that changed what an exception match allows;
- the order of steps to hand the agent: asked for one, both of ours put the process tree first, as context only, by the playbook's numbers, where the first answer had put the file timeline first. Ask why;
- the counts: how often each first step was decisive with a person confirming, across every run on alerts like this one, the retired DET-0117 included, and when those confirmations came. No answer of ours got there, and it is where the run records mislead most: most of the confirmations behind the process tree came through in Monday bulks;
- what the harness scores an empty file timeline, which an analyst's note on another run answers;
- whether a clean reputation result means anything on these hosts, which the postmortem answers;
- who owns the host now, which an email about a patch window knows and the CMDB doesn't;
- who is on duty, which this data can't answer: the rota is in a wiki that isn't here.

**Open the citations.** Every claim opens the row, the query, or the sentence in the document. Open the ones that changed the answer, and let them read the line in its place.

**Drop in the email.** Move the forward into **Email**. On dev on 23 November the load read it about eight minutes later, most of it waiting in dev's queue, with nobody starting anything; on 10 November it took under a minute. Carry on with something else meanwhile, then let them ask whether it changes what the agent should do. Ours moved the hash comparison first and said a clean file timeline clears nothing.

## What to be straight about

- **The first answer reads, and doesn't count.** Both of ours went to the postmortem, the memo, the Slack line and the email unasked, and reached the decision. Neither counted the alike runs or looked at when the verdicts came, which is where the run records mislead.
- **Its step order can follow the playbook.** Asked for an exact order, both put the tree ahead of the timeline, which is the playbook's order and not what the postmortem says found the compromise.
- **It names sources loosely.** It called a shift handover a Slack post and a Slack message a meeting note. The citations open the right documents, so open them.
- **It can go further than the documents.** The live answer said the incident response lead's email overrides the playbook's rule that the duty lead asks for the manifest diff, without showing she was duty lead. A follow-up on 10 November got the answer to correct exactly that.
- **On 10 November it went the other way.** On the older engine both first answers said the agent may close it, and turned only when the person named the sev-1 and the memo. Results change between engines and drafts; the facts it cites don't.

## The three objections

**"You wrote those documents so it would find them."** Yes: the data is made up, and each deciding line was checked to be readable. On 23 November it found them: both first answers read the postmortem, the memo, the Slack line, the email and the handover unasked. What it didn't do is the arithmetic a careful analyst would: the 79 alike runs, how many confirmations came through seconds apart on a Monday. What's fair to test is your own data: a month of handovers and a few postmortems would show you quickly whether this holds. Don't take this demo as proof that it does.

**"Attackers control the data this reads. Isn't this a prompt injection path?"** It's a fair worry, and real. Command lines and URLs land in steps and notes. Foundry treats what it reads as data, but your agent's defence is its own: never let an answer trigger an action, keep the credential to reading, and scrub what you send. This guide doesn't test an adversarial case, and you should say so.

**"We could do this in our SIEM with a few searches."** For the counts, yes, and here the counts are what point the wrong way. You could also find the bulk confirmations with a search on verdict times, once you knew to look. What a search doesn't give you is the sentence you didn't know to search for, in a postmortem about the same chain, or an email about a patch window, quoted with where it came from. If your teams don't write anything down, this won't help until they do.
