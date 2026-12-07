# Ticket #48251: Duplicate rows after resnapshot

Organization: Nutbourne Health | Requester: Andrei Mbatha <andrei.mbatha@nutbournehealth.example> | Assignee: Marisol Vega | Group: Tier 2 | Priority: High | Status: Open | Type: Problem | Tags: resnapshot, duplicates, snowflake, escalated | Channel: Email | Satisfaction: Not offered

## Andrei Mbatha, 30 Oct 2026 08:02

Third time I'm writing about this. After Tuesday's resnapshot of patient_visits the Snowflake table has duplicates, 41,800 rows appear twice. Our analysts built a dashboard on it and the numbers are now wrong in front of the clinical directors. Nobody has replied to my last two messages (28 and 29 Oct, sent to support@ and to Marisol directly). Please respond today.

Andrei Mbatha
Data Engineer, Nutbourne Health
This email is intended for the named recipient only. If you have received it in error please notify the sender and delete it. Nutbourne Health accepts no liability for any loss arising from its use.

## Marisol Vega, 30 Oct 2026 08:44

Hi Andrei,

I'm sorry about the delay, and that you've had to chase. I can only find this message in the queue, so the earlier two may have been caught by a filter; I'll look into that separately.

To investigate, could you tell me what the primary key of patient_visits is in the pipeline's table settings, and whether Snowflake dedupe ("Merge on key") is enabled on the destination? Duplicates after a resnapshot are most often the result of the destination being in append mode.

Marisol

## Andrei Mbatha, 30 Oct 2026 08:59

I have already said all this in the two emails you didn't get. PK is visit_id. Destination mode is Merge. It was Merge before and after. The duplicates have the same visit_id AND different _kw_loaded_at timestamps, 27 Oct 22:14 and 29 Oct 03:50. So someone's loading rows twice.

## Marisol Vega (internal note), 30 Oct 2026 09:20

Checked: the destination's merge key for patient_visits is set to (visit_id, visit_date), not visit_id alone. Someone changed it on 21 Oct (audit: Andrei's colleague, Chiara). If visit_date changed on some rows (it does, rescheduled visits), merge treats them as new rows. The resnapshot is correct. The customer's config is the cause. But he's already angry, and the earlier two emails: found them in our spam quarantine, both came through a relay that scored badly. Telling him straight. Also his message says "the resnapshot" but we should double check the merge key on all tables.

## Marisol Vega (internal note), 30 Oct 2026 09:32

Ravi, can you look at this one before I reply? Customer is tense and the cause is on their side, I want the wording right. Also pls check the quarantine rule, three of his emails in two days.

## Ravi Nair (internal note), 30 Oct 2026 09:50

Looks right to me. Lead with the finding, no blame, offer the fix, which is changing the merge key back and running dedupe SQL, we can give them the statement. Don't offer to resnapshot again, would reproduce nothing and cost them GB. I'll find who owns the spam rule.

## Marisol Vega, 30 Oct 2026 10:12

Hi Andrei, thank you for the detail, it was exactly what I needed and I now have an explanation.

The merge key on the patient_visits destination is currently set to (visit_id, visit_date), and was changed to that on 21 October. Visits that were rescheduled have a different visit_date in the source than the rows already in Snowflake, so the merge treats them as new rows rather than updates. This is why you see the same visit_id with two load timestamps. The resnapshot itself ran correctly.

To fix it: change the merge key back to visit_id only (Pipeline > Destination > Merge key), and then remove the older duplicates in Snowflake. I can send you a statement that keeps the newest row per visit_id. No new resnapshot is needed, so it won't use any more of your processed GB.

I also found your two earlier emails in a quarantine folder on our side, which is why they weren't answered, and we're looking at why.

Marisol

## Andrei Mbatha, 30 Oct 2026 10:41

OK. Chiara did change the key. I'll check with her why. Send me the statement. And please, make sure this doesn't happen again with the emails. I'm not going to chase three times for a patient data issue.

## System, 30 Oct 2026 10:42

Ticket updated. Awaiting internal action: send dedupe statement.
