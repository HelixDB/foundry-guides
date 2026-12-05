# Investigation agents

An agent that investigates leaves a record every time: what it looked at, in what order, what it concluded, and what a person later said about that. Most teams keep those records as logs nobody reads, so the next run starts from nothing. Its mistakes repeat, and the steps that worked stay in the heads of whoever reviewed them.

## The pattern

Every investigation agent has the same shape:

1. **Cases that arrive one at a time:** an alert, a flagged transaction, a claim, an outage.
2. **Runs:** each one a sequence of steps, with a tool, what it found, how long it took and what it cost, ending in a conclusion.
3. **A person's verdict,** usually later and usually elsewhere: confirmed or overturned.
4. **The record around the case:** the things it concerns, the procedure that says what to do, and the reviews of what went wrong.

Foundry reads these into one graph, with each step a thing you can count, joined to the case, the verdict and the documents. Before the next run, you or your agent ask it: what happened last time something like this came in, which steps found the answer, which wasted time, what do people overturn?

To close the loop, your agent would ask Foundry through the Helix MCP before each run, and send its run back in through an API source after it, so the run after that reads it. API sources are on Helix Cloud only. The security triage guide doesn't ship that loop, and we haven't run it: its data holds the runs already, and you ask about them.

The part that makes this work is the verdict. An agent's account of itself tells you which steps it relied on. Only a person's verdict tells you which ones were right.

This doesn't make an agent's advice into a decision. Counts from a few dozen runs are thin, and an agent chose its own steps, so they show what went with success rather than what caused it. A person still owns what's done about a case.

## The guides

| Guide                                        | The decision                                                                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Security triage](security-triage/README.md) | An alert just fired: what did earlier runs on alerts like it find, and what should this run do first? |

## Where else it applies

- **Fraud and AML:** an alert on a transaction or an account. Which checks found the real pattern in past cases, which rules' alerts analysts keep closing, and what a regulator's review later overturned. Filing decisions stay with a person.
- **SRE incident response:** a page fires. Which runbook steps resolved this symptom on this service, which ones wasted the first twenty minutes, and what the postmortems say the runbook still gets wrong.
- **Insurance claims:** a claim opens. Which checks settled similar claims, what an adjuster or a dispute later overturned, and which guideline a newer bulletin replaced.
- **Compliance reviews:** a control or a file comes up for review. What earlier reviews found on similar ones, which evidence settled them, and where an auditor disagreed.

Each has the same four parts. What changes is what makes two cases alike, so say that first, in the goal. The security triage guide's goal says it as the same detection, on the same host or the same asset class; its data's answer also needs the same ATT&CK technique and process chain.
