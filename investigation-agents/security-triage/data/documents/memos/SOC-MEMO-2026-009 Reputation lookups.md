# SOC-MEMO-2026-009: Reputation lookups

From: Ingrid Solheim. Date: 2026-03-02.

## Background

Reviewers asked for reputation on every outbound address a year ago, and the agent's prompt does that. Emeka Obi's numbers show ti_reputation_lookup as our biggest tool cost and our slowest common step.

## Decision

No change to the prompt for now. A clean reputation result on its own is not evidence of anything, and reviewers should not treat it as such. Emeka Obi to report on cost each quarter.
