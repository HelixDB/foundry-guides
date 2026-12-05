# PB-004: Password spray

| | |
| --- | --- |
| Owner | Detection and Response (Yuki Tanabe) |
| Version | 2.1 |
| Applies to | DET-0090 |

## 1. Purpose

Many accounts, few passwords, one source or a small range. The question that matters is whether anything got through.

## 2. Steps

1. Read the sign-in log for the source range over the last 24 hours. Tool: auth_log_search. Count distinct accounts, failures and successes.
2. For each success, read the identity. Tool: identity_lookup. Is the account active, enrolled for MFA, expected to use the VPN?
3. Reputation on the range adds little: ranges for this are rented by the week. Do it last or not at all.
4. If any account succeeded past MFA, raise to Tier 2 and open a case.

## 3. Containment

Disable accounts that succeeded and were not expected. Block the range at the VPN portal only if it's still active. Tell the Service Desk before the calls start.

## 4. Closure

true_positive with a case if anything succeeded. Otherwise benign_true_positive is wrong: a spray that fails is still a spray. Use true_positive, severity sev-4.
