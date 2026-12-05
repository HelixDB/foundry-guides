# PM-2026-0040: forwarding rule on a payroll mailbox

INC-2026-0040, sev-2. Lead: Farah Haddad. Review held 2026-03-04.

## What happened

On 2026-02-26 an inbox rule appeared on Paula Renner's mailbox that sent anything with "remittance" or "bank details" in the subject to an outside address. DET-0133 fired within the hour and RUN-2026-01496 worked it. The sign-in history showed a session from an address she has never used, two days earlier, straight after an MFA prompt she remembers approving at her kitchen table.

## Impact

Eleven remittance advices left the company. No payment was redirected: the supplier whose details were the obvious target phoned Accounts Payable to check, which is the control that actually worked here.

## What the agent did

Reasonable. It traced the mail, then read sign-ins, and that was where the answer was. The reputation lookup on the address came back clean and added ninety seconds.

## Actions

| Action | Owner | Status |
| --- | --- | --- |
| Number matching for MFA on Finance first | Hana Novak | Done 2026-03-20 |
| Block external auto-forward at the tenant | Aisling Byrne | Done 2026-03-11 |
| Tell suppliers again that we never change bank details by email | Paula Renner | Done |
