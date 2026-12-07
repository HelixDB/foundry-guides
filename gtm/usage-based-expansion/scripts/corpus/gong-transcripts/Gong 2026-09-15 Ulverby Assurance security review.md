# Ulverby Assurance / Kelpwire: security review

Gong call 8839131002558 | 15 Sep 2026, 10:00 UTC | 21 min | Host: Dan Whitcombe
Kelpwire: Dan Whitcombe <dan.whitcombe@kelpwire.example>, Hannah Brandt <hannah.brandt@kelpwire.example>
Ulverby Assurance: Malik Ebner <malik.ebner@ulverbyassurance.example>, Efua Kessler <efua.kessler@ulverbyassurance.example>, Beatrix (CISO, joined by phone)

## Call brief

Dan and Hannah took Ulverby Assurance through Kelpwire's security posture at the request of their CISO. Topics included the SOC 2 report, sub-processors, encryption, SSO and audit logging. Next steps: Dan to send the latest SOC 2 report and sub-processor list; Ulverby to confirm timeline for completing the review.

## 00:00 Joining

**Dan Whitcombe** 00:06: Morning Malik. Morning Efua. We're, I think we're just waiting for one more?

**Malik Ebner** 00:11: Yes. Beatrix is going to dial in. She's on the, she's in the car. She's not driving, she's being driven. [laughs]

**Efua Kessler** 00:18: She said ten past, so.

**Hannah Brandt** 00:21: That's fine. Malik, I saw the thing about your move, did the office go to Leeds in the end?

**Malik Ebner** 00:27: No, Manchester. Leeds fell through, the landlord wanted a, a personal guarantee from someone and nobody on the board would sign it.

**Hannah Brandt** 00:35: Oh dear. That's a very board thing.

**Malik Ebner** 00:38: It is exactly a board thing.

**Unknown Speaker** 00:52: Hello? Can you hear me? Hello?

**Malik Ebner** 00:55: Beatrix, yes, we can hear you.

**Unknown Speaker** 00:58: There's a tunnel, I'm going to lose you in a tunnel. Go ahead, I'll listen.

## 01:40 How she wants to run it

**Unknown Speaker** 01:40: Let me say how I would like to do this, and then Malik can correct me. I have your questionnaire back, I have the SOC 2 report from May, and I've read the sub-processor list. I haven't read the DPA yet. What I want from this call is not a presentation, I have had the presentation, I want to ask you the questions I do not trust the document on.

**Dan Whitcombe** 02:08: Sure. That's fair. Hannah's the one who can speak to how it works day to day, and if there's something I can't answer I'll say I can't and we'll get you it in writing.

**Unknown Speaker** 02:18: Good. I prefer that to a confident answer.

## 02:30 Where the data lives

**Unknown Speaker** 02:30: First one. When our change data goes through your pipeline, is it stored. Anywhere. At all.

**Hannah Brandt** 02:39: It's buffered. In transit the events sit in a queue in your pipeline's region, encrypted at rest, for up to seven days by default, in case the destination is down. It isn't a database, nobody queries it. After delivery it's deleted on a rolling basis. You can shorten the retention in the pipeline settings, minimum is, I think it's one day.

**Unknown Speaker** 03:08: Who can read that queue.

**Hannah Brandt** 03:10: Customers can't, and operators can't in the normal course of things. There's a break-glass process for incident response, it's in the report, it's logged, it needs two people.

**Unknown Speaker** 03:24: "In the normal course of things." Hm. I'm going to ask you to say that more definitely in writing. Is there any access without the two people.

**Hannah Brandt** 03:34: Not that I'm aware of. I'd like to be careful, I don't build it. I can get you the exact wording from the security team.

**Unknown Speaker** 03:42: Please. That's what I'm testing.

**Efua Kessler** 03:46: Can I ask, are the payloads, the actual row contents, are they ever in your logs. We had a vendor last year where a stack trace had a customer's date of birth.

**Hannah Brandt** 03:57: No row values in logs. Column names, table names, yes. Error messages can include a primary key value in some cases, so if your keys are sensitive, a national insurance number as a key, say, tell us.

**Efua Kessler** 04:12: Our policy numbers are keys.

**Hannah Brandt** 04:14: Policy numbers are fine I'd think. Are they sensitive?

**Efua Kessler** 04:18: They are, um, quite widely printed on paper. So not secret.

**Unknown Speaker** 04:23: We'll treat them as internal. Move on.

## 06:10 Sub-processors

**Unknown Speaker** 06:10: The sub-processor list. There are eleven. I counted. Two are listed with "various". What is "various".

**Dan Whitcombe** 06:22: Um. I'd have to look at the, hm, can you tell me which two?

**Unknown Speaker** 06:27: The support tooling and the, um, the email provider. "Various regions."

**Dan Whitcombe** 06:35: I think that's, I think it means the vendor operates in multiple regions and we haven't pinned it. I don't want to guess for the support tool. Hannah?

**Hannah Brandt** 06:44: The support tool, the ticket data stays in the EU for EU customers. I believe that. I can't swear to the email provider.

