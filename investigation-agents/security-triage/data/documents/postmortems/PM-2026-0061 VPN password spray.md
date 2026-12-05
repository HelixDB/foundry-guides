# PM-2026-0061: password spray against the VPN

INC-2026-0061, sev-3. Lead: Callum Reid.

## Short version

On 2026-04-07 about 900 accounts were sprayed through vpn-gw-01 from one range over ninety minutes. Two attempts succeeded, both on contractor accounts that should have been disabled in March. Neither got past MFA enrolment. No lateral movement.

## Why the accounts were still alive

The contractor leaver process ends in a spreadsheet. HR sent it. Nobody picked it up for three weeks because the person who used to pick it up had moved teams. The fix is boring: a ticket per leaver, assigned by the HR system.

## Notes on detection

DET-0090 did its job. Reputation on the range was clean, which it usually is for a range rented that week. PB-004 already says not to read anything into that.

## Actions

- Leaver tickets from HR, owner Hana Novak, done 2026-05-02
- Rate limit per source on the VPN portal, owner Marit Dahl, done
- Quarterly sweep of contractor accounts against the HR list, owner Yuki Tanabe, first run due July, ran August
