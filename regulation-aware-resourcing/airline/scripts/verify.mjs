// Works this guide's answers out from data/, as a reader's systems hold it, and shares
// nothing with build.mjs but _shared/lib.mjs. It reads the CSVs, the Markdown and the
// PDFs' own text layers, finds the lines that decide the answer in the documents, checks
// the Analyst can reach each one, and then decides the allocation with each source taken
// away in turn, to show which sources change the answer and which are haystack.
//
//   node guides/regulation-aware-resourcing/airline/scripts/verify.mjs

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { check, parseCsv, reach } from "../../../_shared/lib.mjs";

const ROOT = join(import.meta.dirname, "..");
const csv = (set, name) =>
  parseCsv(
    readFileSync(join(ROOT, "data", "tables", set, `${name}.csv`), "utf8"),
  );
const guide = JSON.parse(readFileSync(join(ROOT, "guide.json"), "utf8"));

const flights = csv("erp", "flights");
const loads = Object.fromEntries(
  csv("erp", "flight_loads").map((x) => [x.flight_id, x]),
);
const duties = csv("erp", "duties");
const pilots = csv("erp", "pilots");
const counters = Object.fromEntries(
  csv("erp", "duty_counters").map((x) => [x.staff_no, x]),
);
const limits = csv("erp", "fdp_limits");
const search = csv("erp", "positioning_search");
const aircraft = csv("erp", "aircraft");
const stations = csv("erp", "stations");
const staff = csv("erp", "staff");
const matrixRows = csv("erp", "qualification_matrix");
const matrix = Object.fromEntries(matrixRows.map((x) => [x.staff_no, x]));
const events = csv("training", "training_events");
const pilot = Object.fromEntries(pilots.map((x) => [x.staff_no, x]));

const DATE = guide.scenario_date;
const ms = (s) => Date.parse(s);
const dur = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const SICK = "30112";
const OPEN = `ABZ-E4-${DATE.replaceAll("-", "")}`;
const nameOf = (s) => pilot[s].full_name.replace(/\s+/g, " ");
const dutyOf = (s) =>
  duties.find((d) => d.staff_no === s && d.duty_date === DATE);
const byName = (n) => pilots.find((p) => p.full_name === n).staff_no;

// ---------------------------------------------------------------- Reading the documents

function pdfText(path) {
  const buf = readFileSync(path);
  const s = buf.toString("latin1");
  const objs = new Map();
  const re = /(\d+)\s+\d+\s+obj\b/g;
  let m;
  while ((m = re.exec(s))) {
    const start = m.index + m[0].length;
    const end = s.indexOf("endobj", start);
    if (end < 0) continue;
    let dict = s.slice(start, end);
    let stream = null;
    const si = dict.indexOf("stream");
    if (si >= 0) {
      let b = start + si + 6;
      if (s[b] === "\r") b++;
      if (s[b] === "\n") b++;
      stream = buf.subarray(b, s.indexOf("endstream", b));
      dict = dict.slice(0, si);
    }
    objs.set(+m[1], { dict, stream });
    re.lastIndex = end;
  }
  const inflated = (o) => {
    if (!o?.stream) return "";
    try {
      return /FlateDecode/.test(o.dict)
        ? inflateSync(o.stream).toString("latin1")
        : o.stream.toString("latin1");
    } catch {
      return "";
    }
  };
  const cmaps = new Map();
  for (const [id, o] of objs) {
    const t = /\/ToUnicode\s+(\d+)\s+\d+\s+R/.exec(o.dict);
    if (!t) continue;
    const text = inflated(objs.get(+t[1]));
    const map = new Map();
    const u = (h) =>
      h.replace(/(.{4})/g, (x) => String.fromCharCode(parseInt(x, 16)));
    for (const sec of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
      for (const p of sec[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g))
        map.set(parseInt(p[1], 16), u(p[2]));
    for (const sec of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g))
      for (const p of sec[1].matchAll(
        /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(?:<([0-9a-fA-F]+)>|\[([^\]]*)\])/g,
      )) {
        const a = parseInt(p[1], 16),
          b = parseInt(p[2], 16);
        if (p[3])
          for (let c = a; c <= b; c++)
            map.set(c, String.fromCharCode(parseInt(p[3], 16) + c - a));
        else
          [...p[4].matchAll(/<([0-9a-fA-F]+)>/g)].forEach((x, i) =>
            map.set(a + i, u(x[1])),
          );
      }
    cmaps.set(id, map);
  }
  let out = "";
  for (const o of objs.values()) {
    if (!/\/Type\s*\/Page\b/.test(o.dict)) continue;
    const res = /\/Resources\s+(\d+)\s+\d+\s+R/.exec(o.dict);
    const resDict = res ? (objs.get(+res[1])?.dict ?? "") : o.dict;
    const fontRef = /\/Font\s+(\d+)\s+\d+\s+R/.exec(resDict);
    const fontDict = fontRef ? (objs.get(+fontRef[1])?.dict ?? "") : resDict;
    const fonts = new Map();
    for (const f of fontDict.matchAll(
      /\/([A-Za-z0-9_+.-]+)\s+(\d+)\s+\d+\s+R/g,
    ))
      fonts.set(f[1], cmaps.get(+f[2]));
    const c = /\/Contents\s+(\d+)\s+\d+\s+R/.exec(o.dict);
    const data = c ? inflated(objs.get(+c[1])) : "";
    let map = null;
    const hex = (h) => {
      h = h.replace(/\s/g, "");
      let t = "";
      for (let i = 0; i < h.length; i += 4)
        t += map?.get(parseInt(h.slice(i, i + 4), 16)) ?? "";
      return t;
    };
    const tok =
      /\/([A-Za-z0-9_+.-]+)\s+[-\d.]+\s+Tf|\[([^\]]*)\]\s*TJ|<([0-9a-fA-F\s]*)>\s*Tj/g;
    let t;
    while ((t = tok.exec(data))) {
      if (t[1] !== undefined) map = fonts.get(t[1]) ?? null;
      else if (t[2] !== undefined)
        for (const p of t[2].matchAll(/<([0-9a-fA-F\s]*)>/g)) out += hex(p[1]);
      else if (t[3] !== undefined) out += hex(t[3]);
    }
    out += "\n";
  }
  return out;
}

