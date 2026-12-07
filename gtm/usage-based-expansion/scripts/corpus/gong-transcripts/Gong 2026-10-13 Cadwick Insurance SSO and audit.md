# Cadwick Insurance / Kelpwire: SSO and audit

Gong call 8840012774390 | 13 Oct 2026, 15:00 UTC | 3 min | Host: Sunil Menon
Kelpwire: Sunil Menon <sunil.menon@kelpwire.example>, Dan Whitcombe <dan.whitcombe@kelpwire.example>
Cadwick Insurance: Imran Qureshi <imran.qureshi@cadwickinsurance.example>

## Call brief

Sunil and Dan spoke with Imran about SSO configuration and audit logs. Imran mentioned seat allocation across business units. Next steps: Sunil to send audit log guidance.

## 00:00 Getting started

**Sunil Menon** 00:02: Hey Imran, thanks for doing this. Is Holly joining?

**Imran Qureshi** 00:06: No, Holly's in renewal hell with another vendor. It's just me. It's mostly just me, on this.

## 00:16 Seats

**Dan Whitcombe** 00:16: So I'm looking at it, forty six seats, eleven workspaces, that's great footprint. How's adoption across the business?

**Imran Qureshi** 00:28: So. Honestly? We gave everyone a workspace because the CIO wanted to see it in the slide. Claims, actuarial, they've got logins. I run the pipelines, me and one other guy. That's who's in there.

**Dan Whitcombe** 00:43: Oh. Okay. But the volume's strong.

**Imran Qureshi** 00:46: It's one big feed. It's the policy admin system, it's massive and I do it all from my team.

## 00:54 SSO

**Sunil Menon** 00:54: On the SSO piece, you said people get bounced back to the login page on the second try?

**Imran Qureshi** 01:01: Some people. Not me, which is why I didn't believe them. I think it's the ones with the old email alias, from before the rebrand.

**Sunil Menon** 01:13: Yeah that would do it, if the NameID doesn't match the seat's email it creates a loop. Can you send me one example?

**Imran Qureshi** 01:23: I'll send you three. They'll be thrilled.

**Dan Whitcombe** 01:28: Do you guys use Okta for that?

**Imran Qureshi** 01:31: Okta. For most of it. There's a part of underwriting that's on something else that nobody admits to.

**Sunil Menon** 01:39: [laughs] Okay. Let's start with the three.

## 01:44 Audit logs

**Imran Qureshi** 01:44: Audit log retention, I need a year for the examiners. What can you do?

**Sunil Menon** 01:51: Export it, keep it on your side. I'll send you the guidance.
