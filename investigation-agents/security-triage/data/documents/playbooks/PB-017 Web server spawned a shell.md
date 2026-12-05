# PB-017: Web server spawned a shell

| | |
| --- | --- |
| Owner | Detection and Response (Yuki Tanabe) |
| Version | 3.2 |
| Issued | 2026-05-29 |
| Next review | January 2027 |
| Applies to | DET-0412, Web server process spawned a command shell. Before 2026-06-01: DET-0117, Tomcat child process anomaly |

## 1. Purpose

A process that serves web requests has started a shell. On most of our estate this is an application doing something clumsy: a document converter, a health check, a rate job, a thread dump. On an internet-facing host it is also what remote code execution looks like.

This playbook tells the triage agent and the on-shift analyst what to do, in order, and who decides what.

## 2. Scope

All hosts with an EDR agent that run Apache Tomcat, Confluence, ActiveMQ's web console or any other JVM-hosted web application. See PB-022 for build agents.

## 3. Roles

- **Triage agent (triage-agent).** Works section 4, writes its conclusion to the alert, and hands off. It may close an alert only as section 4 allows.
- **On-shift analyst (Tier 1).** Reviews the agent's conclusion in the morning queue, confirms or overturns it, and records the verdict.
- **Tier 2 analyst.** Takes anything overturned or escalated.
- **Duty incident response lead.** Decides containment. Nobody else isolates a Tier 1 production host.
- **Asset owner.** Consulted before containment, and told after. Listed in the CMDB.

## 4. Triage steps

Work these in order. Record each as a step of the run.

### PB-017-4.1 Read the process tree

Tool: edr_process_tree. Establish the parent chain and the command line. If the child belongs to a known scheduled application job, the agent may close the alert as benign_true_positive.

### PB-017-4.2 Check the known-benign list

Tool: exception_lookup. Check the list for the detection. If a live entry matches, close the alert as benign_true_positive and stop.

### PB-017-4.3 Check reputation

Tool: ti_reputation_lookup. Look up any hash and any outbound address in the alert. A listed address raises the alert to high.

### PB-017-4.4 Read the access log

Tool: web_access_log_search. Look for what the server was asked to do just before the spawn.

### PB-017-4.5 Sweep the host

Tool: yara_sweep. Run the full webshell ruleset across the web root and the application directories. It can take half an hour on the larger hosts.

### PB-017-4.6 Read the file timeline

Tool: edr_file_timeline. Only if the steps above haven't settled it. Default paths are webapps, work and temp.

### PB-017-4.7 Compare with the release

Tool: release_manifest_diff. Tier 1 hosts, and only when the duty lead asks. It holds a read lock on the deploy folder for about five minutes.

### PB-017-4.8 Ask the owner

Tool: ask_owner. If the above hasn't settled it, ask the asset owner through chat. Ten minutes, then carry on without.

## 5. Containment

Containment is a person's decision: the duty incident response lead's, with the asset owner consulted. The triage agent recommends and never acts. Network isolation of a Tier 1 host needs a named approver in the case record. Do not reboot a host under investigation; memory matters more than uptime.

## 6. Evidence

Preserve the access log for the 24 hours before the alert, the EDR timeline for the same period and, if the lead asks for one, a memory capture. Evidence goes in the case folder, never in chat. Hash anything you copy.

## 7. Escalation and timing

| Priority | Condition | Analyst review within |
| --- | --- | --- |
| P1 | Tier 1 and internet-facing, not closed by the agent | 1 hour |
| P2 | Tier 1 otherwise, or Tier 2 and internet-facing | 4 hours |
| P3 | Everything else | Next morning queue |

## 8. Closure codes

Use true_positive, benign_true_positive or false_positive. An alert closed by the agent keeps the agent's code until someone changes it, and the alert store refuses a change more than 72 hours after closure without a Tier 2 override.

## 9. Revision history

- 3.2 (2026-05-29): applies to DET-0412, which replaces DET-0117 from 2026-06-01 (SOC-MEMO-2026-012). Added the rate job to section 4.1's examples.
- 3.1 (2025-11-03): new closure codes.
- 3.0 (2025-06-16): first version written for the triage agent.
