# PB-011: Service account anomaly

Owner: Detection and Response. Version 1.3.

## When to use this

A service account has signed in from somewhere new, or at a volume out of line with its history. Applies to DET-0166 and DET-0324 when the account's kind is service.

## Steps

1. Read what the account normally does. Tool: auth_log_search over 30 days.
2. Check the change calendar. Tool: change_calendar_lookup. Most of these are a new deployment.
3. Ask the account's owner in the directory. Tool: ask_owner. Ten minutes, then carry on without.
4. Anything touching a domain controller outside its normal pattern goes to Tier 2.

## Notes

Connectors from vendors ask for old ticket types. That's a finding for the vendor manager, not an incident.