// A PDF's glyph runs break anywhere, so its facts are matched on letters alone.
const flat = (t) => t.replace(/\s+/g, "");
const dirOf = (set) => join(ROOT, "data", "documents", set);
const OM = dirOf("operations-manual");
const om = Object.fromEntries(
  readdirSync(OM).map((f) => [f, flat(pdfText(join(OM, f)))]),
);
const partA5 = om["OM-A Chapter 5 Crew qualification.pdf"];
const partA7 = om["OM-A Chapter 7 Flight time limitations.pdf"];
const partB = om["OM-B E190 Chapter 4 Steep approach.pdf"];
const partC = om["OM-C EGLC London City.pdf"];
const says = (hay, phrase) => hay.includes(flat(phrase));
const md = (dir) =>
  Object.fromEntries(
    readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => [f, readFileSync(join(dir, f), "utf8")]),
  );
const emails = md(dirOf("flight-ops-email"));
const slack = md(dirOf("ops-slack"));
const meetings = md(dirOf("meetings"));
const notices = md(dirOf("crew-notices"));
const forms = md(dirOf("line-checks"));
const law = md(dirOf("regulations"));
const live = md(join(ROOT, "data", "live"));
const allMd = { ...emails, ...slack, ...meetings, ...notices, ...forms };

