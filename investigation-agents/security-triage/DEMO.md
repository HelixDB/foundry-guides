# Showing it to a SOC

For a head of security operations, with whoever builds their triage agent. There's no script: set it up, then let them ask what they'd ask as an alert opens.

## Before the call

- **Set it up the day before,** as the README's steps 1 and 2 say: upload the sets, give your agent the brief, and let it draft and load. The draft can retry, as ours did, so don't leave it to the morning.
- **Keep `data/live/FW NSF-ISAC Tomcat job script persistence, mtime reset.md` back.** It's the forward that arrives after the load. If a load has already read it, delete it and load again.
- **Keep the agent's conversation open:** the brief, the goal it wrote, and its summary of what it built and left out.
- **Ask the hero question once yourself,** so you know what this data holds and how an answer reads.

## On the call

**Show how it got there.** Show the brief, then the goal the agent wrote from it: it decided what makes two alerts alike (same detection, host or class, narrower than this guide's, which is why the counts miss), that an analyst's verdict overrides the agent's, and that a later memo wins. Nobody mapped a field or wrote a rule.

**Let them ask.** Hand them ALR-2026-118755, which fired on portal-prd-02 at 06:41 UTC on 2 November 2026, and let them ask about it in their own words, or type for them. Say the date in the question.

**Follow what the answers flag.** Each answer says what it read only in part and what it couldn't find. Let them pick at that. The threads worth pulling in this data:

- **The first step.** If it led with the access log or the process tree, ask what found the September breach and whether the agent's default paths would see it.
- **The confirmations.** Ask when the verdicts on those closures were given and by whom. 40 of the 51 confirmations behind the process tree came in Monday bulks, and no answer of ours counted them.
- **The count.** Ask across every internet-facing app host with the same java>sh>curl chain, the retired DET-0117 included: 79 runs, where our answers counted 135 or 16 by the goal's terms.
- **The blind log.** Ask since when, and which closures leaned on a zero after that date.
- **The owner.** Ask what after 14 October backs Lucia Ferreira or Tomasz Wrona.
- **The resend.** Ask whether anything shows ops asked for this carrier's resend that morning. Nothing does.
- **The duty lead.** It can't name one: the rota is in a wiki this data doesn't hold. Say so before they ask.

**Open the citations.** Claims cite a query result, a record, a fact or the sentence in its document; some inferences cite nothing. Open the ones that changed the answer, the postmortem and the memo first, and let them read the line in place.

**Drop in the email.** Upload the forward into **Email** and carry on until it has been read. Then, in the same thread, ask whether the forwarded notice changes what the agent should do first. Ours put `release_manifest_diff` first and said a clean file timeline clears nothing.

## What to be straight about

- **Our answers came through the Helix MCP.** Founder asks the same questions for you, but its wording will differ.
- **Only 2 of 6 cold answers led with the file timeline.** All six refused the close, found the postmortem and the memo, and distrusted the access log; four gave the date it went blind. The first step varied, and two never recommended the timeline.
- **It reads better than it counts.** No answer counted the 79 runs this guide calls alike or the bulk confirmations: they counted by the goal's terms, DET-0412's 135 runs or portal-prd-02's 16. Five of six raised the bulk confirmations, in words only.
- **The cold re-ask missed the email.** Asked the original question in a new thread after the forward was read, it led with the process tree and didn't mention it. It found the email when asked about it.
- **The forward states its first step outright.** The live answer relays it; it didn't square it with the playbook's rule that the duty lead asks for the manifest diff.
- **The draft cost $5.62 over two attempts,** on Helix's test environment, whose caps are higher than Helix Cloud's. On Helix Cloud an attempt stops at $5. The load cost $0.76.
- **Documents wrote little to the graph:** 32 facts against 172 reviews. Answers still quote the documents, because a question searches their text.
- **It slips on sources and on itself.** Two answers called a shift handover a Slack note, and one contradicted itself on the manifest diff until asked. One put the September breach on portal-prd-01 and -02 (it was portal-prd-04). The cold re-ask said the process tree settled RUN-2026-03546, the run that missed the breach.

## The three objections

**"You wrote those documents so it would find them."** Yes: the data is made up, and each deciding line was checked to be readable. What it did with them is the test: six of six answers found the postmortem and the memo unasked, and none counted the 79 alike runs or the 40 Monday-bulk confirmations. What's fair to test is your own data: a month of handovers and a few postmortems would show quickly whether this holds. Don't take this demo as proof that it does.

**"Our alert data and postmortems can't leave our environment, and some of it is TLP."** On Helix Cloud, your documents and tables are stored by Helix and read by Helix's Claude or your own key's provider. A local install keeps them on your machine, and with a local model nothing goes to a provider; we haven't run this guide that way, and a small local model may stop a draft early. TLP-marked sharing-group material is the sharpest case: the live notice here is TLP:AMBER+STRICT, and the answer flagged it. Check the group's rules before uploading such material to any hosted service.

**"Attackers write some of what this reads. Isn't it a prompt injection path?"** Yes, and it's real: command lines, URLs and ticket text land in steps and notes. The defence is in how you use it: never let an answer close an alert or start containment, keep the agent's credential to reading, and restrict what it can read. This guide doesn't test an adversarial case, and you should say so.