**Unknown Speaker** 06:54: Then it's a gap, not a problem. Write it down, Malik.

**Malik Ebner** 06:57: Writing it.

**Dan Whitcombe** 06:59: And if it helps, we do notify thirty days ahead of a sub-processor change. That's in the DPA section, I think it's seven point two.

**Unknown Speaker** 07:08: I have not read the DPA.

**Dan Whitcombe** 07:10: Right. Of course. [laughs] Sorry.

## 09:00 SSO, roles, audit

**Efua Kessler** 09:00: We use Okta. I assume you do SAML. Do you do SCIM, and does SCIM remove a person's API keys when it deprovisions them.

**Hannah Brandt** 09:11: SAML and SCIM both, yes. And when SCIM deprovisions a user, their access is revoked straight away and the keys they created are disabled. The pipelines keep running though, which is, some people find that surprising. The pipeline doesn't belong to a key.

**Efua Kessler** 09:30: That's good. Actually that's the right way round. We had the other one where a leaver's token took the whole sync down.

**Hannah Brandt** 09:38: That does happen. Not here.

**Efua Kessler** 09:41: And audit logs. How long, and can I export them to our SIEM.

**Hannah Brandt** 09:47: Twelve months in the product, there's an export, there's an API. There isn't a native push to a SIEM yet. People poll the API.

**Efua Kessler** 09:57: So it's a poll.

**Hannah Brandt** 09:58: It's a poll, yeah.

**Unknown Speaker** 10:03: Is a poll acceptable to us, Efua.

**Efua Kessler** 10:05: It's, it's not great, it's acceptable. I'd rather have a push. I'll write the poll job. It's a day.

**Unknown Speaker** 10:14: Put it as a condition anyway. Not a blocker, a condition.

## 14:30 Encryption and keys

**Unknown Speaker** 14:30: Encryption. At rest is AES-256, in transit TLS 1.2 or higher, I read that. Who holds the keys.

**Dan Whitcombe** 14:40: So there's, um, customer-managed keys on the enterprise plan. Which you're not on.

**Unknown Speaker** 14:46: I know we're not on it. I am asking so that I can write down that we aren't.

**Dan Whitcombe** 14:52: Right. Understood. So on your plan the keys are ours, per region, rotated yearly. If customer-managed keys are going to be a requirement, I'd rather know now than at renewal.

**Unknown Speaker** 15:04: It's not a requirement this year. I'll put it in the risk register as "accepted, revisit". That's all this is.

**Dan Whitcombe** 15:11: That's fine.

**Malik Ebner** 15:13: To be clear to everyone, this is a, this is a review for the policy, it's not like we're going to rip anything out. We've been on this for two years.

**Unknown Speaker** 15:21: Malik, let me do my job in my own call.

**Malik Ebner** 15:24: Of course. Sorry.

**Efua Kessler** 15:26: [laughs quietly]

## 18:40 Incidents

**Unknown Speaker** 18:40: Last one for me, and then I will go and drive myself to the actual building. Your status page shows an incident in March, a delayed delivery in Frankfurt. Did we have customers affected. I mean us.

**Hannah Brandt** 18:55: I looked before the call. You had one pipeline in Frankfurt and it had about forty minutes of delay. No data loss. Support wrote to your admin.

**Malik Ebner** 19:05: I think I remember. Pawel got paged and it fixed itself.

**Unknown Speaker** 19:10: I don't remember it. That's a problem with our process, not yours. Fine.

**Unknown Speaker** 19:16: So. What I need. SOC 2, the current one not the May one if there is a newer one. The sub-processor "various" lines in writing. The wording on operator access. A statement on the poll. Is that the list, Malik?

**Malik Ebner** 19:30: That's the list. Plus the DPA, which Beatrix hasn't read.

**Unknown Speaker** 19:34: I will read it this week.

**Malik Ebner** 19:36: She said that in July.

**Unknown Speaker** 19:38: Malik.

**Malik Ebner** 19:39: Sorry.

**Dan Whitcombe** 19:41: We'll send all of that by Friday. I can't promise the operator access wording by Friday because it's another team, but the rest, yes.

**Unknown Speaker** 19:50: Thank you. I'm, I'm in the building. Goodbye.

**Dan Whitcombe** 19:53: Thank you, Beatrix.

## 20:10 After

**Malik Ebner** 20:10: She's like that with everyone. She liked you. I can tell because she didn't say.

**Dan Whitcombe** 20:16: [laughs] Good to know. Do you have a date she needs it by? Or is the review open ended?

**Malik Ebner** 20:24: I honestly don't know. There's a committee. It meets, I think, quarterly. Maybe it met already. I'll find out.

**Efua Kessler** 20:32: It's the third Thursday.

**Malik Ebner** 20:34: Of which month?

**Efua Kessler** 20:35: I don't know. Third Thursday of something.

**Hannah Brandt** 20:38: [laughs] We'll send it Friday and you can sort the committee.

**Malik Ebner** 20:42: Deal. Thanks both.
