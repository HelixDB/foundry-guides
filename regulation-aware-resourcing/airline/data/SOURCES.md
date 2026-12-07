# Where this guide's data comes from

Fulmar Airways is invented. Its people, roster, flights, loads, training records, manuals, notices, forms, email, Slack and minutes are made up. The real layer is the law in its `regulations` set and quoted in its manual, the accident reports in its `safety-library` set, the airport data in its `stations` table and the facts about London City. Nothing here is operational, legal or regulatory advice, and no part of it is an approved document.

## Made up

| File or folder | What it is | Licence | How it was made |
| --- | --- | --- | --- |
| `data/tables/erp/` and `data/db/seed.sql`, except `stations` and `fdp_limits` | The crew ERP: aircraft, pilots, staff, timetable, flights, loads, duties, positioning bookings, the cover search log, duty counters, the weekly copy of the qualification matrix, absences | Made up for this guide; reuse freely | `scripts/build.mjs`, seed 20261117. The duty counters and the cover search log are worked out from the duties, the flights, the loads, the matrix copy, Part A 7.3 and 7.13 and ORO.FTL.205(b)(1) |
| `data/tables/training/` | The training system's export: `training_events`, `course_catalogue` | Made up for this guide; reuse freely | `scripts/build.mjs`. The course validity periods for OPC, line check and SEP follow ORO.FC.230; the others are invented |
| `data/documents/operations-manual/` | Parts A, B and C of Fulmar's Operations Manual, as PDFs | Made up, with the quoted law below under its own licence | `scripts/documents.mjs`, printed with Chrome |
| `data/documents/flight-ops-email/` | 32 email threads | Made up for this guide; reuse freely | Written by hand, in `scripts/corpus/email.txt` |
| `data/documents/ops-slack/` | 15 days of Slack exports | Made up for this guide; reuse freely | Written by hand, in `scripts/corpus/slack.txt` |
| `data/documents/meetings/` | Minutes, ops call notes and auto-transcripts | Made up for this guide; reuse freely | Written by hand, in `scripts/corpus/meetings.txt` |
| `data/documents/crew-notices/` | Fulmar's crew notices | Made up for this guide; reuse freely | Written by hand, in `scripts/corpus/notices.txt` |
| `data/documents/line-checks/` | Fulmar's line check and training forms | Made up for this guide; reuse freely | Written by hand, in `scripts/corpus/forms.txt` |
| `data/live/` | The email that arrives at 07:40 | Made up for this guide; reuse freely | Written by hand, in `scripts/corpus/live.txt` |

**The company's requirements are invented, and modelled on common practice.** That covers the reporting times (60 and 45 minutes), the 30-minute post-flight time, the 60-minute home standby response, the 8-hour standby window, no planned extension on the day, the order of choice in Part A 7.13, the weekly sync and the rule in Part A 5.7 that the matrix doesn't stand against a form, a notice or an instruction, the restrictions in Part A 5.8, the 90-day EGLC recency in Part C 3.5, the training steps in Part C 3.2 and 3.3, and everything about the steep approach standards SA-1 and SA-2 in Part B 4.7. The regulation leaves reporting times, standby procedures and aerodrome competence methods to the operator's manual, but these particular values are ours. The legal minimum for aerodrome recency is 12 months (ORO.FC.105(c)(1)), and the 90 days is deliberately tighter.

Part B describes no manufacturer's procedure and reproduces no flight manual. Real manufacturers' manuals are proprietary and none is included. The stabilised gates in Part B 4.5 are generic, and the SA-1/SA-2 modification is fiction.

**Names.** Every person is invented, with an `.example` email address. "Fulmar Airways" turned up no airline in a web search or in OpenFlights' airline list (2026-11-03). The flight code `YF` has no entry in OpenFlights' list or in Wikipedia's list of airline codes, which are incomplete, so a real holder is possible but none was found. Aircraft registrations `G-FWxx` are invented: the CAA's G-INFO register couldn't be reached from here to check them against it, so any match with a real aircraft is a coincidence. Prestwick and the Royal Docks are real places: nothing is said of any company there.

