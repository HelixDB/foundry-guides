# Where this data comes from

Retrieved 2026-11-03 and 2026-11-04, and NVD again on 2026-12-05. `scripts/build.mjs` rebuilds everything here from the downloads below, a seed and the hand-written documents in `scripts/corpus/`. Nothing in `scripts/` fetches anything: the downloads were made by hand, as described.

## Real, public

| File | Origin | Licence | SHA-256 of the download | What was changed |
| --- | --- | --- | --- | --- |
| `tables/threat-intel/known_exploited_vulnerabilities.csv` | [CISA KEV catalogue](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), [CSV](https://www.cisa.gov/sites/default/files/csv/known_exploited_vulnerabilities.csv) | CC0 1.0, as CISA's [licence file](https://www.cisa.gov/sites/default/files/licenses/kev/license.txt) says: "The KEV database is distributed under the Creative Commons 0 1.0 License." It doesn't authorise use of the CISA logo or DHS seal, or imply endorsement. | `9fdbdf9f7a95355c7afe34e86f209e84f51d7fe67b5eb496475fe860b399e6d8` | The `notes` column is removed: it holds third-party links, which the licence says are bound by those sites' own terms. All 1,766 rows are otherwise as published, the newest added 2026-10-30. The same bytes are `known_exploited_vulnerabilities.csv` at [cisagov/kev-data](https://github.com/cisagov/kev-data) commit `7ccba8e`, which is how to get this version now |
| `tables/threat-intel/attack_techniques.csv` | [MITRE ATT&CK](https://attack.mitre.org/) Enterprise v20.0, [STIX bundle](https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack.json) | MITRE's [terms of use](https://attack.mitre.org/resources/legal-and-branding/terms-of-use/), below | `81113ba98afa2928f3dcff62022539f7ce30c315c32e14422f11ff95ce534352` | One row per technique, all 867 including revoked ones, taken from the bundle's `attack-pattern` objects and `revoked-by` relationships. `summary` is the description's first sentence, without its citations. The bundle has since moved to v20.1: this version is the file at the repository's commit `20664a8` |
| `documents/threat-reading/ATT&CK *.md` | The same bundle: T1505.003, T1070.006, T1059.004, T1190, T1105 and T1053.003 | The same | The same | Each technique's whole description and its mitigations, with citation markers removed, and MITRE's notice at the foot |
| `ATTACK-LICENSE.txt` | [The same repository's licence](https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/LICENSE.txt) | As it says | `738144f7fb054722a4ef9d3367c51710341dc12fc574c6ac3a41daaaecd8bf5e` | None |
| `documents/threat-reading/NSA Mitigating Web Shells README.md` | [nsacyber/Mitigating-Web-Shells](https://github.com/nsacyber/Mitigating-Web-Shells), `README.md` | CC0 1.0, as its [licence](https://raw.githubusercontent.com/nsacyber/Mitigating-Web-Shells/master/LICENSE.md) says: "Copyright and Related Rights in the Work worldwide are waived through the CC0 1.0 Universal license." The repository's disclaimer says nothing in it is an endorsement by the US Government | `4aa9c20786dd86304915bef80a987a143954aa6ad0a14914b679791401c6bc3e` | None |
| `documents/threat-reading/NIST SP 800-61r3.pdf` | [NIST SP 800-61 Rev. 3](https://doi.org/10.6028/NIST.SP.800-61r3), April 2025, 48 pages | Not subject to copyright in the United States, as it says. See the note below | `e5593d6bb85daecec7e8d9549400c7b3473bcc3f06e469c82218073afa7fba2d` | None |
| CVE IDs in `tables/soc/vuln_findings.csv` and its database table | [NVD CVE API 2.0](https://services.nvd.nist.gov/rest/json/cves/2.0), by keyword (Apache Tomcat, Atlassian Confluence, Jenkins, nginx, OpenSSH, PostgreSQL, Apache HTTP Server, Microsoft Windows Server 2022, OpenSSL, Microsoft Edge, Oracle Java SE, Linux Kernel), every page, on 2026-12-05. Kept, as `nvd/raw/cves.json`: each CVE published by 2026-11-02 and not rejected, with its keyword, its base score (CVSS 3.1, else 3.0, 4.0 or 2, the primary one first) and its publication date | CVE IDs are public identifiers. Only the ID is used, a severity band worked out from the score, and the publication date, so that no host has a CVE before it was published: no description or score is copied. See the note below | `ee957f7ea516a403a97f1218ca09338690f7c9f677260a4081b716eb6fdb0841`, of `cves.json`. NVD's answers change, so a fetch made later differs | Which host has which CVE, and when, is made up |

**ATT&CK's notice,** reproduced as its licence requires, with the licence itself in `ATTACK-LICENSE.txt`:

> © 2026 The MITRE Corporation. This work is reproduced and distributed with the permission of The MITRE Corporation.

**NVD.** This product uses the NVD API but is not endorsed or certified by the NVD. NVD's own terms page wasn't readable from here, so that notice was read from [a copy of its terms](https://scancode-licensedb.aboutcode.org/nist-nvd-api-tou.html). It says nothing on redistribution, which is why only IDs, a derived band and publication dates are used here, and why CVE-2025-24813's NVD record isn't in the corpus. What the made-up documents say of that CVE was read in that record on 2026-11-04: Tomcat 9.0.0.M1 through 9.0.98 are affected, it needs writes enabled on the default servlet, and partial PUT is on by default. The partial PUT to a `.session` path is as a public write-up describes it ([Akamai](https://www.akamai.com/blog/security-research/2025/mar/march-apache-tomcat-path-equivalence-traffic-detections-mitigations)). KEV added it on 2025-04-01.

**NIST.** Read in the PDF itself on 2026-11-04, on its page 3: "This publication may be used by nongovernmental organizations on a voluntary basis and is not subject to copyright in the United States. Attribution would, however, be appreciated by NIST." It is attributed here. It's haystack, and removing it changes nothing in the answer.

**What couldn't be read.** CISA's advisories (cisa.gov pages and PDFs) and NSA's web shell PDF on media.defense.gov both answered 403 to every route tried from here, so neither is in the corpus, and nothing here is recalled from them. The NSA repository's README is in its place.

**T1100 and T1070.006 in the story.** T1100 really was revoked in favour of T1505.003, which the guide depends on. T1070.006 really is Timestomp. That `touch -r` sets a file's modification time from another file's, and can't set its inode change time, is how the command works on Linux.

## Made up

Everything else is invented, and stands in for what a SOC would really hold. Caldmoor Logistics isn't a real company: a search found no company of that name in freight or logistics. NSF-ISAC, the sharing group in the live document, is invented too. Every person is invented, with an `.example` address where one appears. External addresses are from the RFC 5737 documentation ranges, so no real address is accused of anything.

| Folder or file | What it stands in for | Notes |
| --- | --- | --- |
| `tables/soc/` (and `db/seed.sql`, the same rows) | The CMDB, identity provider, detection catalogue, known-benign register, vulnerability scanner, case tool, SIEM alert store, and the agent harness's tool registry, runs and steps | Same names and columns on both routes. `agent_runs` and `agent_steps` are JSONL as a harness writes them. Field names are modelled on what such systems hold, not on any vendor's export. From `scripts/build.mjs`, one seed |
| `documents/postmortems/` | Incident reviews | Hand-written, in `scripts/corpus/postmortems.txt`. Invented incidents, on real CVEs |
| `documents/run-narratives/` | Analysts' and engineers' notes on runs | Hand-written, in several voices. Each names a run the tables hold, and states that run's facts as the tables do |
| `documents/shift-handovers/` | SOC shift handovers | Hand-written, in several voices |
| `documents/slack/` | Slack channel days | Hand-written, laid out as Foundry's Slack connector writes a channel day |
| `documents/email/` | Email threads | Hand-written, newest message first |
| `documents/meetings/` | Minutes and auto-transcripts | Hand-written. Two are `.txt` auto-transcripts, with their filler |
| `documents/playbooks/` | Runbooks | Hand-written, modelled on common SOC practice. Closure codes (true positive, benign true positive, false positive) are in common use. PB-030 is a PDF the answer doesn't use |
| `documents/memos/` | Decisions from SOC leadership | Hand-written |
| `live/` | The email that arrives after the load | Hand-written. An internal forward of a sharing group's note |

**Real products in made-up facts.** Caldmoor is said to run Apache Tomcat at a vulnerable version, and to be behind on patching it. That is invented, and is a claim about Caldmoor and nobody else. The vulnerabilities themselves are real and public. No real SIEM, EDR, ITSM or threat intelligence vendor is named in the data, and "a large public cloud" is left unnamed on purpose.

**Rules.** No regulation or standard decides this guide's answer. "Alike", and how exceptions are scoped, are Caldmoor's own, invented and modelled on common practice.

**How KEV reaches the answer.** As itself, as a table: the scanner has CVE-2025-24813 open on the host, and KEV lists it. It adds a reason not to close: the door the sev-1 came through is still open on this host. It doesn't choose the first step or the owner. `verify.mjs` says what changes without it.

**What an expert should check.** Whether a head of SOC would believe the agent kept closing on the tree after a sev-1 (the memo addresses only the exception and the sweep, and the postmortem's action on "decisive" has no date). Whether a Tomcat fleet would stay on 9.0.98 for two months after one host was exploited (the guide's reason is a rate engine freeze). Whether the tomcat user could write to the job's folder on hosts like these. Whether an EDR's file timeline would report the filesystem's modification time as this one does.

**`verified/`** isn't data: real runs write it, and nothing here edits it.

## What verify proves, and what it doesn't

`scripts/verify.mjs` reads these files, and shares nothing with `build.mjs` but `_shared/lib.mjs`. It works out what the tables say on their own, proves each deciding line is in its document and within what the Analyst can read, works out the answer with each source removed, and proves what the live document changes. It also checks the data for slips no SOC's own records would hold: a host with two names, a sign-in after the scenario's now, an alert the agent closed before its run ended or without a run, a verdict past the target the documents state, a verdict or case lead from someone on leave, a CVE seen before it was published, a false-positive rate the alerts don't give, a narrative's timing its run's steps don't match. It reads the documents' lines as text: it proves they're there and reachable, not that a run will read them. That needs a real run, and `guide.json`'s `verified.real_stack` says whether one has happened.
