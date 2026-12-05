# SOC-MEMO-2026-011: Verdicts and the morning queue

From: Ingrid Solheim. Date: 2026-03-05.

## Background

Internal Audit has told us that evidence of alert review will be sampled in the September ISO audit. We have verdicts on agent runs that are months old.

## Decision

From 2026-03-09, every alert the agent closes gets a person's verdict on its run by the Monday after it closed. The queue dashboard shows runs past that. The on-shift earlies analyst owns the morning queue.

## What a verdict means

Confirmed means a person agrees with the agent's conclusion. Overturned means they don't, with a comment saying why. The case tool holds one verdict per run, and it can't be reopened.