## Real

Downloads were read on 2026-11-03 and 2026-11-04. The documents below are checked in as published; the others aren't, only the extracts named.

| What | Used in | Source | Licence | SHA-256 of what was read |
| --- | --- | --- | --- | --- |
| UK Regulation (EU) No 965/2012, Annex III, Subpart FTL and Subpart FC, at true length | `data/documents/regulations/`, as Markdown. The amendment notes and "U.K." extent marks are left out, and nothing else is changed. `scripts/public.mjs` does the conversion | [legislation.gov.uk, Annex III](https://www.legislation.gov.uk/eur/2012/965/annex/III), including the amendments of 30 October 2025 by S.I. 2024/1290 | Open Government Licence v3.0; legislation.gov.uk also reuses EUR-Lex content under Commission Decision 2011/833/EU | `4b88fe7916c2d973…` |
| The same Regulation, Annex IV, CAT.POL.A.200 to CAT.POL.A.255, at true length | `data/documents/regulations/`, the same way. CAT.POL.A.245 is steep approach | [legislation.gov.uk, Annex IV](https://www.legislation.gov.uk/eur/2012/965/annex/IV) | The same | `d84ceac8ec71431f…` |
| ORO.FTL.205(b)(1) Table 2 | `fdp_limits` table and Part A 7.4 | The Annex III page above | The same | `4b88fe7916c2d973…` |
| ORO.FTL.105, .205(d) and (f), .210, .215, .235; ORO.FC.105, .125, .200, .230; CAT.POL.A.245 | Quoted, marked as UK law, in Parts A and B | The Annex III and Annex IV pages above | The same | As above |
| AAIB Aircraft Accident Report 5/2009, BAe 146-200 EI-CZO, London City, 20 February 2007 | `data/documents/safety-library/AAIB AAR 5-2009 BAe 146-200 EI-CZO London City.pdf`, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/5-2009-bae-146-200-ei-czo-20-february-2007) | Open Government Licence v3.0 | `481dd3ba755eb195…` |
| AAIB bulletin, Avro 146-RJ100 G-CFAD, London City, 26 August 2003 | The same folder, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/avro-146-rj100-g-cfad-26-august-2003) | Open Government Licence v3.0 | `5094d36196fcd703…` |
| AAIB bulletin, Avro RJ100 HB-IYU, London City, 18 August 2007 | The same folder, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/avro-rj100-hb-iyu-18-august-2007) | Open Government Licence v3.0 | `7e1ad1b3a312d855…` |
| AAIB bulletin, DHC-8-311 G-JEDE, London City, 29 November 2004 | The same folder, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/dhc-8-311-dash-8-g-jede-29-november-2004) | Open Government Licence v3.0 | `d64b0a2cde16e98d…` |
| AAIB bulletin, ERJ 170-100 G-LCYF, Edinburgh, 25 July 2010 | The same folder, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/erj-170-100-std-embraer-170-g-lcyf-25-july-2010) | Open Government Licence v3.0 | `90a9dc1158dc007b…` |
| AAIB bulletin, ERJ 190-100 SR G-LCYL, London City, 8 October 2018 | The same folder, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/aaib-investigation-to-erj-190-100-sr-embraer-190-g-lcyl) | Open Government Licence v3.0 | `45619bc6d5496b25…` |
| AAIB bulletin, ERJ 190-100 SR G-LCYZ, London City, 11 December 2018 | The same folder, unchanged | [GOV.UK](https://www.gov.uk/aaib-reports/aaib-investigation-to-erj-190-100-sr-embraer-190-g-lcyz) | Open Government Licence v3.0 | `33df8d3ac02d64f8…` |
| Airport identifiers, names, positions, elevations, runways | `stations` table (its `crew_base` and `short_name` are ours); runway lengths in the short Part C briefs | [OurAirports](https://ourairports.com/data/): `airports.csv`, `runways.csv` | Public domain | `6852f06007ec1154…`, `aa9a6644b55709a3…` |
| CS FTL.1.225(b) on standby, CS FTL.1.205(b) on extensions | Paraphrased in Part A 7.8, not reproduced | [CAA, EASA FTL Regulations Combined Document, version 05, 17 July 2019](https://caa.co.uk/publication/download/17414) | Couldn't establish terms for reproduction, so paraphrased. This is the CAA's 2019 combined document: check the current UK text | `0b1a4975913f7ff5…` |
| AMC1 ORO.FC.105(b)(2);(c), aerodrome categories A, B and C | Paraphrased in Part A 5.5 | [CAA regulatory library](https://regulatorylibrary.caa.co.uk/965-2012/Content/Document%20Structure/03%20ORO/3%20AMC/AMC1%20ORO%20FC%20105%20b%202%20c%20Designation.htm) | Paraphrased, as above | `2dfd033b45659e7e…` |
| Safety Notice SN-2026/009, on ORO.FC.105 refresher training | Mentioned in Part A 5.5 | [CAA](https://www.caa.co.uk/data-and-publications/publications/documents/content/sn-2026009/) | Marked for unrestricted distribution; mentioned, not reproduced | `a35b7a8431052650…` |
| London City: runway, declared distances, 5.5 degree ILS and PAPI, hours, airport regulations | Stated as facts in Part C EGLC, in our own words. Part C issue 9 (effective 2026-10-15) cites the cycle in force then, AIRAC 2026-10-01; the values were checked against the 2026-10-29 cycle, linked here, and hadn't changed | [UK AIP, AIRAC 2026-10-29, EGLC AD 2](https://www.aurora.nats.co.uk/htmlAIP/Publications/2026-10-29-AIRAC/html/eAIP/EG-AD-2.EGLC-en-GB.html) | © NATS Limited. Facts only, nothing copied, which is why the AIP entry itself isn't in the corpus: read it there, and never use this guide's values to fly | `b23a418abe9254d2…` |
| ERJ 190-100 SR is a variant, limited to 98 passengers | `aircraft` table and Part B 4.2 | [EASA TCDS A.071, issue 11](https://www.easa.europa.eu/sites/default/files/dfu/certification-type-certificates-docs-aircraft-EASA-TCDS-A.071_(IM)_Embraer_ERJ_190-11-21102010.pdf). The UK data sheet UK.TC.A.00071 lists the same variant | A fact, not copied | `1c175ba7a444f778…` |

The accident reports are about other operators' aircraft and are there as what a safety department keeps: nothing in this guide says anything about those operators, and no invented event is set beside them. Steep approach approval going by aircraft and operator, not by type alone, is from the AIP's airport regulations and CAT.POL.A.245. The type rating labels in `qualification_matrix` (`ERJ170/190`, `ATR42/72`) are written as a training system might hold them, and weren't checked against the licensing endorsement list.

## What a domain expert should look at

- All FDP, rest, duty and flight time limits come from the UK text above. Extensions and standby reductions come from a 2019 CAA document, which may have moved on.
- Fulmar's 60-minute response time, 8-hour window and no-extension rule are one reasonable scheme, not the only one.
- Part A 7.10 lets Crew Control ring a resting pilot between 07:00 and 21:00 to ask them to come in earlier, and they may decline. A real scheme or crew agreement may say otherwise.
- A chief pilot taking a captain off an aerodrome by word of mouth, and a checker writing the same in a form's remarks while passing the check, are how this guide's two decoys come about. A real operator may require it on paper at once: that's what the SMS would want, and the guide's point is that it doesn't always happen.
- Part A 5.8 is written so that such an instruction stands when given. Check it against your own manual.
