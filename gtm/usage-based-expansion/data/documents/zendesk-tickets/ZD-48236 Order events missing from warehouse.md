# Ticket #48236: Order events missing from warehouse

Organization: Vellacott Retail Systems | Requester: Graham Tolliver <graham.tolliver@vellacottretail.example> | Assignee: Ravi Nair | Group: Escalations | Priority: Urgent | Status: Open | Type: Incident | Tags: sev1, replication_slot, data_loss | Channel: Phone | Satisfaction: Offered

## Graham Tolliver, 29 Oct 2026 04:51

Our failover test last night invalidated your replication slot and we now have about nine hours of order events that never reached the warehouse. Finance reconcile against this on Friday. I want an engineer on a bridge now and someone senior to call me.

## Ravi Nair, 29 Oct 2026 05:03

Graham, I'm on it and have opened INC-1482 as a SEV-1. Engineering on the bridge in ten minutes. Sunil Menon is your point of contact from customer success.

## Ravi Nair (internal note), 29 Oct 2026 05:04

All hands. Dan, Sunil: nobody commercial near this account until it's closed please.

## Ravi Nair, 1 Nov 2026 18:30

Update: resnapshot about 70 percent done. Reconciliation continues. Next update 09:00 UTC tomorrow.

## Graham Tolliver, 1 Nov 2026 18:47

We will want to talk about how this happened when you are done.
