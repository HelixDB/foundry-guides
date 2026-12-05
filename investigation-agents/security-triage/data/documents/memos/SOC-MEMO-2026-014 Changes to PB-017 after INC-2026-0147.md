# SOC-MEMO-2026-014: Changes to PB-017 after INC-2026-0147

From: Ingrid Solheim, Yuki Tanabe. Date: 2026-09-22.

## Sweeps

PB-017-4.5 is withdrawn on production hosts. yara_sweep pegged the disks across the portal pool during containment and took the portal down for 40 minutes. Don't run it there. PB-017 will be reissued at its next review in January.

## Exception EXC-0047

PB-017-4.2 no longer closes anything by itself on class internet_facing_app. EXC-0047 stays on the register, as taking it off would page the portal team on every carrier resend, but a match is context, not a reason to close.

## Agent

Prompt v16 applies this from today. No other changes to the agent's plan.