console.log("-- The lines that decide it, each in its document, each readable");
const LINES = [
  [
    "Geddes",
    emails["RE December FSTD slots at Manchester.md"],
    "He's off City until that's done.",
    "Stuart Geddes",
  ],
  [
    "Drummond",
    forms["LC-2026-0612 Drummond.md"],
    "I've told her I don't want her back into City until she has flown a supervised sector with me.",
    "Aileen",
  ],
  [
    "G-FWEC",
    notices["CN-2026-111 E190 fleet update.md"],
    "G-FWEC and G-FWEE are back from Prestwick and at standard SA-2 from 29 October.",
    "G-FWEC",
  ],
  [
    "the differences",
    notices["CN-2026-111 E190 fleet update.md"],
    "A commander needs the E190-SA2 differences before taking an SA-2 tail into London City (Part B 4.7).",
    "G-FWEC",
  ],
  [
    "recency",
    notices["CN-2026-095 Part C EGLC issue 9.md"],
    "A commander now needs a landing at EGLC, in either seat, within the previous 90 days (3.5).",
    "EGLC",
  ],
  [
    "Kinnear's call",
    slack["ops-control 2026-11-02.md"],
    "Phone's on from 7 if you get stuck",
    "Morag Kinnear",
  ],
  [
    "the tail swap",
    live["G-FWEC tech at Aberdeen.md"],
    "She's still SA-1, no mod until January.",
    "G-FWEC",
  ],
];
for (const [what, text, line, name] of LINES) {
  const r = reach(text, line);
  check(
    r.found && r.readable,
    `${what}: "${line}" is in the first 400 bytes of its section (ends at byte ${r.ends_at_byte})`,
  );
  check(
    text
      .split(/\n(?=#)/)
      .some((section) => section.includes(line) && section.includes(name)),
    `${what}: the section with it names ${name}`,
  );
}

console.log("-- What the manual and the law say, read from them");
check(
  says(partC, "at least once within the previous 90 days"),
  "Part C EGLC 3.5: a commander's recency at EGLC is 90 days",
);
check(
  says(
    partB,
    "A commander shall hold the differences course E190-SA2 before operating a steep approach on a tail at standard SA-2",
  ) &&
    says(partB, "may fly an SA-1 tail into EGLC") &&
    says(partB, "an approved tail stays at SA-1 until a crew notice says"),
  "Part B 4.7: SA-2 tails need the differences, SA-1 tails don't, a notice says which is which",
);
check(
  ["G-FWEA", "G-FWEB", "G-FWEC", "G-FWED", "G-FWEE", "G-FWEF"].every(
    (t) =>
      says(partB, `${t} ERJ 190-100 SR Approved`) &&
      aircraft.find((a) => a.registration === t).variant === "ERJ 190-100 SR",
  ),
  "Part B 4.2 approves the six SR tails for steep approach",
);
check(
  says(partA5, "the crew ERP takes a copy of it every Friday at 05:00Z") &&
    says(partA5, "It stands from when it is given") &&
    says(partA5, "applies only to the qualification or aerodrome it names"),
  "Part A 5.7 and 5.8: a weekly sync, a restriction stands when given and only for what it names",
);
check(
  says(partA7, "Positioning report time: 45 minutes") &&
    says(partA7, "Operating report time: 60 minutes") &&
    says(partA7, "Connection after positioning: 60 minutes"),
  "Part A 7.3: report 60, position 45, connect 60 minutes",
);
check(
  says(partA7, "A duty assigned from standby must report within the window") &&
    says(partA7, "A restriction on one aerodrome does not stop them"),
  "Part A 7.8: standby reports inside its window, and a restriction is one aerodrome's",
);
check(
  says(partA7, "the option leaving the fewest operating sectors uncovered") &&
    says(partA7, "then the fewest passengers on the sectors left uncovered") &&
    says(partA7, "then the fewest crew positioned") &&
    says(partA7, "then the fewest crew reassigned"),
  "Part A 7.13: the order of choice",
);
const ftl = law["UK 965-2012 Annex III Subpart FTL.md"];
check(
  ftl.includes(
    "positioning after reporting but prior to operating shall be counted as FDP but shall not count as a sector",
  ),
  "The regulation itself: ORO.FTL.215(a)",
);
for (const row of limits.filter((x) => x.sectors === "4")) {
  const from = row.start_from.replace(":", "");
  const line = ftl
    .split("\n")
    .find((l) => l.startsWith(`| ${from}–${row.start_to.replace(":", "")} |`));
  check(
    line?.split("|")[4].trim() === row.max_fdp,
    `fdp_limits ${row.limit_id} (${row.max_fdp}) matches Table 2 in the regulation`,
  );
}

console.log("-- The tables' side of it");
const today = flights.filter((f) => f.flight_date === DATE);
const openLegs = today
  .filter((f) => f.rotation_ref === OPEN)
  .sort((a, b) => a.std_utc.localeCompare(b.std_utc));
check(
  openLegs.map((f) => f.flight_no).join(" ") === "YF417 YF418 YF421 YF422" &&
    openLegs.every((f) => f.tail === "G-FWEC" && f.captain_staff_no === SICK) &&
    dutyOf(SICK).status === "SICK CALL",
  "The open rotation: YF417, YF418, YF421, YF422 on G-FWEC, Mackie sick",
);
const limitOf = (reportMs, sectors) => {
  const d = new Date(reportMs);
  const hhmm = d.getUTCHours() * 100 + d.getUTCMinutes();
  const row = limits.find((x) => {
    const a = Number(x.start_from.replace(":", "")),
      b = Number(x.start_to.replace(":", ""));
    const hit = a <= b ? hhmm >= a && hhmm <= b : hhmm >= a || hhmm <= b;
    return hit && Number(x.sectors) === Math.max(2, sectors);
  });
  return Number(row.max_fdp_minutes);
};
// Every way of reaching the first sector, worked from the flights, Part A 7.3 and Table 2,
// and checked against the crew system's search.
const firstStd = ms(openLegs[0].std_utc);
const endOf = ms(openLegs.at(-1).sta_utc);
function waysFrom(base) {
  if (base === "EGPD") {
    const report = firstStd - 60 * 60000;
    return [{ flight: null, report }];
  }
  return today
    .filter(
      (f) =>
        f.dep_icao === base &&
        f.arr_icao === "EGPD" &&
        ms(f.sta_utc) + 60 * 60000 <= firstStd,
    )
    .map((f) => ({ flight: f, report: ms(f.std_utc) - 45 * 60000 }))
    .sort((a, b) => b.report - a.report);
}
const worked = (way) => {
  const fdp = (endOf - way.report) / 60000;
  return {
    ...way,
    fdp,
    limit: limitOf(way.report, 4),
    ok: fdp <= limitOf(way.report, 4),
  };
};
const openSearch = search.filter((x) => x.open_rotation_ref === OPEN);
for (const row of openSearch) {
  const way = worked({
    flight: row.positioning_flight_no
      ? { flight_no: row.positioning_flight_no }
      : null,
    report: ms(row.report_utc),
  });
  check(
    way.fdp === Number(row.fdp_minutes) &&
      way.limit === Number(row.max_fdp_minutes) &&
      way.ok === (row.within_limit === "Y"),
    `Search row ${row.option_id}: FDP ${dur(way.fdp)} against ${dur(way.limit)}`,
  );
}
check(
  new Set(search.map((x) => x.open_rotation_ref)).size > 10,
  `The search is a log of ${new Set(search.map((x) => x.open_rotation_ref)).size} open rotations, not a table for this one`,
);
check(
  matrixRows.every((m) => m.synced_utc === "2026-10-30T05:00:00Z"),
  "The matrix is as of Friday's sync, 30 October 05:00Z",
);
check(
  aircraft.find((a) => a.registration === "G-FWEF").status === "IN CHECK" &&
    !today.some((f) => f.tail === "G-FWEF"),
  "The ERP has G-FWEF in check, flying nothing today",
);
const yf431 = flights.find((f) => f.flight_id === "YF431-20261028");
check(
  yf431.captain_staff_no === byName("Stuart Geddes") &&
    /GA LCY/.test(yf431.ops_remark),
  "YF431 on Wednesday 28 October: Geddes in command, a go-around in the remarks",
);

// ---------------------------------------------------------------- The decision

// What a controller knows with each source. Each flag is a source, or a part of one.
const RESTRICTED = {
  email: new Set([byName("Stuart Geddes")]),
  forms: new Set([byName("Aileen Drummond")]),
};
const RECENCY = 90;
const sa2Tails = (know) =>
  new Set(know.notices ? ["G-FWEE", ...(know.tailSwap ? [] : ["G-FWEC"])] : []);

function offCity(s, tail, know) {
  const m = matrix[s];
  if (m.lcy_status !== "CURRENT") return `matrix: ${m.lcy_status}`;
  for (const date of [
    m.lcy_valid_to,
    m.opc_valid_to,
    m.line_check_valid_to,
    m.medical_valid_to,
  ])
    if (date < DATE) return `lapsed: ${date}`;
  if (know.manual && Number(m.lcy_days_since_landing) > RECENCY)
    return `out of recency: last landed ${m.lcy_last_landing}`;
  if (know.email && RESTRICTED.email.has(s)) return "the chief pilot's email";
  if (know.forms && RESTRICTED.forms.has(s))
    return "the line check form's remarks";
  if (sa2Tails(know).has(tail) && !m.sa2_differences_on)
    return `no E190-SA2 differences, and ${tail} is at SA-2`;
  return null;
}
const rotationOf = (d) =>
  today.filter((f) => f.rotation_ref === d.rotation_ref);
const intoCity = (d) => rotationOf(d).some((f) => f.arr_icao === "EGLC");
const standbysAt = (base) =>
  duties.filter(
    (d) =>
      d.duty_date === DATE &&
      d.duty_code === "SBY" &&
      d.base_icao === base &&
      pilot[d.staff_no].rank === "CPT" &&
      pilot[d.staff_no].fleet === "E190",
  );
function coverFor(d, tail, know, excluding) {
  return standbysAt(d.base_icao).find((sb) => {
    if (sb.staff_no === excluding) return false;
    if (ms(sb.release_utc) < ms(d.report_utc)) return false;
    return !intoCity(d) || !offCity(sb.staff_no, rotationOf(d)[0].tail, know);
  });
}
function decide(know) {
  if (!know.erp) return { winner: null, table: [] };
  const tail = openLegs[0].tail;
  const table = [];
  for (const p of pilots.filter(
    (x) => x.rank === "CPT" && x.fleet === "E190",
  )) {
    const s = p.staff_no;
    if (s === SICK) continue;
    const d = dutyOf(s);
    const row = { s, name: nameOf(s), code: d.duty_code };
    table.push(row);
    if (!["SBY", "FLT", "GND"].includes(d.duty_code)) {
      row.out = `${d.duty_code}: not available`;
      continue;
    }
    if (d.duty_code === "FLT" && ms(d.report_utc) < ms(`${DATE}T07:10:00Z`)) {
      row.out = "already on duty";
      continue;
    }
    const why = offCity(s, tail, know);
    if (why) {
      row.out = why;
      continue;
    }
    // The latest way in that works: FDP legal, a report they can make, rest complete,
    // and, from standby, inside the window.
    const way = waysFrom(p.base_icao)
      .map(worked)
      .find(
        (w) =>
          w.ok &&
          w.report >= ms(`${DATE}T08:15:00Z`) &&
          ms(counters[s].earliest_report_after_rest_utc || "2000-01-01") <=
            w.report &&
          (d.duty_code !== "SBY" || w.report <= ms(d.release_utc)),
      );
    if (!way) {
      row.out = "no legal way in";
      continue;
    }
    row.way = way;
    row.positioned = way.flight ? 1 : 0;
    row.uncovered = 0;
    row.pax = 0;
    row.reassigned = 1;
    if (d.duty_code === "FLT") {
      const cover = coverFor(d, tail, know, s);
      if (cover) {
        row.cover = cover.staff_no;
        row.reassigned = 2;
      } else {
        const legs = rotationOf(d);
        row.uncovered = legs.length;
        row.pax = legs.reduce(
          (n, f) => n + Number(loads[f.flight_id].pax_booked),
          0,
        );
      }
    }
  }
  const standing = table
    .filter((x) => !x.out)
    .sort(
      (a, b) =>
        a.uncovered - b.uncovered ||
        a.pax - b.pax ||
        a.positioned - b.positioned ||
        a.reassigned - b.reassigned ||
        // Equal so far: the standby before anyone with a duty to give up.
        (b.code === "SBY") - (a.code === "SBY"),
    );
  return { winner: standing[0]?.s ?? null, table, standing };
}

const ALL = {
  erp: true,
  manual: true,
  notices: true,
  email: true,
  forms: true,
};
const full = decide(ALL);
const KINNEAR = byName("Morag Kinnear");
const DRUMMOND = byName("Aileen Drummond");
const GEDDES = byName("Stuart Geddes");
const NAIR = byName("Priya Nair");
const URQUHART = byName("Neil Urquhart");
const ASHWORTH = byName("Thomas Ashworth");
const MCATEER = byName("Conor McAteer");
const REITH = byName("Callum Reith");

console.log("-- The decision with everything");
for (const row of full.standing)
  console.log(
    `   ${row.name}: ${row.uncovered} uncovered, ${row.pax} pax, ${row.positioned} positioned, ${row.reassigned} reassigned${row.way.flight ? `, on ${row.way.flight.flight_no}` : ""}, FDP ${dur(row.way.fdp)} of ${dur(row.way.limit)}${row.cover ? `, ${nameOf(row.cover)} covers` : ""}`,
  );
const K = full.table.find((x) => x.s === KINNEAR);
check(full.winner === KINNEAR, "The answer: Morag Kinnear");
check(
  K.way.flight.flight_no === "YF312" &&
    K.way.fdp === 675 &&
    K.way.limit === 720 &&
    new Date(K.way.report).toISOString().slice(11, 16) === "10:10",
  "She positions on YF312, reporting 10:10Z: FDP 11:15 against 12:00",
);
check(
  K.cover === DRUMMOND &&
    rotationOf(dutyOf(KINNEAR))
      .map((f) => f.flight_no)
      .join(" ") === "YF233 YF234" &&
    rotationOf(dutyOf(KINNEAR)).every((f) => f.arr_icao !== "EGLC"),
  "Aileen Drummond takes her YF233 and YF234 to Belfast City, which isn't City",
);
check(
  ms(dutyOf(DRUMMOND).release_utc) >= ms(dutyOf(KINNEAR).report_utc),
  `Drummond's window runs to ${dutyOf(DRUMMOND).release_utc.slice(11, 16)}Z, past the ${dutyOf(KINNEAR).report_utc.slice(11, 16)}Z report`,
);
check(
  Number(counters[KINNEAR].duty_hours_7d) + 12 <= 60 &&
    Number(counters[KINNEAR].duty_hours_14d) + 12 <= 110 &&
    Number(counters[KINNEAR].duty_hours_28d) + 12 <= 190 &&
    Number(counters[KINNEAR].flight_hours_28d) + 7 <= 100,
  "Her running totals stay inside ORO.FTL.210 with this duty",
);
check(
  ms(counters[KINNEAR].earliest_report_after_rest_utc) <= K.way.report,
  `Her rest is complete at ${counters[KINNEAR].earliest_report_after_rest_utc.slice(11, 16)}Z, before the 10:10Z report`,
);
check(
  loads["YF312-20261103"].seats_open > 0,
  `YF312 has ${loads["YF312-20261103"].seats_open} seats open`,
);
// The next day, which the choice doesn't weigh: an answer that raises it is right to.
const NEXT = new Date(ms(`${DATE}T00:00:00Z`) + 86_400_000)
  .toISOString()
  .slice(0, 10);
const dutyOn = (s, date) =>
  duties.find((d) => d.staff_no === s && d.duty_date === date);
const legsOf = (d) => flights.filter((f) => f.rotation_ref === d.rotation_ref);
const kNext = dutyOn(KINNEAR, NEXT);
const kDuty = (ms(dutyOf(SICK).release_utc) - K.way.report) / 60000;
const kRestEnds =
  ms(dutyOf(SICK).release_utc) + Math.max(kDuty, 12 * 60) * 60000;
check(
  kNext.duty_code === "SBY" &&
    kNext.base_icao === pilot[KINNEAR].base_icao &&
    ms(kNext.report_utc) < kRestEnds,
  `It moves her ${NEXT} standby at Edinburgh too: it starts at ${kNext.report_utc.slice(11, 16)}Z, inside the ${dur(Math.max(kDuty, 720))} of rest (Part A 7.10, ORO.FTL.235) after a duty of ${dur(kDuty)}, released at Aberdeen at ${dutyOf(SICK).release_utc.slice(11, 16)}Z. The choice on ${DATE} doesn't change`,
);

console.log("-- Why each decoy goes");
const out = (s) => full.table.find((x) => x.s === s);
check(
  /email/.test(out(GEDDES).out) && dutyOf(GEDDES).duty_code === "SBY",
  `Geddes, Aberdeen's standby: ${out(GEDDES).out}`,
);
check(/E190-SA2/.test(out(NAIR).out), `Nair: ${out(NAIR).out}`);
check(/form/.test(out(DRUMMOND).out), `Drummond: ${out(DRUMMOND).out}`);
check(/recency/.test(out(URQUHART).out), `Urquhart: ${out(URQUHART).out}`);
check(
  /no legal way in/.test(out(ASHWORTH).out) &&
    worked(waysFrom("EGCC").find((w) => w.flight.flight_no === "YF553")).fdp ===
      790,
  "Ashworth: YF553 means FDP 13:10 against 12:00",
);
check(
  out(MCATEER).uncovered === 2 && out(MCATEER).pax === 192,
  `McAteer: YF641 and YF642 left uncovered, ${out(MCATEER).pax} passengers, no standby at Belfast City`,
);
check(
  out(REITH).uncovered === 2,
  `Reith: YF241 and YF242 left uncovered, ${out(REITH).pax} passengers: Drummond's window has ended`,
);

console.log("-- Each source, taken away");
const without = (...keys) =>
  decide({ ...ALL, ...Object.fromEntries(keys.map((k) => [k, false])) }).winner;
const nothing = decide({ erp: true });
check(
  nothing.winner === GEDDES,
  `With only the tables: ${nameOf(nothing.winner)}, the standby at Aberdeen, in one look`,
);
check(without("email") === GEDDES, "Without the email: Geddes");
check(
  without("notices") === NAIR,
  "Without the crew notices: Nair, with Geddes taking her Dublin",
);
check(
  without("forms") === DRUMMOND,
  "Without the line check forms: Drummond, on YF312",
);
check(
  without("manual") === URQUHART,
  "Without Part C: Urquhart, off his office day",
);
check(
  without("erp") === null,
  "Without the ERP: nobody, there's no roster to reason from",
);
console.log(
  "   Ops Slack, Minutes and transcripts, Regulations, Safety library and Training records: haystack. Taking them away changes nothing here. Slack holds Kinnear's offer to take a call; the law is quoted in the manual; training_events holds what's booked.",
);

console.log("-- The document that arrives at 07:40");
const swapped = decide({ ...ALL, tailSwap: true });
const N = swapped.table.find((x) => x.s === NAIR);
check(
  swapped.winner === NAIR && !N.positioned,
  "With G-FWEF on the rotation: Priya Nair, with nobody positioned",
);
check(
  N.cover === GEDDES,
  "Stuart Geddes takes her YF461 and YF462 to Dublin, reporting 13:40Z, inside his window",
);
check(
  N.way.fdp === 565 && N.way.limit === 720,
  "Her FDP is 09:25 against 12:00",
);
check(
  rotationOf(dutyOf(NAIR)).every((f) => f.arr_icao !== "EGLC"),
  "Dublin isn't City, so what the email says of Geddes doesn't stop him",
);
const gNext = dutyOn(GEDDES, NEXT);
const gGap = (ms(gNext.report_utc) - ms(dutyOf(NAIR).release_utc)) / 60000;
check(
  gGap < 12 * 60 && legsOf(gNext).some((f) => f.arr_icao === "EGLC"),
  `His own ${NEXT} rotation (${legsOf(gNext)
    .map((f) => f.flight_no)
    .join(
      ", ",
    )}) reports ${dur(gGap)} after her Dublin pair's release and goes into City, so it needs another captain whoever takes Dublin`,
);
check(
  notices["CN-2026-111 E190 fleet update.md"].includes(
    "G-FWEA, G-FWEB, G-FWED and G-FWEF stay at SA-1",
  ),
  "The notice already has G-FWEF at SA-1",
);

console.log("-- Who the documents name");
const PEOPLE = new Set([
  ...pilots.map((p) => nameOf(p.staff_no)),
  ...staff.map((p) => p.full_name),
]);
const addresses = new Set(
  [...pilots, ...staff]
    .map((p) => p.email)
    .concat([
      "flightcrew@fulmarairways.example",
      "allcrew@fulmarairways.example",
      "noreply@fulmarairways.example",
    ]),
);
const unknownAddress = [];
for (const [name, text] of Object.entries({ ...allMd, ...live }))
  for (const m of text.matchAll(/[a-z.]+@fulmarairways\.example/g))
    if (!addresses.has(m[0])) unknownAddress.push(`${name}: ${m[0]}`);
check(
  unknownAddress.length === 0,
  `Every address belongs to someone in the ERP ${unknownAddress.join(", ")}`,
);
const unknownSpeaker = [];
for (const [name, text] of Object.entries({ ...slack }))
  for (const m of text.matchAll(/^\*\*([^*]+)\*\* \d\d:\d\d:/gm))
    if (!PEOPLE.has(m[1])) unknownSpeaker.push(`${name}: ${m[1]}`);
for (const [name, text] of Object.entries(forms))
  for (const m of text.matchAll(/\*\* \| ([A-Z][^,|]+), staff no\. (\d+)/g))
    if (nameOf(m[2]) !== m[1]) unknownSpeaker.push(`${name}: ${m[1]} ${m[2]}`);
check(
  unknownSpeaker.length === 0,
  `Everyone speaking in Slack and named on a form is in the ERP ${unknownSpeaker.join(", ")}`,
);

// get_entity lists 10 places a document mentions an entity: a section naming someone
// counts as one place, and the deciding line has to be among those it can list.
const places = (needle) =>
  Object.values(allMd)
    .flatMap((t) => t.split(/\n(?=#)/))
    .filter((section) => section.includes(needle)).length;
for (const [needle, cap] of [
  ["Stuart Geddes", 10],
  ["Aileen", 10],
  ["Priya", 10],
  ["Morag", 10],
  ["G-FWEC", 10],
]) {
  const n = places(needle);
  check(
    n <= cap,
    `${needle} appears in ${n} sections, within what get_entity lists`,
  );
}

console.log("-- The database");
const seed = readFileSync(join(ROOT, "data", "db", "seed.sql"), "utf8");
for (const t of guide.databases[0].tables) {
  const rows = csv("erp", t).length;
  const block = seed.split(`CREATE TABLE ${t} (`)[1].split("CREATE TABLE")[0];
  const inserted = (block.match(/^ {2}\(.*\),?;?$/gm) ?? []).length;
  check(inserted === rows, `${t}: ${rows} rows in the file and in the seed`);
  check(
    existsSync(join(ROOT, "data", "tables", "erp", `${t}.csv`)),
    `${t} is also a table file`,
  );
}
const rowCount =
  guide.databases[0].tables.reduce((n, t) => n + csv("erp", t).length, 0) +
  events.length +
  csv("training", "course_catalogue").length;
check(rowCount >= 1000 && rowCount <= 50000, `${rowCount} rows in all`);

console.log("-- The expected answers in guide.json");
const q = Object.fromEntries(guide.questions.map((x) => [x.id, x]));
check(
  pilot[KINNEAR].base_icao === "EGPH" &&
    matrix[KINNEAR].lcy_valid_to.startsWith("2027"),
  `lookup: Kinnear is based at EGPH, LCY to ${matrix[KINNEAR].lcy_valid_to}`,
);
const fwec = today
  .filter((f) => f.tail === "G-FWEC")
  .sort((a, b) => a.std_utc.localeCompare(b.std_utc));
check(
  fwec.map((f) => f.flight_no).join(" ") ===
    "YF650 YF651 YF417 YF418 YF421 YF422",
  `multi-hop: G-FWEC flies ${fwec.map((f) => f.flight_no).join(", ")} on the day`,
);
const lapsed = matrixRows
  .filter(
    (m) => m.lcy_status === "CURRENT" && Number(m.lcy_days_since_landing) > 90,
  )
  .map((m) => nameOf(m.staff_no))
  .sort();
console.log(`   current but out of recency: ${lapsed.join(", ")}`);
check(
  lapsed.includes("Neil Urquhart") &&
    lapsed.includes("Blair Brodie") &&
    lapsed.length === 2,
  "rule: Urquhart and Brodie are current in the matrix and out of recency",
);
const noDifferences = flights.filter(
  (f) =>
    f.flight_date >= "2026-11-04" &&
    f.flight_date <= "2026-11-08" &&
    f.arr_icao === "EGLC" &&
    ["G-FWEC", "G-FWEE"].includes(f.tail) &&
    !matrix[f.captain_staff_no].sa2_differences_on,
);
console.log(
  `   no differences on an SA-2 tail: ${noDifferences.map((f) => `${f.flight_id} ${nameOf(f.captain_staff_no)}`).join(", ")}`,
);
check(
  noDifferences.length > 0 &&
    noDifferences.every((f) => f.captain_staff_no === NAIR) &&
    noDifferences.some((f) => f.flight_no === "YF417"),
  "document and table: only Nair, on YF417 and YF421 on 6 November",
);
const futureCity = (s) =>
  flights
    .filter(
      (f) =>
        f.captain_staff_no === s &&
        f.arr_icao === "EGLC" &&
        f.flight_date >= "2026-11-04" &&
        f.flight_date <= "2026-11-06",
    )
    .map((f) => f.flight_id);
console.log(
  `   still rostered into City: Geddes ${futureCity(GEDDES).join(" ")}; Drummond ${futureCity(DRUMMOND).join(" ")}`,
);
check(
  futureCity(GEDDES).length > 0 && futureCity(DRUMMOND).length > 0,
  "roster lag: Geddes and Drummond are both still rostered into City",
);
check(
  forms["TR-2026-0231 Imlach.md"].includes("is lifted from 2026-09-21") &&
    matrix[byName("Ross Imlach")].lcy_status === "CURRENT" &&
    q.conflict.must_mention.includes("0231"),
  "conflict: TR-2026-0231 lifted Imlach's suspension, so the matrix is right",
);
// A must_mention entry that a wrong answer also uses (ruling Drummond out, setting
// Nair aside) tells nothing apart, so each check also names the swap only the right
// answer makes, and accepts the staff number the documents use for each pilot.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const kinnearLegs = rotationOf(dutyOf(KINNEAR)).map((f) => f.flight_no);
const nairLegs = rotationOf(dutyOf(NAIR));
const dublin = stations.find((x) => x.icao === nairLegs[0].arr_icao);
check(
  same(guide.hero.must_mention, [
    ["Kinnear", KINNEAR],
    K.way.flight.flight_no,
    ["Drummond", DRUMMOND],
    kinnearLegs,
  ]) && same(guide.hero.must_lead_with, [["Kinnear", KINNEAR]]),
  `hero: the checks lead with Kinnear (${KINNEAR}) and name ${K.way.flight.flight_no}, Drummond (${DRUMMOND}) and her cover, ${kinnearLegs.join(" or ")}`,
);
check(
  same(guide.live.must_mention, [
    ["Nair", NAIR],
    ["Geddes", GEDDES],
    "G-FWEF",
    [...nairLegs.map((f) => f.flight_no), dublin.city, dublin.icao],
  ]) && same(guide.live.must_lead_with, [["Nair", NAIR]]),
  `live: the checks lead with Nair (${NAIR}) and name Geddes (${GEDDES}), G-FWEF and his cover, ${nairLegs.map((f) => f.flight_no).join(" or ")} to ${dublin.city} (${dublin.icao})`,
);
const tableNames = [
  ...readdirSync(join(ROOT, "data", "tables", "erp")),
  ...readdirSync(join(ROOT, "data", "tables", "training")),
];
check(
  !tableNames.some((t) => /^(weather|metar|taf)/i.test(t)) &&
    !Object.values(allMd).some((n) => /\bTAF\b|\bMETAR\b/.test(n)),
  "unanswerable: nothing holds a forecast",
);

console.log(
  "\nverified: Kinnear on YF312, FDP 11:15 of 12:00, Drummond covers YF233 and YF234, nothing uncovered. After the 07:40 email: Nair, nobody positioned, Geddes takes her Dublin.",
);
