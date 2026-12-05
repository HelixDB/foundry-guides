# RUN-2026-03358: what reputation costs

From Emeka Obi, agent engineering. Not a verdict, Callum Reid reviewed it.

Pulled this one because it's typical. Opened with ti_reputation_lookup on a carrier's rate host, hit the rate limit twice, retried, took 3m 40s and 7,100 tokens to say no source has heard of it. Then it read the tree in 9 seconds.

Prompt v14 tells it to prefer reputation when there's an outbound address, because reviewers asked for that a year ago. Reputation is the single largest line in the agent's bill: more than a third of tool spend in Q3. I'll bring numbers to steering.
