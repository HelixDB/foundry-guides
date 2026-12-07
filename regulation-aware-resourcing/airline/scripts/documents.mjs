// The documents of Fulmar Airways, an invented airline. Its Operations Manual is printed
// here as PDFs, with quotations from UK law marked and verbatim (data/SOURCES.md says where
// each was read), and every company requirement invented, modelled on common practice.
// Its email, Slack, minutes, notices and forms were written by hand and are in
// scripts/corpus/, one bundle a set: each document starts at a line "=== <file name>".
// scripts/public.mjs fetches the real public documents, which this leaves alone.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { htmlToPdf } from "../../../_shared/lib.mjs";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const p = (...ts) => ts.map((t) => `<p>${t}</p>`).join("\n");
const h2 = (t) => `<h2>${esc(t)}</h2>`;
const h3 = (t) => `<h3>${esc(t)}</h3>`;
const ol = (...ts) => `<ol>${ts.map((t) => `<li>${t}</li>`).join("")}</ol>`;
const ul = (...ts) => `<ul>${ts.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const table = (head, rows) =>
  `<table><thead><tr>${head.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;
const law = (ref, ...ts) =>
  `<blockquote style="border-left:2pt solid #777;margin:3mm 0;padding:1mm 4mm;font-size:9.5pt"><p class="meta">${esc(ref)} (UK law, quoted)</p>${ts
    .map((t) => `<p>${t}</p>`)
    .join("")}</blockquote>`;
const front = (part, title, issue, effective) =>
  `<p class="meta">Fulmar Airways Ltd. Operations Manual ${esc(part)}. ${esc(issue)}. Effective ${esc(effective)}. Uncontrolled when printed. Fulmar Airways is an invented airline: this manual is sample data for a demonstration, not an approved document and not for operational use.</p><h1>${esc(title)}</h1>`;
const amendment = (rows) =>
  h3("Amendment record") + table(["Revision", "Effective", "Summary"], rows);

const REG = "UK Regulation (EU) No 965/2012, Annex III";

function partA7({ SECTORS, TABLE_2 }) {
  return [
    front(
      "Part A",
      "Chapter 7: Flight and duty time limitations and rest requirements",
      "Issue 6, Revision 3",
      "2026-10-11",
    ),
    amendment([
      [
        "R3",
        "2026-10-11",
        "7.13 reallocation order restated; 7.8 home standby window aligned with the NW26-A programme.",
      ],
      ["R2", "2026-03-15", "Positioning report time added to 7.3."],
      ["R1", "2025-10-12", "Fatigue report form moved to the crew portal."],
    ]),
    h2("7.1 Status and application"),
    p(
      "This chapter is Fulmar Airways' flight time specification scheme under ORO.FTL.125. It applies to every flight and cabin crew member and to everyone who prepares or changes a roster, including the duty controllers in Crew Control.",
      "Where this chapter quotes the regulation, the regulation governs. Where it sets a company requirement it may be stricter than the regulation, never less strict. Nothing here stops a commander or a crew member declaring themselves unfit through fatigue (7.14).",
    ),
    h2("7.2 Definitions"),
    law(
      `${REG}, ORO.FTL.105`,
      "(10) ‘duty’ means any task that a crew member performs for the operator, including flight duty, administrative work, giving or receiving training and checking, positioning, and some elements of standby;",
      "(12) ‘flight duty period (“FDP”)’ means a period that commences when a crew member is required to report for duty, which includes a sector or a series of sectors, and finishes when the aircraft finally comes to rest and the engines are shut down, at the end of the last sector on which the crew member acts as an operating crew member;",
      "(18) ‘positioning’ means the transferring of a non-operating crew member from one place to another, at the behest of the operator, excluding: the time of travel from a private place of rest to the designated reporting place at home base and vice versa, and the time for local transfer from a place of rest to the commencement of duty and vice versa;",
      "(20) ‘reserve’ means a period of time during which a crew member is required by the operator to be available to receive an assignment for an FDP, positioning or other duty notified at least 10 hours in advance;",
      "(21) ‘rest period’ means a continuous, uninterrupted and defined period of time, following duty or prior to duty, during which a crew member is free of all duties, standby and reserve;",
      "(24) ‘sector’ means the segment of an FDP between an aircraft first moving for the purpose of taking off until it comes to rest after landing on the designated parking position;",
      "(25) ‘standby’ means a pre-notified and defined period of time during which a crew member is required by the operator to be available to receive an assignment for a flight, positioning or other duty without an intervening rest period;",
      "(27) ‘other standby’ means a standby either at home or in a suitable accommodation;",
    ),
    p(
      "In this manual, <b>home standby</b> is other standby. A <b>rotation</b> is the series of sectors rostered as one FDP, and the crew system names it by its duty pattern and date. An <b>open position</b> is a seat on a rotation with nobody who can fill it. All times in the roster and in the crew system are UTC.",
    ),
    h2("7.3 Reporting and post-flight times"),
    p(
      "ORO.FTL.205(a)(1) and ORO.FTL.210(c) leave these to the operator. Fulmar's are:",
    ),
    table(
      ["Case", "Time", "Applies to"],
      [
        [
          "Report for a rotation, operating the first sector",
          "60 minutes before the first sector's STD",
          "E190 and ATR 72, every station",
        ],
        [
          "Report to position on a Fulmar flight before operating",
          "45 minutes before the positioning flight's STD",
          "All crew",
        ],
        [
          "Latest arrival of a positioning flight",
          "On blocks at least 60 minutes before the STD of the first operated sector",
          "All crew",
        ],
        [
          "Post-flight duty",
          "30 minutes after on-blocks of the last sector",
          "E190 and ATR 72",
        ],
      ],
    ),
    p(
      "Positioning report time: 45 minutes. Operating report time: 60 minutes. Post-flight duty: 30 minutes. Connection after positioning: 60 minutes. The crew system's duty record carries the report time each rostered duty works out to. For a rotation that is open, its cover search works out the same thing for each pilot it can offer and logs what it found (cover_search): the way in, the report time, the FDP and its limit, and what moving that pilot does to their own rotation. It works from the roster, the duty counters and its weekly copy of the matrix (5.7). The FDP ends at the last sector's on-blocks: post-flight duty counts as duty but not as FDP.",
    ),
    h2("7.4 Basic maximum daily FDP"),
    law(
      `${REG}, ORO.FTL.205(b)(1)`,
      "The maximum daily FDP without the use of extensions for acclimatised crew members shall be in accordance with the following table:",
    ),
    table(
      [
        "Start of FDP at reference time",
        ...SECTORS.map((s) => (s === 2 ? "1–2 Sectors" : `${s} Sectors`)),
      ],
      TABLE_2.map(([from, to, row]) => [`${from}–${to}`, ...row.split(" ")]),
    ),
    p(
      "Fulmar's network lies within one time zone band and crew stay acclimatised to it, so Table 2 is the only table Crew Control uses. The number of sectors is the number the crew member will operate: a positioning flight is not one (7.7). The crew system holds the table as a reference table, fdp_limits, and writes the limit for each rostered duty on its duty record.",
      "Worked example, away from any real roster: a crew member reports at 0740 to operate three sectors. Table 2 gives 12:30, so the last of the three sectors must be on blocks by 2010.",
    ),
    h2("7.5 Extensions without in-flight rest"),
    law(
      `${REG}, ORO.FTL.205(d)`,
      "(1) The maximum daily FDP may be extended by up to 1 hour not more than twice in any 7 consecutive days. In that case: (i) the minimum pre-flight and post-flight rest periods shall be increased by 2 hours; or (ii) the post-flight rest period shall be increased by 4 hours.",
      "(3) The use of the extension shall be planned in advance, and shall be limited to a maximum of: (i) 5 sectors when the WOCL is not encroached; or (ii) 4 sectors, when the WOCL is encroached by 2 hours or less; or (iii) 2 sectors, when the WOCL is encroached by more than 2 hours.",
    ),
    p(
      "Fulmar plans extensions only when a roster is published. <b>Crew Control shall not plan an extension for a crew member called from standby, positioned on the day of operation or reassigned on the day of operation.</b> On the day, the limit for such a crew member is the Table 2 value, less any reduction under 7.8.",
    ),
    h2("7.6 Commander's discretion"),
    law(
      `${REG}, ORO.FTL.205(f)(1)`,
      "The conditions to modify the limits on flight duty, duty and rest periods by the commander in the case of unforeseen circumstances in flight operations, which start at or after the reporting time, shall comply with the following: (i) the maximum daily FDP which results after applying points (b) and (e) of point ORO.FTL.205 or point ORO.FTL.220 may not be increased by more than 2 hours unless the flight crew has been augmented, in which case the maximum flight duty period may be increased by not more than 3 hours;",
    ),
    p(
      "Discretion belongs to the commander and starts at or after reporting. It is not a planning tool. A duty controller shall not assign a duty that can only be completed by using it.",
    ),
    h2("7.7 Positioning"),
    law(
      `${REG}, ORO.FTL.215`,
      "If an operator positions a crew member, the following shall apply: (a) positioning after reporting but prior to operating shall be counted as FDP but shall not count as a sector; (b) all time spent on positioning shall count as duty period.",
    ),
    p(
      "So a crew member who positions and then operates starts their FDP when they report to position, and that start time selects the row of Table 2. The column is chosen by the sectors they will operate, leaving the positioning flight out. The whole of the wait between flights counts.",
      "Positioning on the day is by a passenger seat on a Fulmar flight. The flight deck jump seat may be used with the commander's agreement if no passenger seat is open. A positioning crew member wears uniform and does not carry out any operating task.",
      "Road positioning is permitted where it is quicker, and is counted the same way, but a duty controller should expect a road journey to be slower than the timetable for any pairing of Fulmar's bases.",
      "Positioning after operating, with no further sector, counts as duty but not as FDP, and the rest period that follows runs from the end of that positioning.",
    ),
    h2("7.8 Standby"),
    p(
      "The certification specification CS FTL.1.225(b) sets the terms of standby other than airport standby, and this scheme follows it. In summary: home standby lasts at most 16 hours and a quarter of it counts as duty for ORO.FTL.210. Standby ends when the crew member reports. If that is within its first 6 hours, the maximum FDP counts from reporting. If it is later, the maximum FDP is reduced by the standby time beyond 6 hours. Where standby starts between 23:00 and 07:00, the time between those hours does not count towards that reduction until the crew member is contacted.",
    ),
    p(
      "Fulmar's standby is home standby, in a window of 8 hours shown on the roster, and there is no airport standby in the NW26-A programme.",
      "<b>Response time: a crew member on home standby shall be able to report within 60 minutes of being called.</b> The call may give a later report time. A duty assigned from standby must report within the window: once the window has ended the crew member is released, and is not available for a duty reporting after it.",
      "Bases hold standby only as shown on the roster. In NW26-A an E190 commander is on early home standby at Aberdeen, Edinburgh and Manchester, and there is no E190 commander on standby at George Best Belfast City Airport. Belfast City is covered by positioning a crew member in or, failing that, by leaving the position open.",
      "A standby crew member may be assigned any duty they are qualified for, including one released by a reassignment under 7.13. A restriction on one aerodrome does not stop them flying to another.",
    ),
    h2("7.9 Reserve"),
    p(
      "A reserve day (RES on the roster) is not standby. By the definition in 7.2 an assignment from reserve must be notified at least 10 hours in advance, so a reserve crew member cannot cover a position reporting within the next 10 hours.",
    ),
    h2("7.10 Rest periods and days off"),
    law(
      `${REG}, ORO.FTL.235`,
      "(a)(1) The minimum rest period provided before undertaking an FDP starting at home base shall be at least as long as the preceding duty period, or 12 hours, whichever is greater.",
      "(b) The minimum rest period provided before undertaking an FDP starting away from home base shall be at least as long as the preceding duty period, or 10 hours, whichever is greater. This period shall include an 8-hour sleep opportunity in addition to the time for travelling and physiological needs.",
      "(d) Flight time specification schemes shall specify recurrent extended recovery rest periods to compensate for cumulative fatigue. The minimum recurrent extended recovery rest period shall be 36 hours, including 2 local nights, and in any case the time between the end of one recurrent extended recovery rest period and the start of the next extended recovery rest period shall not be more than 168 hours.",
    ),
    p(
      "The crew system's duty counters give each crew member's earliest report after rest. A rostered day off (OFF) is not available to Crew Control. A crew member on a day off may volunteer to work only once the options in 7.13 are exhausted, and never so as to shorten a recurrent extended recovery rest period.",
      "A crew member resting before a later duty may be telephoned between 07:00 and 21:00 to bring that duty forward, provided their minimum rest is complete by the new report time. They are not obliged to answer during rest and may decline.",
    ),
    h2("7.11 Cumulative limits"),
    law(
      `${REG}, ORO.FTL.210`,
      "(a) The total duty periods to which a crew member may be assigned shall not exceed: (1) 60 duty hours in any 7 consecutive days; (2) 110 duty hours in any 14 consecutive days; and (3) 190 duty hours in any 28 consecutive days, spread as evenly as practicable throughout that period.",
      "(b) The total flight time of the sectors on which an individual crew member is assigned as an operating crew member shall not exceed: (1) 100 hours of flight time in any 28 consecutive days; (2) 900 hours of flight time in any calendar year; and (3) 1 000 hours of flight time in any 12 consecutive calendar months.",
      "(c) Post-flight duty shall count as duty period. The operator shall specify in its operations manual the minimum time period for post-flight duties.",
    ),
    p(
      "The crew system's duty counters hold each crew member's running totals. A duty controller adds the new duty, positioning included, before assigning it.",
    ),
    h2("7.12 Disruptive schedules"),
    p(
      "Fulmar's scheme treats early starts, late finishes and night duties as the early type of disruptive schedule, in line with ORO.FTL.105(8). The roster team plans no more than three consecutive early starts for any crew member. This limit is a rostering rule and does not bind a duty controller on the day, though the controller should note it on the fatigue log.",
    ),
    h2("7.13 Reallocation on the day of operation"),
    p(
      "When a crew member cannot operate, the duty controller on the crew desk chooses the cover. The controller shall first satisfy themselves that the replacement is qualified for that flight and tail (Chapter 5, Part B and Part C) and that the duty is legal under this chapter with positioning counted. Among the options that pass, the controller shall choose by this order:",
    ),
    ol(
      "the option leaving the fewest operating sectors uncovered;",
      "then the fewest passengers on the sectors left uncovered;",
      "then the fewest crew positioned;",
      "then the fewest crew reassigned.",
    ),
    p(
      "Taking a crew member off their own rotation counts as uncovering it unless someone qualified and legal can take it. A standby crew member who takes the rotation released this way is one crew member reassigned. An office or ground day may be given up for flying, and uncovers nothing. A controller may not leave a position open while an option above remains.",
      "The crew system's cover search (7.3) lists the options it can see, swaps included, in this order. The duty controller makes the allocation and records it in the crew system. Crew Control's advice, however it was prepared, does not replace that decision, and the commander retains their authority under ORO.FC.105 and CAT.GEN.MPA.",
    ),
    h2("7.14 Fatigue"),
    p(
      "Crew shall report fatigue through the crew portal, and a crew member who considers themselves unfit through fatigue shall say so. No crew member will be disciplined for a report made in good faith. Fatigue reports reach the Fatigue Safety Action Group each month, and the group's findings are shared by crew notice.",
    ),
    h2("7.15 Fatigue management training"),
    p(
      "ORO.FTL.250 applies. Training is recorded under course code FAT and repeats every 24 months for crew and for everyone in Crew Control.",
    ),
    h2("7.16 Records"),
    p(
      "ORO.FTL.245 requires records of flight times, duty and rest periods to be kept for 24 months. The crew system holds them. Crew may read their own at any time through the crew portal.",
    ),
  ].join("\n");
}

function partA5() {
  return [
    front(
      "Part A",
      "Chapter 5: Crew qualification and recency",
      "Issue 6, Revision 2",
      "2026-10-11",
    ),
    amendment([
      [
        "R2",
        "2026-10-11",
        "5.5 records CAA Safety Notice SN-2026/009 on refresher familiarisation.",
      ],
      ["R1", "2025-10-16", "5.3 and 5.5 revised for the amended ORO.FC.105."],
    ]),
    h2("5.1 Application"),
    p(
      "This chapter says what a pilot must hold before Crew Control may assign them to fly. It is a summary for the crew desk. The qualification matrix (5.7) is the working record, and it is not the whole of it.",
    ),
    h2("5.2 Crew composition"),
    law(
      `${REG}, ORO.FC.200(a)`,
      "There shall not be more than one inexperienced flight crew member in any flight crew.",
    ),
    p(
      "A pilot is inexperienced at Fulmar until they have 100 hours and 10 sectors on type after line release. The rostering system will not pair two.",
    ),
    h2("5.3 Designation as commander"),
    law(
      `${REG}, ORO.FC.105(b)`,
      "The operator shall only designate a flight crew member to act as pilot-in-command/commander if he/she has: (1) the minimum level of experience specified in the operations manual; (2) adequate knowledge of the route or area to be flown and of the aerodromes, including alternate aerodromes, facilities and procedures to be used; (3) in the case of multi-crew operations, completed an operator’s command course if upgrading from co-pilot to pilot-in-command/commander.",
    ),
    h2("5.4 Recurrent checks"),
    law(
      `${REG}, ORO.FC.230`,
      "(b)(3) The operator proficiency check remains valid for 6 consecutive months except as provided for in point (4).",
      "(c) Each flight crew member must complete a line check on the aircraft which remains valid for 12 calendar months.",
      "(d) Each flight crew member must complete recurrent training and checking on the location and use of all emergency and safety equipment carried on board the aircraft. This remains valid for 12 calendar months.",
    ),
    table(
      ["Check", "Code", "Validity at Fulmar", "Where it shows"],
      [
        ["Operator proficiency check", "OPC", "6 months", "opc_valid_to"],
        ["Licence proficiency check", "LPC", "12 months", "lpc_valid_to"],
        ["Line check", "LC", "12 calendar months", "line_check_valid_to"],
        [
          "Emergency and safety equipment",
          "SEP",
          "12 calendar months",
          "sep_valid_to",
        ],
        ["Modular CRM", "CRM", "12 calendar months", "crm_valid_to"],
        [
          "Class 1 medical",
          "",
          "As the certificate states",
          "medical_valid_to",
        ],
      ],
    ),
    p(
      "A pilot with any of these out of date on the day of the flight is not available to fly. Licence recency under Part-FCL is the pilot's own responsibility and is monitored by the rostering system.",
    ),
    h2("5.5 Route and aerodrome competence"),
    law(
      `${REG}, ORO.FC.105(c)`,
      "In the case of commercial operations of aeroplanes and helicopters, the pilot-in-command or commander, or the pilot to whom the conduct of the flight may be delegated, must have had initial familiarisation training on the route or area to be flown and aerodrome, facilities and procedures, and must maintain this knowledge by: (1) operating at least once on the aerodrome within a 12 month period; (2) operating at least once to the route or area within a 36 month period.",
    ),
    p(
      "AMC1 ORO.FC.105(b)(2);(c) has the operations manual categorise every aerodrome as A, B or C. Before a category B aerodrome the commander is briefed or self-briefs. Before a category C aerodrome the commander is briefed and visits as an observer, undertakes instruction in a suitable FSTD, or both. The CAA's Safety Notice SN-2026/009 of 24 July 2026 confirms that a written airfield briefing such as Part C may serve as refresher training but that the AMC continues to apply for categories B and C.",
      "The 12-month rule above is the legal floor. Part C sets a tighter window where Fulmar's risk assessment asks for one, and the Part C entry for an aerodrome governs.",
    ),
    table(
      ["Aerodrome", "ICAO", "Category at Fulmar", "Why"],
      [
        [
          "London City",
          "EGLC",
          "C",
          "5.5 degree approach, short runway, steep approach approval by tail",
        ],
        [
          "Belfast City",
          "EGAC",
          "B",
          "Runway length and non-standard departure procedures",
        ],
        ["Isle of Man", "EGNS", "B", "Local weather"],
        ["Sumburgh", "EGPB", "B", "Crosswind and local weather"],
        ["Kirkwall", "EGPA", "B", "Crosswind and local weather"],
        ["Jersey", "EGJJ", "B", "Local weather and terrain at the runway end"],
        [
          "Aberdeen",
          "EGPD",
          "A",
          "Heavy helicopter traffic is briefed, but no extra considerations",
        ],
        ["Edinburgh", "EGPH", "A", ""],
        ["Manchester", "EGCC", "A", ""],
        ["Southampton", "EGHI", "A", ""],
        ["Newcastle", "EGNT", "A", ""],
        ["Inverness", "EGPE", "A", ""],
        ["Dublin", "EIDW", "A", ""],
        ["Exeter", "EGTE", "A", ""],
      ],
    ),
    h2("5.6 Line Training Captains and instructors"),
    p(
      "A Line Training Captain (LTC) is a commander appointed by the Chief Pilot to train and check on the line. An LTC may conduct line checks and supervised sectors, and may suspend or restrict under 5.8. The LTC list is the line_training_captain column of the matrix.",
    ),
    h2("5.7 The qualification matrix"),
    p(
      "Training Records keeps the qualification matrix in the training system, one row per pilot, and the crew ERP takes a copy of it every Friday at 05:00Z. It shows the time of that sync. Between syncs the ERP does not know what has changed. Training Records keys a check's result and validity date from the form and does not act on its remarks.",
      "The matrix is the crew desk's first reference, and it is not the only one. <b>When a form, a crew notice or an instruction from the Chief Pilot or an LTC says something different from the matrix about what a pilot may do, the matrix does not stand until Training Records has reconciled them.</b> A duty controller who finds such a difference treats the pilot as that says, and tells Training Records.",
    ),
    h2("5.8 Suspending, restricting and restoring"),
    p(
      "An LTC or type rating examiner may suspend a pilot's named qualification in a signed report, stating its code, its effective date and what is needed to restore it. A later signed report restores it, on the date it states.",
      "The Chief Pilot or an LTC may also tell a pilot to stay off an aerodrome straight away, by whatever means is to hand. It stands from when it is given, and is written up afterwards. It ends when the person who gave it, or the Chief Pilot, says so.",
      "A suspension or restriction applies only to the qualification or aerodrome it names unless it says otherwise. The pilot remains available for everything else.",
    ),
    h2("5.9 Differences training"),
    law(
      `${REG}, ORO.FC.125`,
      "(a) Flight crew members shall complete differences or familiarisation training when required by Annex I (Part-FCL) to Regulation (EU) No 1178/2011 and when changing equipment or procedures requiring additional knowledge on types or variants currently operated. (b) The operations manual shall specify when such differences or familiarisation training is required.",
    ),
    p("Differences required on the E190 are in Part B."),
  ].join("\n");
}

function partB4() {
  return [
    front(
      "Part B E190",
      "Chapter 4: Steep approach operations",
      "Issue 4, Revision 5",
      "2026-10-11",
    ),
    amendment([
      [
        "R5",
        "2026-10-11",
        "4.7 steep approach standards added ahead of the SA-2 modification programme.",
      ],
      ["R4", "2026-03-15", "G-FWEF added to 4.2 after modification."],
    ]),
    p(
      "Figures in this chapter are Fulmar's own and are illustrative. The Aircraft Flight Manual and its steep approach supplement govern. This chapter does not reproduce any manufacturer's document.",
    ),
    h2("4.1 Approval"),
    law(
      `${REG.replace("Annex III", "Annex IV")}, CAT.POL.A.245(a)`,
      "Steep approach operations using glideslope angles of 4,5° or more and with screen heights of less than 60 ft, but not less than 35 ft, require prior approval by the CAA.",
    ),
    p(
      "Fulmar holds that approval for the E190 at London City (EGLC) only, on the tails listed in 4.2. The ATR 72 fleet is not included in it, and no ATR 72 flight may be planned into EGLC.",
    ),
    h2("4.2 Tails approved for steep approach"),
    p(
      "Approval goes by tail, not by type. Only the ERJ 190-100 SR tails below carry the flight manual data and procedures for a 5.5 degree approach. The ERJ 190-100 SR is limited to 98 passengers by its type certificate.",
    ),
    table(
      ["Tail", "Variant", "Steep approach", "Seats"],
      [
        ["G-FWEA", "ERJ 190-100 SR", "Approved", "98"],
        ["G-FWEB", "ERJ 190-100 SR", "Approved", "98"],
        ["G-FWEC", "ERJ 190-100 SR", "Approved", "98"],
        ["G-FWED", "ERJ 190-100 SR", "Approved", "98"],
        ["G-FWEE", "ERJ 190-100 SR", "Approved", "98"],
        ["G-FWEF", "ERJ 190-100 SR", "Approved", "98"],
        ["G-FWEG", "ERJ 190-100 LR", "Not approved", "100"],
        ["G-FWEH", "ERJ 190-100 LR", "Not approved", "100"],
        ["G-FWEJ", "ERJ 190-100 LR", "Not approved", "100"],
        ["G-FWEK", "ERJ 190-100 LR", "Not approved", "100"],
      ],
    ),
    p(
      "A tail swap into EGLC must stay within the approved tails. Movement Control checks this list before accepting a swap.",
    ),
    h2("4.3 Crew"),
    p(
      "Both pilots hold the London City qualification (Part C, EGLC). The commander is pilot flying for every steep approach and landing at EGLC, unless the commander is an LTC giving line training. Single-pilot operation is not permitted at EGLC, and Fulmar's E190 needs two pilots in any case.",
    ),
    h2("4.4 Before the approach"),
    p(
      "The approach brief covers the 5.5 degree glide path, the steep approach configuration and speed, the stabilised gates in 4.5, the go-around and the single-engine go-around, the wind and the runway state. The commander confirms the landing performance for the declared distances in Part C. If the steep approach function is unserviceable, EGLC is not available for that flight.",
    ),
    h2("4.5 Stabilised approach gates"),
    table(
      ["Height above threshold", "Required"],
      [
        [
          "1,000 ft",
          "Landing configuration, steep approach function active, on speed, on the glide path",
        ],
        [
          "500 ft",
          "Stable: within company tolerances of speed, glide path and localiser, thrust set for the approach",
        ],
        [
          "Below 500 ft",
          "Any exceedance means a go-around. There is no attempt to recapture",
        ],
      ],
    ),
    p(
      "Every steep approach that does not meet the 500 ft gate is a go-around, called by either pilot. An approach continued below 500 ft unstable is reported through the Safety Management System, and if seen on a check it is assessed under Chapter 5 of Part A.",
    ),
    h2("4.6 Abnormal situations"),
    p(
      "The missed approach is flown as published. Non-normal conditions that affect the steep approach function, flaps or spoilers rule out a steep approach. The crew go around and divert to the alternate on the flight plan, and do not nominate EGLC as a diversion aerodrome for any flight. The crew report any activation of the ground proximity warning below 1,000 ft on the steep approach.",
    ),
    h2("4.7 Steep approach standards and differences training"),
    p(
      "From October 2026 the approved tails are being modified, one at a check, to a revised flight-control software standard. Fulmar labels the two standards SA-1 and SA-2. The labels are the company's. The SA-2 tails behave differently at the capture of the steep glide path and in the go-around, and ORO.FC.125 requires differences training for that.",
      "<b>A commander shall hold the differences course E190-SA2 before operating a steep approach on a tail at standard SA-2.</b> The course date shows in the matrix column sa2_differences_on. A commander without it may fly an SA-2 tail anywhere other than EGLC, and may fly an SA-1 tail into EGLC.",
      "This chapter does not list which tail is at which standard, because the modification programme moves faster than the manual. Each tail's change to SA-2 is announced by crew notice, with the date it takes effect, and an approved tail stays at SA-1 until a crew notice says otherwise.",
    ),
    h2("4.8 Performance and weight"),
    p(
      "Landing distance data for the steep approach is taken from the AFM supplement and factored as CAT.POL.A.230 requires, on the declared distances in Part C. A wet runway at EGLC is the limiting case for most landing weights. Dispatch checks it for every flight, and the commander reviews it before top of descent.",
    ),
  ].join("\n");
}

function partCEglc() {
  return [
    front(
      "Part C",
      "EGLC London City: aerodrome brief",
      "Issue 9",
      "2026-10-15",
    ),
    p(
      "Aerodrome facts in this brief were read from the UK AIP, AIRAC effective 2026-10-01, EGLC AD 2. They are given for reference only: the current AIP and NOTAMs govern. The requirements for Fulmar's crew are Fulmar's own.",
    ),
    h2("1. Aerodrome summary"),
    table(
      ["Item", "Value"],
      [
        ["ICAO / IATA", "EGLC / LCY"],
        ["Category at Fulmar", "C"],
        ["Runway", "09/27, 1508 m by 30 m, asphalt, grooved"],
        [
          "Declared distances, RWY 09",
          "TORA 1199 m, TODA 1457 m, ASDA 1494 m, LDA 1494 m",
        ],
        [
          "Declared distances, RWY 27",
          "TORA 1199 m, TODA 1415 m, ASDA 1508 m, LDA 1508 m",
        ],
        [
          "Approach",
          "ILS with a 5.5 degree glide path and a 35 ft reference datum height on both runways. PAPI set to 5.5 degrees",
        ],
        [
          "Hours (winter UTC)",
          "Mon to Fri 0630 to 2200. Sat 0630 to 1230. Sun 1230 to 2200. Public holidays 0900 to 2200",
        ],
      ],
    ),
    p(
      "The aerodrome is closed from Saturday lunchtime to Sunday lunchtime. Delayed aircraft may be permitted to operate 30 minutes beyond the published hours only by prior arrangement, so Crew Control should not plan on it.",
      "The AIP requires that a UK-registered aeroplane using the aerodrome has flight manual data and procedures for approach path angles of 5.5 degrees or steeper. Single-pilot operations are not permitted. It is not permitted to nominate EGLC as a diversion aerodrome. Use is subject to the prior permission of the Airport Director, and each flight needs a slot.",
    ),
    h2("2. Why category C"),
    p(
      "EGLC is category C at Fulmar because of the steep approach, the short runway with an engineered overrun area, the buildings close to the final approach and the noise rules. Part A 5.5 sets out the method.",
    ),
    h2("3. Who may operate into EGLC"),
    h3("3.1 Qualification"),
    p(
      "A pilot may operate into EGLC only with the London City qualification, code LCY, in date. The qualification matrix shows it in the column lcy_status as CURRENT, EXPIRED, SUSPENDED or NOT HELD, and lcy_valid_to shows when it runs out. Only E190 crew hold it.",
    ),
    h3("3.2 Initial qualification (LCY-INI)"),
    ul(
      "Ground briefing on this Part C entry and Part B Chapter 4.",
      "An FSTD detail covering the 5.5 degree approach, the go-around and an engine failure on the approach.",
      "One visit as an observer on the flight deck, on a sector into EGLC.",
      "Four supervised sectors with an LTC, two of them landings at EGLC.",
    ),
    h3("3.3 Annual refresher (LCY-REF)"),
    p(
      "The qualification lasts 12 months from the LCY-REF FSTD detail, and each refresher renews it. An LCY-REF also restores recency (3.5).",
    ),
    h3("3.4 Co-pilots"),
    p(
      "Co-pilots hold the qualification on the same terms, except that a co-pilot's recency (3.5) is advisory. The commander flies the approach (Part B 4.3).",
    ),
    h3("3.5 Recency"),
    p(
      "<b>A commander shall have landed at EGLC, in either seat, at least once within the previous 90 days.</b> The recency window at EGLC is 90 days. Crew Control reads the matrix's lcy_last_landing and lcy_days_since_landing, which count to the last sync. This is tighter than the 12-month floor in ORO.FC.105(c)(1), and the training department reviews it each year.",
      "A commander out of recency may operate into EGLC only if an LTC is in the co-pilot's seat for that sector, or after completing an LCY-REF. Out of recency does not change lcy_status, so a commander can show as CURRENT and still not be available.",
    ),
    h3("3.6 What else applies"),
    ul(
      "A suspension or restriction takes effect when it is given, whatever the matrix says until Training Records catches up (Part A 5.7 and 5.8).",
      "The tail must be approved for steep approach, and the commander must hold any differences its standard needs (Part B 4.2 and 4.7).",
      "The usual checks in Part A 5.4 apply as they do everywhere.",
    ),
    h2("4. Arrival and approach"),
    p(
      "Expect radar vectors or an RNAV 1 transition onto the ILS, with speed control of 160 kt until 5 DME on RWY 09 and until 6 DME on RWY 27. Visual approaches stay at or above 1600 ft for RWY 09 and 1500 ft for RWY 27 until established on final. Strong winds produce building-induced turbulence and windshear on short final, and a windshear go-around should be reported as that to ATC.",
      "Follow the gates in Part B 4.5 on every approach. Do not plan to extend the approach to get a more comfortable picture: the airspace is tightly constrained and the noise routes are enforced.",
    ),
    h2("5. Runway"),
    p(
      "The AIP permits operations only when the runway is dry or, if wet, has no more than small areas of water up to 3 mm deep. Contamination limits are in the AIP. Exit the runway promptly. If you expect to use the full length to stop, tell Thames Director on first contact.",
    ),
    h2("6. Ground operations"),
    p(
      "Use minimum power on and off stand and when holding. Start up and taxi only with a marshaller present. Parking follows the lead-in lines to the marshaller. APU use is limited by the airport's regulations, and the stand allocation in the crew brief says what is available.",
      "Turnaround is planned at 35 minutes. Passengers walk across the apron on most stands, so the commander should allow for the weather in the boarding plan.",
    ),
    h2("7. Departure"),
    p(
      "The noise preferential routes and the 250 kt speed limit below FL 100 apply until ATC removes them. Pre-departure clearance by datalink is available. Performance is limited on most days by the TORA in section 1, which is shorter than the runway.",
    ),
    h2("8. Winter"),
    p(
      "De-icing is on stand only and is booked through the handling agent. A flight that misses the end of hours because of de-icing will not be accepted back without prior arrangement, so the commander should tell Movement Control early.",
    ),
    h2("9. Operating hours and the roster"),
    p(
      "Rostering plans no EGLC movement within 15 minutes of the end of hours. A controller moving a rotation later must check its last EGLC departure against section 1 first.",
    ),
  ].join("\n");
}

const shortBrief = (icao, name, full, cat, facts, notes) =>
  [
    front(
      "Part C",
      `${icao} ${name}: aerodrome brief`,
      "Issue 5",
      "2026-10-15",
    ),
    p(
      "Runway facts are from OurAirports (public domain). They are for reference only, and the current AIP and NOTAMs govern.",
    ),
    h2("1. Aerodrome summary"),
    table(
      ["Item", "Value"],
      [["ICAO", icao], ["Category at Fulmar", cat], ...facts],
    ),
    h2("2. Who may operate"),
    p(
      cat === "A"
        ? "Category A. No briefing beyond the normal flight preparation. The 12-month rule in ORO.FC.105(c)(1) applies as for every aerodrome. No separate qualification is required."
        : "Category B. The commander reads this brief before operating here, and the rostering system records it as CAT-B each 12 months. No separate qualification is required, and the recency rule is the 12-month rule in ORO.FC.105(c)(1).",
    ),
    h2("3. Local notes"),
    ...notes.map((n) => p(n)),
  ].join("\n");

// One bundle of hand-written documents: each starts at a line "=== <file name>".
function bundle(name) {
  const text = readFileSync(
    join(import.meta.dirname, "corpus", `${name}.txt`),
    "utf8",
  );
  const out = {};
  let current = null;
  for (const line of text.split("\n")) {
    if (line.startsWith("=== ")) {
      current = line.slice(4).trim();
      out[current] = [];
    } else if (current) out[current].push(line);
  }
  return Object.fromEntries(
    Object.entries(out).map(([k, v]) => [k, `${v.join("\n").trim()}\n`]),
  );
}

export function buildDocuments({ DATA, write, SECTORS, TABLE_2 }) {
  const om = join(DATA, "documents", "operations-manual");
  const manual = {
    "OM-C EGAC Belfast City.pdf": shortBrief(
      "EGAC",
      "Belfast City",
      "George Best Belfast City Airport",
      "B",
      [
        ["Runway", "04/22, 1829 m, asphalt"],
        ["IATA", "BHD"],
      ],
      [
        "Fulmar's Belfast City base has crew for both fleets. There is no E190 commander on standby here (Part A 7.8), so a duty controller covering this base should look at the flights in and allow the connection time.",
        "The runway is shorter than the crew's other bases, and the performance tool's numbers should be checked for each departure, particularly when the runway is wet.",
      ],
    ),
    "OM-C EGNS Isle of Man.pdf": shortBrief(
      "EGNS",
      "Isle of Man",
      "Isle of Man Airport",
      "B",
      [
        ["Runways", "08/26, 2110 m; 03/21, 1199 m"],
        ["IATA", "IOM"],
      ],
      [
        "Sea fog comes in fast and can be local to the airport. Carry the fuel the flight plan suggests, and listen to the ATIS early.",
        "ATR 72 only, on the NW26-A programme.",
      ],
    ),
    "OM-C EGPB Sumburgh.pdf": shortBrief(
      "EGPB",
      "Sumburgh",
      "Sumburgh Airport",
      "B",
      [
        ["Runways", "09/27, 1498 m; 15/33, 1424 m"],
        ["IATA", "LSI"],
      ],
      [
        "Crosswinds are often at the limit in winter. Helicopter traffic shares the airspace, so a good lookout and a clear report matter.",
        "ATR 72 only, on the NW26-A programme.",
      ],
    ),
    "OM-C EGPD Aberdeen.pdf": shortBrief(
      "EGPD",
      "Aberdeen",
      "Aberdeen International Airport",
      "A",
      [
        ["Runway", "16/34, 1953 m"],
        ["IATA", "ABZ"],
      ],
      [
        "Fulmar's main base, and busy with helicopters for the offshore industry. Watch for their routes when taxiing and on the approach, and expect ATC to sequence around them.",
        "Crew report to the crew room in the Fulmar operations building (Crew Notice CN-2026/094). E190 and ATR 72 crew are based here, with an E190 commander on early home standby each day.",
      ],
    ),
    "OM-A Chapter 5 Crew qualification.pdf": partA5(),
    "OM-B E190 Chapter 4 Steep approach.pdf": partB4(),
    "OM-A Chapter 7 Flight time limitations.pdf": partA7({ SECTORS, TABLE_2 }),
    "OM-C EGLC London City.pdf": partCEglc(),
  };
  for (const [name, html] of Object.entries(manual))
    htmlToPdf(html, join(om, name));
  for (const [set, folder] of [
    ["notices", "crew-notices"],
    ["forms", "line-checks"],
    ["email", "flight-ops-email"],
    ["slack", "ops-slack"],
    ["meetings", "meetings"],
  ])
    for (const [name, text] of Object.entries(bundle(set)))
      write(join(DATA, "documents", folder, name), text);
  for (const [name, text] of Object.entries(bundle("live")))
    write(join(DATA, "live", name), text);
}
