// Builds this guide's data/: Fulmar Airways, an invented UK regional airline, on
// one morning: Tuesday 3 November 2026, 07:10Z, five minutes after a captain
// called in sick. Everything private is made up from a seed; the real public
// layer (airports from OurAirports, the FDP table and quoted points from UK
// Regulation (EU) No 965/2012) is held here as literals, with its source and
// checksum in data/SOURCES.md.
//
//   node guides/regulation-aware-resourcing/airline/scripts/build.mjs
//
// The PDFs need a Chrome (see htmlToPdf in _shared/lib.mjs). A run writes the same
// files but for the PDFs' creation dates. Nothing in verify.mjs comes from here.

import { rmSync } from "node:fs";
import { join } from "node:path";
import {
  addDays,
  day,
  random,
  sqlInserts,
  toCsv,
  write,
} from "../../../_shared/lib.mjs";
import { buildDocuments } from "./documents.mjs";

const ROOT = join(import.meta.dirname, "..");
const DATA = join(ROOT, "data");
const r = random(20261117);

const START = "2026-10-06";
const END = "2026-11-08";
const HERO = "2026-11-03";
const AS_OF = "2026-11-03T07:10:00Z";
const AS_OF_MS = Date.parse(AS_OF);
// The ERP takes the training system's matrix once a week, on Friday morning.
const SYNC_DATE = "2026-10-30";
const SYNC_AT = "2026-10-30T05:00:00Z";

// ---------------------------------------------------------------- Real: airports

// OurAirports airports.csv, retrieved 2026-11-03 (public domain). crew_base and
// short_name, the name Fulmar's roster and crews use, are ours.
const SHORT_NAME = {
  EGPD: "Aberdeen",
  EGPH: "Edinburgh",
  EGAC: "Belfast City",
  EGCC: "Manchester",
  EGLC: "London City",
  EGHI: "Southampton",
  EGNT: "Newcastle",
  EGNS: "Isle of Man",
  EGPA: "Kirkwall",
  EGPB: "Sumburgh",
  EGPE: "Inverness",
  EGJJ: "Jersey",
  EIDW: "Dublin",
  EGTE: "Exeter",
};
const STATIONS = [
  [
    "EGPD",
    "ABZ",
    "Aberdeen International Airport",
    "Aberdeen",
    "GB",
    57.2019,
    -2.19778,
    215,
    "Y",
  ],
  [
    "EGPH",
    "EDI",
    "Edinburgh Airport",
    "Ingliston, Edinburgh",
    "GB",
    55.950145,
    -3.372288,
    135,
    "Y",
  ],
  [
    "EGAC",
    "BHD",
    "George Best Belfast City Airport",
    "Belfast",
    "GB",
    54.618099,
    -5.8725,
    15,
    "Y",
  ],
  [
    "EGCC",
    "MAN",
    "Manchester Airport",
    "Manchester, Greater Manchester",
    "GB",
    53.349375,
    -2.279521,
    257,
    "Y",
  ],
  [
    "EGLC",
    "LCY",
    "London City Airport",
    "London",
    "GB",
    51.505299,
    0.055278,
    19,
    "N",
  ],
  [
    "EGHI",
    "SOU",
    "Southampton Airport",
    "Southampton",
    "GB",
    50.950298,
    -1.3568,
    44,
    "N",
  ],
  [
    "EGNT",
    "NCL",
    "Newcastle International Airport",
    "Newcastle upon Tyne, Tyne and Wear",
    "GB",
    55.037958,
    -1.689577,
    266,
    "N",
  ],
  [
    "EGNS",
    "IOM",
    "Isle of Man Airport",
    "Castletown, Rushen",
    "IM",
    54.083081,
    -4.623871,
    52,
    "N",
  ],
  [
    "EGPA",
    "KOI",
    "Kirkwall Airport",
    "Kirkwall, Orkney Islands",
    "GB",
    58.957903,
    -2.905077,
    50,
    "N",
  ],
  [
    "EGPB",
    "LSI",
    "Sumburgh Airport",
    "Lerwick, Shetland",
    "GB",
    59.878899,
    -1.29556,
    20,
    "N",
  ],
  [
    "EGPE",
    "INV",
    "Inverness Airport",
    "Inverness, Highland",
    "GB",
    57.5425,
    -4.0475,
    31,
    "N",
  ],
  [
    "EGJJ",
    "JER",
    "Jersey Airport",
    "St. Peter",
    "JE",
    49.207901,
    -2.19551,
    277,
    "N",
  ],
  [
    "EIDW",
    "DUB",
    "Dublin Airport",
    "Dublin",
    "IE",
    53.428713,
    -6.262121,
    242,
    "N",
  ],
  [
    "EGTE",
    "EXT",
    "Exeter International Airport",
    "Exeter, Devon",
    "GB",
    50.734261,
    -3.413984,
    102,
    "N",
  ],
].map(
  ([
    icao,
    iata,
    name,
    city,
    country,
    latitude_deg,
    longitude_deg,
    elevation_ft,
    crew_base,
  ]) => ({
    icao,
    iata,
    name,
    city,
    country,
    latitude_deg,
    longitude_deg,
    elevation_ft,
    crew_base,
    short_name: SHORT_NAME[icao],
  }),
);

// ---------------------------------------------------------------- Real: FDP table

// UK Regulation (EU) No 965/2012, Annex III, ORO.FTL.205(b)(1), Table 2, as on
// legislation.gov.uk, retrieved 2026-11-03 (Open Government Licence v3.0).
const SECTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const TABLE_2 = [
  ["0600", "1329", "13:00 12:30 12:00 11:30 11:00 10:30 10:00 09:30 09:00"],
  ["1330", "1359", "12:45 12:15 11:45 11:15 10:45 10:15 09:45 09:15 09:00"],
  ["1400", "1429", "12:30 12:00 11:30 11:00 10:30 10:00 09:30 09:00 09:00"],
  ["1430", "1459", "12:15 11:45 11:15 10:45 10:15 09:45 09:15 09:00 09:00"],
  ["1500", "1529", "12:00 11:30 11:00 10:30 10:00 09:30 09:00 09:00 09:00"],
  ["1530", "1559", "11:45 11:15 10:45 10:15 09:45 09:15 09:00 09:00 09:00"],
  ["1600", "1629", "11:30 11:00 10:30 10:00 09:30 09:00 09:00 09:00 09:00"],
  ["1630", "1659", "11:15 10:45 10:15 09:45 09:15 09:00 09:00 09:00 09:00"],
  ["1700", "0459", "11:00 10:30 10:00 09:30 09:00 09:00 09:00 09:00 09:00"],
  ["0500", "0514", "12:00 11:30 11:00 10:30 10:00 09:30 09:00 09:00 09:00"],
  ["0515", "0529", "12:15 11:45 11:15 10:45 10:15 09:45 09:15 09:00 09:00"],
  ["0530", "0544", "12:30 12:00 11:30 11:00 10:30 10:00 09:30 09:00 09:00"],
  ["0545", "0559", "12:45 12:15 11:45 11:15 10:45 10:15 09:45 09:15 09:00"],
];
const hhmm = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
const fdp_limits = TABLE_2.flatMap(([from, to, row]) =>
  row.split(" ").map((v, i) => ({
    limit_id: `T2-${from}-${SECTORS[i]}`,
    start_from: `${from.slice(0, 2)}:${from.slice(2)}`,
    start_to: `${to.slice(0, 2)}:${to.slice(2)}`,
    sectors: SECTORS[i],
    sectors_label: SECTORS[i] === 2 ? "1-2" : String(SECTORS[i]),
    max_fdp: v,
    max_fdp_minutes: hhmm(v),
    source: "ORO.FTL.205(b)(1) Table 2",
  })),
);
function maxFdp(reportMs, sectors) {
  const d = new Date(reportMs);
  const t = d.getUTCHours() * 100 + d.getUTCMinutes();
  const band = TABLE_2.find(([from, to]) => {
    const a = Number(from),
      b = Number(to);
    return a <= b ? t >= a && t <= b : t >= a || t <= b;
  });
  const i = SECTORS.indexOf(Math.max(2, sectors));
  return hhmm(band[2].split(" ")[i]);
}

// ---------------------------------------------------------------- The fleet

const SR = ["G-FWEA", "G-FWEB", "G-FWEC", "G-FWED", "G-FWEE", "G-FWEF"];
const LR = ["G-FWEG", "G-FWEH", "G-FWEJ", "G-FWEK"];
const ATR = [
  "G-FWAA",
  "G-FWAB",
  "G-FWAC",
  "G-FWAD",
  "G-FWAE",
  "G-FWAF",
  "G-FWAG",
  "G-FWAH",
];
const aircraft = [
  ...SR.map((registration, i) => ({
    registration,
    fleet: "E190",
    variant: "ERJ 190-100 SR",
    seats: 98,
    home_base_icao: ["EGPD", "EGPH", "EGPD", "EGAC", "EGCC", "EGPD"][i],
    delivered_on: addDays("2014-03-10", i * 211),
    status: registration === "G-FWEF" ? "IN CHECK" : "ACTIVE",
  })),
  ...LR.map((registration, i) => ({
    registration,
    fleet: "E190",
    variant: "ERJ 190-100 LR",
    seats: 100,
    home_base_icao: ["EGPH", "EGAC", "EGCC", "EGPD"][i],
    delivered_on: addDays("2016-09-02", i * 167),
    status: "ACTIVE",
  })),
  ...ATR.map((registration, i) => ({
    registration,
    fleet: "AT76",
    variant: "ATR 72-600",
    seats: 70,
    home_base_icao: [
      "EGPD",
      "EGPD",
      "EGPH",
      "EGPH",
      "EGCC",
      "EGCC",
      "EGAC",
      "EGPD",
    ][i],
    delivered_on: addDays("2018-02-19", i * 143),
    status: "ACTIVE",
  })),
];
const seatsOf = Object.fromEntries(
  aircraft.map((a) => [a.registration, a.seats]),
);

// ---------------------------------------------------------------- The timetable

const BLOCK = {
  E190: {
    "EGPD-EGLC": 100,
    "EGPH-EGLC": 90,
    "EGAC-EGLC": 90,
    "EGCC-EGLC": 65,
    "EGPD-EGCC": 80,
    "EGPD-EGAC": 75,
    "EGPD-EIDW": 85,
    "EGPH-EGJJ": 110,
    "EGPH-EGAC": 55,
    "EGPH-EGHI": 90,
    "EGAC-EGHI": 85,
    "EGCC-EGJJ": 85,
    "EGCC-EGAC": 60,
    "EGCC-EIDW": 60,
    "EGCC-EGPH": 65,
  },
  AT76: {
    "EGPD-EGPA": 50,
    "EGPD-EGPH": 45,
    "EGPD-EGPB": 65,
    "EGPD-EGNT": 55,
    "EGPD-EGPE": 35,
    "EGPD-EGCC": 85,
    "EGPH-EGPA": 70,
    "EGPH-EGNS": 55,
    "EGPH-EGNT": 35,
    "EGPH-EGAC": 55,
    "EGPH-EGPE": 45,
    "EGCC-EGNS": 45,
    "EGCC-EGTE": 65,
    "EGCC-EGNT": 40,
    "EGAC-EGNS": 35,
    "EGAC-EGTE": 80,
    "EGAC-EGNT": 65,
  },
};
const blockOf = (fleet, a, b) => {
  const m = BLOCK[fleet][`${a}-${b}`] ?? BLOCK[fleet][`${b}-${a}`];
  if (!m) throw new Error(`no block time for ${fleet} ${a}-${b}`);
  return m;
};
// A pair of legs out and back from `a` to `b`.
const pair = (out, back, a, b, std1, std2) => [
  [out, a, b, std1],
  [back, b, a, std2],
];
const T = (id, base, fleet, tail, days, ...legs) => ({
  id,
  base,
  fleet,
  tail,
  days,
  legs: legs.flat(),
});
const W = "12345";

const TEMPLATES = [
  // Aberdeen, E190
  T(
    "ABZ-E1",
    "EGPD",
    "E190",
    "G-FWEA",
    W,
    pair(411, 412, "EGPD", "EGLC", "06:10", "08:25"),
    pair(413, 414, "EGPD", "EGLC", "10:40", "12:55"),
  ),
  T(
    "ABZ-E1S",
    "EGPD",
    "E190",
    "G-FWEA",
    "6",
    pair(411, 412, "EGPD", "EGLC", "06:10", "08:25"),
  ),
  T(
    "ABZ-E2",
    "EGPD",
    "E190",
    "G-FWEA",
    "123457",
    pair(431, 432, "EGPD", "EGLC", "15:10", "17:25"),
  ),
  T(
    "ABZ-E3",
    "EGPD",
    "E190",
    "G-FWEC",
    W,
    pair(650, 651, "EGPD", "EGAC", "08:40", "10:20"),
  ),
  T(
    "ABZ-E4",
    "EGPD",
    "E190",
    "G-FWEC",
    W,
    pair(417, 418, "EGPD", "EGLC", "13:00", "15:15"),
    pair(421, 422, "EGPD", "EGLC", "17:30", "19:45"),
  ),
  T(
    "ABZ-E5",
    "EGPD",
    "E190",
    "G-FWEK",
    W,
    pair(441, 442, "EGPD", "EGCC", "06:30", "08:20"),
  ),
  T(
    "ABZ-E7",
    "EGPD",
    "E190",
    "G-FWEK",
    W,
    pair(443, 444, "EGPD", "EGCC", "10:15", "12:05"),
  ),
  T(
    "ABZ-E6",
    "EGPD",
    "E190",
    "G-FWEK",
    "123457",
    pair(461, 462, "EGPD", "EIDW", "14:40", "16:40"),
  ),
  // Edinburgh, E190
  T(
    "EDI-E1",
    "EGPH",
    "E190",
    "G-FWEB",
    W,
    pair(201, 202, "EGPH", "EGLC", "06:25", "08:30"),
    pair(203, 204, "EGPH", "EGLC", "10:35", "12:40"),
  ),
  T(
    "EDI-E1S",
    "EGPH",
    "E190",
    "G-FWEB",
    "6",
    pair(201, 202, "EGPH", "EGLC", "06:25", "08:30"),
  ),
  T(
    "EDI-E4",
    "EGPH",
    "E190",
    "G-FWEB",
    W,
    pair(205, 206, "EGPH", "EGLC", "14:45", "16:50"),
    pair(207, 208, "EGPH", "EGLC", "18:55", "21:00"),
  ),
  T(
    "EDI-E4S",
    "EGPH",
    "E190",
    "G-FWEB",
    "7",
    pair(205, 206, "EGPH", "EGLC", "14:45", "16:50"),
  ),
  T(
    "EDI-E5",
    "EGPH",
    "E190",
    "G-FWEG",
    "123456",
    pair(221, 222, "EGPH", "EGJJ", "07:15", "09:40"),
  ),
  T(
    "EDI-E2",
    "EGPH",
    "E190",
    "G-FWEG",
    "123457",
    pair(233, 234, "EGPH", "EGAC", "14:20", "15:55"),
  ),
  T(
    "EDI-E3",
    "EGPH",
    "E190",
    "G-FWEG",
    "123457",
    pair(241, 242, "EGPH", "EGHI", "17:30", "19:35"),
  ),
  // Belfast City, E190
  T(
    "BHD-E1",
    "EGAC",
    "E190",
    "G-FWED",
    W,
    pair(601, 602, "EGAC", "EGLC", "06:30", "08:35"),
    pair(603, 604, "EGAC", "EGLC", "10:40", "12:45"),
  ),
  T(
    "BHD-E1S",
    "EGAC",
    "E190",
    "G-FWED",
    "6",
    pair(601, 602, "EGAC", "EGLC", "06:30", "08:35"),
  ),
  T(
    "BHD-E3",
    "EGAC",
    "E190",
    "G-FWED",
    "123457",
    pair(605, 606, "EGAC", "EGLC", "15:00", "17:05"),
  ),
  T(
    "BHD-E5",
    "EGAC",
    "E190",
    "G-FWEH",
    "123456",
    pair(631, 632, "EGAC", "EGHI", "07:05", "09:05"),
  ),
  T(
    "BHD-E2",
    "EGAC",
    "E190",
    "G-FWEH",
    "123457",
    pair(641, 642, "EGAC", "EGHI", "15:00", "16:55"),
  ),
  // Manchester, E190
  T(
    "MAN-E1",
    "EGCC",
    "E190",
    "G-FWEE",
    W,
    pair(701, 702, "EGCC", "EGLC", "07:00", "08:40"),
    pair(703, 704, "EGCC", "EGJJ", "10:30", "12:40"),
  ),
  T(
    "MAN-E1S",
    "EGCC",
    "E190",
    "G-FWEE",
    "6",
    pair(701, 702, "EGCC", "EGLC", "07:00", "08:40"),
  ),
  T(
    "MAN-E2",
    "EGCC",
    "E190",
    "G-FWEJ",
    "123456",
    pair(711, 712, "EGCC", "EGAC", "07:10", "08:40"),
    pair(713, 714, "EGCC", "EIDW", "10:20", "11:50"),
  ),
  T(
    "MAN-E3",
    "EGCC",
    "E190",
    "G-FWEJ",
    "123457",
    pair(721, 722, "EGCC", "EGPH", "14:00", "15:40"),
    pair(723, 724, "EGCC", "EGAC", "17:20", "18:55"),
  ),
  // Aberdeen, ATR
  T(
    "ABZ-A1",
    "EGPD",
    "AT76",
    "G-FWAA",
    "123456",
    pair(301, 302, "EGPD", "EGPA", "07:00", "08:15"),
    pair(311, 312, "EGPD", "EGPH", "09:40", "10:55"),
  ),
  T(
    "ABZ-A2",
    "EGPD",
    "AT76",
    "G-FWAA",
    "123457",
    pair(303, 304, "EGPD", "EGPA", "12:20", "13:35"),
    pair(313, 314, "EGPD", "EGPH", "15:10", "16:20"),
  ),
  T(
    "ABZ-A3",
    "EGPD",
    "AT76",
    "G-FWAB",
    "123456",
    pair(321, 322, "EGPD", "EGPB", "06:50", "08:20"),
    pair(323, 324, "EGPD", "EGPB", "10:00", "11:35"),
  ),
  T(
    "ABZ-A4",
    "EGPD",
    "AT76",
    "G-FWAB",
    "123457",
    pair(331, 332, "EGPD", "EGNT", "13:20", "14:45"),
    pair(333, 334, "EGPD", "EGNT", "16:15", "17:40"),
  ),
  T(
    "ABZ-A5",
    "EGPD",
    "AT76",
    "G-FWAH",
    W,
    pair(341, 342, "EGPD", "EGPE", "07:30", "08:30"),
    pair(343, 344, "EGPD", "EGPB", "09:45", "11:20"),
  ),
  T(
    "ABZ-A6",
    "EGPD",
    "AT76",
    "G-FWAH",
    W,
    pair(345, 346, "EGPD", "EGPA", "14:30", "15:50"),
    pair(347, 348, "EGPD", "EGPE", "17:20", "18:20"),
  ),
  // Edinburgh, ATR
  T(
    "EDI-A1",
    "EGPH",
    "AT76",
    "G-FWAC",
    "123456",
    pair(251, 252, "EGPH", "EGPA", "07:10", "08:45"),
    pair(253, 254, "EGPH", "EGNS", "10:35", "12:00"),
  ),
  T(
    "EDI-A2",
    "EGPH",
    "AT76",
    "G-FWAC",
    "123457",
    pair(255, 256, "EGPH", "EGNT", "14:00", "15:05"),
    pair(257, 258, "EGPH", "EGNT", "16:30", "17:35"),
  ),
  T(
    "EDI-A3",
    "EGPH",
    "AT76",
    "G-FWAD",
    W,
    pair(261, 262, "EGPH", "EGAC", "07:00", "08:25"),
    pair(265, 266, "EGPH", "EGPE", "10:00", "11:15"),
  ),
  T(
    "EDI-A4",
    "EGPH",
    "AT76",
    "G-FWAD",
    W,
    pair(263, 264, "EGPH", "EGAC", "16:10", "17:35"),
  ),
  // Manchester, ATR
  T(
    "MAN-A1",
    "EGCC",
    "AT76",
    "G-FWAE",
    "123456",
    pair(553, 554, "EGCC", "EGPD", "09:00", "10:55"),
    pair(501, 502, "EGCC", "EGNS", "12:55", "14:10"),
  ),
  T(
    "MAN-A2",
    "EGCC",
    "AT76",
    "G-FWAE",
    "123457",
    pair(503, 504, "EGCC", "EGTE", "15:30", "17:05"),
  ),
  T(
    "MAN-A3",
    "EGCC",
    "AT76",
    "G-FWAF",
    "123456",
    pair(505, 506, "EGCC", "EGNT", "06:40", "07:50"),
    pair(507, 508, "EGCC", "EGNS", "09:10", "10:25"),
  ),
  T(
    "MAN-A4",
    "EGCC",
    "AT76",
    "G-FWAF",
    "123457",
    pair(509, 510, "EGCC", "EGTE", "13:00", "14:35"),
    pair(511, 512, "EGCC", "EGNT", "16:20", "17:30"),
  ),
  // Belfast City, ATR
  T(
    "BHD-A1",
    "EGAC",
    "AT76",
    "G-FWAG",
    "123456",
    pair(611, 612, "EGAC", "EGNS", "07:00", "08:00"),
    pair(613, 614, "EGAC", "EGTE", "09:15", "11:05"),
  ),
  T(
    "BHD-A2",
    "EGAC",
    "AT76",
    "G-FWAG",
    "123457",
    pair(615, 616, "EGAC", "EGNT", "13:30", "15:05"),
    pair(617, 618, "EGAC", "EGNS", "16:50", "17:55"),
  ),
];

const dates = [];
for (let d = START; d <= END; d = addDays(d, 1)) dates.push(d);
const weekday = (d) => String(day(d).getUTCDay() || 7);
const at = (d, t) => Date.parse(`${d}T${t}:00Z`);
const Z = (ms) => new Date(ms).toISOString().replace(".000Z", "Z");
const clock = (ms) => new Date(ms).toISOString().slice(11, 16);

const timetableRows = new Map();
for (const t of TEMPLATES)
  for (const [no, a, b, std] of t.legs) {
    const flight_no = `YF${no}`;
    const key = `${flight_no}`;
    const block = blockOf(t.fleet, a, b);
    const row = timetableRows.get(key) ?? {
      flight_no,
      dep_icao: a,
      arr_icao: b,
      std_time: std,
      sta_time: clock(at("2026-11-03", std) + block * 60000),
      block_minutes: block,
      fleet: t.fleet,
      days_of_operation: "",
      programme: "NW26-A",
      valid_from: "2026-10-05",
      valid_to: "2026-11-29",
    };
    row.days_of_operation = [...new Set(row.days_of_operation + t.days)]
      .sort()
      .join("");
    timetableRows.set(key, row);
  }
const timetable = [...timetableRows.values()].sort((a, b) =>
  a.flight_no.localeCompare(b.flight_no),
);

// ---------------------------------------------------------------- Pilots

const FIRST = [
  "Alan",
  "Alison",
  "Amy",
  "Andrew",
  "Angus",
  "Anna",
  "Ben",
  "Beth",
  "Blair",
  "Bronagh",
  "Calum",
  "Carol",
  "Catriona",
  "Ciaran",
  "Claire",
  "Colin",
  "Craig",
  "Daniel",
  "David",
  "Deirdre",
  "Dermot",
  "Donald",
  "Douglas",
  "Duncan",
  "Eilidh",
  "Elaine",
  "Emma",
  "Eoin",
  "Erin",
  "Fergus",
  "Fiona",
  "Gareth",
  "Gavin",
  "Gemma",
  "Gillian",
  "Gordon",
  "Hamish",
  "Hazel",
  "Helen",
  "Hugh",
  "Iain",
  "Imran",
  "Isla",
  "Jack",
  "James",
  "Jamie",
  "Jennifer",
  "Joanne",
  "John",
  "Jonathan",
  "Kate",
  "Keith",
  "Kenneth",
  "Kirsty",
  "Laura",
  "Lewis",
  "Liam",
  "Linda",
  "Lorna",
  "Lucy",
  "Malcolm",
  "Marek",
  "Mark",
  "Martin",
  "Mary",
  "Michael",
  "Mhairi",
  "Naomi",
  "Niall",
  "Nicola",
  "Oliver",
  "Owen",
  "Patrick",
  "Paul",
  "Peter",
  "Rachel",
  "Rebecca",
  "Richard",
  "Robert",
  "Rory",
  "Rosie",
  "Ross",
  "Ryan",
  "Samir",
  "Sandra",
  "Sarah",
  "Sean",
  "Shona",
  "Simon",
  "Sinead",
  "Steven",
  "Susan",
  "Thomas",
  "Una",
  "Victoria",
  "William",
  "Yusuf",
  "Zoe",
];
const LAST = [
  "Abernethy",
  "Adair",
  "Ahmed",
  "Aitken",
  "Anderson",
  "Bain",
  "Baird",
  "Barclay",
  "Beattie",
  "Begg",
  "Bell",
  "Birnie",
  "Boyle",
  "Brodie",
  "Buchan",
  "Burnett",
  "Byrne",
  "Cairns",
  "Calder",
  "Campbell",
  "Carmichael",
  "Chalmers",
  "Clark",
  "Coull",
  "Crawford",
  "Cruickshank",
  "Cunningham",
  "Dalgarno",
  "Devlin",
  "Dickson",
  "Doherty",
  "Duthie",
  "Elder",
  "Ewen",
  "Farquhar",
  "Ferguson",
  "Finnie",
  "Forbes",
  "Fyfe",
  "Gallagher",
  "Gibb",
  "Gillespie",
  "Gordon",
  "Gray",
  "Haldane",
  "Henderson",
  "Hepburn",
  "Hughes",
  "Innes",
  "Irvine",
  "Jamieson",
  "Kane",
  "Keith",
  "Kerr",
  "Kowalski",
  "Laing",
  "Lamont",
  "Leask",
  "Lennox",
  "Lindsay",
  "Logie",
  "Lyall",
  "MacAskill",
  "MacLeod",
  "Magee",
  "Marr",
  "Mathieson",
  "McBride",
  "McCann",
  "McGill",
  "McKay",
  "McNeill",
  "Melvin",
  "Milne",
  "Mitchell",
  "Morrison",
  "Mowat",
  "Muir",
  "Murray",
  "Nicol",
  "Nolan",
  "O'Hare",
  "Orr",
  "Paterson",
  "Patel",
  "Petrie",
  "Pirie",
  "Quinn",
  "Rae",
  "Ramsay",
  "Rennie",
  "Riddell",
  "Robb",
  "Robertson",
  "Rooney",
  "Scott",
  "Shand",
  "Shaw",
  "Sim",
  "Sinclair",
  "Skene",
  "Smart",
  "Stephen",
  "Strachan",
  "Sutherland",
  "Tait",
  "Taylor",
  "Thain",
  "Thomson",
  "Tocher",
  "Walker",
  "Watt",
  "Webster",
  "Whyte",
  "Wilson",
  "Wiseman",
  "Yule",
  "Young",
];

// The office staff, by staff number, department and role. No pilot shares a name with them.
const OFFICE = [
  ["90011", "Moira Dunbar", "Crew Control", "Crew Control Manager"],
  ["90014", "Gregor Sim", "Crew Control", "Duty Crew Controller"],
  ["90017", "Laura Petrie", "Crew Control", "Duty Crew Controller"],
  ["90021", "Anna Kerr", "Rostering", "Rostering Lead"],
  ["90025", "Karen Whyte", "Training Records", "Training Records Officer"],
  ["90031", "Tom Baxter", "Maintenance Control", "Duty Maintenance Controller"],
  ["90033", "Jas Sandhu", "Technical Services", "Modifications Engineer"],
  ["90041", "David Ross", "Flight Operations", "Director of Flight Operations"],
  ["90044", "Fiona Greig", "Safety", "Safety Manager"],
  ["90046", "Sam Okafor", "Safety", "FDM Analyst"],
  ["90052", "Mark Hendry", "Ground Operations", "Station Manager Aberdeen"],
  ["90055", "Eilidh Munro", "Crew Services", "Crew Services Coordinator"],
  ["90061", "Rachel Stewart", "People", "People Partner"],
  ["90065", "Iain Cowie", "Network Planning", "Network Planner"],
  ["90071", "Beth Anderson", "Movement Control", "Duty Movement Controller"],
  ["90074", "Owen Rennie", "Movement Control", "Duty Movement Controller"],
  ["90081", "Hazel Nicol", "Finance", "Finance Business Partner"],
];
// Names given by hand further down, which no draw may take first. A draw that lands on
// one is drawn again from a stream of its own, so the main stream, and everything
// drawn after, stays as it was.
const RESERVED = new Set([
  "Iain Barclay",
  "Blair Brodie",
  ...OFFICE.map(([, name]) => name),
]);
const aside = random(20261118);
const usedNames = new Set();
function newName() {
  for (;;) {
    let n = `${r.pick(FIRST)} ${r.pick(LAST)}`;
    while (RESERVED.has(n) && !usedNames.has(n))
      n = `${aside.pick(FIRST)} ${aside.pick(LAST)}`;
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
  }
}
const PREFIX = { EGPD: 3, EGPH: 5, EGAC: 6, EGCC: 7 };
const usedStaff = new Set();
function newStaff(base) {
  for (;;) {
    const s = `${PREFIX[base]}${r.int(0, 2)}${String(r.int(200, 998)).padStart(3, "0")}`;
    if (!usedStaff.has(s)) {
      usedStaff.add(s);
      return s;
    }
  }
}

// The captains the morning turns on, then those who fill the roster around them.
// hero: what they are doing on 3 November. holder: holds the LCY qualification.
const P = (staff_no, name, base, opts) => ({
  staff_no,
  name,
  base,
  fleet: "E190",
  rank: "CPT",
  holder: true,
  sa2: true,
  plant: true,
  ...opts,
});
const NAMED = [
  P("30112", "Fraser Mackie", "EGPD", {
    hero: "ABZ-E4",
    role: "the sick captain",
  }),
  P("30147", "Stuart Geddes", "EGPD", {
    hero: "SBY",
    role: "Aberdeen standby, the obvious answer",
  }),
  P("30186", "Neil Urquhart", "EGPD", {
    hero: "GND",
    role: "Aberdeen office day, recency lapsed",
    lastLanding: "2026-07-15",
    noLcyFlights: true,
  }),
  P("30231", "Priya Nair", "EGPD", {
    hero: "ABZ-E6",
    sa2: false,
    role: "Aberdeen, no SA-2 differences",
    sa2Booked: "2026-11-10",
    lastLanding: "2026-10-16",
  }),
  P("52084", "Morag Kinnear", "EGPH", {
    hero: "EDI-E2",
    role: "the right answer",
  }),
  P("52117", "Aileen Drummond", "EGPH", {
    hero: "SBY",
    role: "Edinburgh standby, kept off City on a line check form",
  }),
  P("52163", "Callum Reith", "EGPH", { hero: "EDI-E3", role: "runner-up" }),
  P("61042", "Conor McAteer", "EGAC", {
    hero: "BHD-E2",
    role: "Belfast, full flights with no cover",
  }),
  P("70356", "Thomas Ashworth", "EGCC", {
    hero: "SBY",
    role: "Manchester standby, FDP over",
  }),
  // Who writes the reports and signs the notices.
  P("30021", "Alasdair Moir", "EGPD", {
    hero: "ABZ-E1",
    ltc: true,
    tri: true,
    plant: false,
  }),
  P("52009", "Sheena Laidlaw", "EGPH", {
    hero: "EDI-E1",
    ltc: true,
    tri: true,
    plant: false,
  }),
  P("61005", "Declan Rooney", "EGAC", {
    hero: "BHD-E1",
    ltc: true,
    plant: false,
  }),
  P("70012", "Helen Fairbairn", "EGCC", {
    hero: "MAN-E1",
    ltc: true,
    tri: true,
    plant: false,
  }),
  // Named in forms, Slack and email, beside the morning.
  P("30295", "Ross Imlach", "EGPD", {
    hero: "OFF",
    plant: false,
    role: "suspended in September, restored in October",
  }),
  P("52240", "Ewan Tait", "EGPH", {
    hero: "LVE",
    plant: false,
    status: "SUSPENDED",
    noLcyFlights: true,
    lastLanding: "2026-09-25",
    longLeave: true,
    role: "suspended and recorded as such",
  }),
];
for (const n of NAMED) {
  usedNames.add(n.name);
  usedStaff.add(n.staff_no);
}

const fill = (base, spec) =>
  spec.flatMap(([count, opts]) =>
    Array.from({ length: count }, () => ({
      staff_no: opts.staff_no ?? newStaff(base),
      name: opts.name ?? newName(),
      base,
      fleet: "E190",
      rank: "CPT",
      holder: true,
      sa2: true,
      plant: false,
      ...opts,
    })),
  );
const E190_CAPTAINS = [
  ...NAMED,
  // Aberdeen: 15. E1 Moir, E4 Mackie; these complete it.
  ...fill("EGPD", [
    [
      1,
      {
        hero: "ABZ-E2",
        sa2: false,
        sa2Booked: "2026-11-24",
        name: "Iain Barclay",
      },
    ],
    [1, { hero: "OFF" }],
    [1, { hero: "OFF", sa2: false }],
    [1, { hero: "LVE" }],
    [1, { hero: "ABZ-E3", holder: false, sa2: false }],
    [1, { hero: "ABZ-E5", holder: false, sa2: false }],
    [1, { hero: "ABZ-E7", holder: false, sa2: false }],
    [2, { hero: "OFF", holder: false, sa2: false }],
  ]),
  // Edinburgh: 11.
  ...fill("EGPH", [
    [1, { hero: "EDI-E4" }],
    [2, { hero: "OFF" }],
    [
      1,
      {
        hero: "LVE",
        lastLanding: "2026-06-27",
        noLcyFlights: true,
        name: "Blair Brodie",
      },
    ],
    [1, { hero: "EDI-E5", holder: false, sa2: false }],
    [1, { hero: "OFF", holder: false, sa2: false }],
  ]),
  // Belfast City: 9.
  ...fill("EGAC", [
    [1, { hero: "BHD-E3" }],
    [1, { hero: "OFF", sa2: false }],
    [1, { hero: "SIM" }],
    [1, { hero: "BHD-E5", holder: false, sa2: false }],
    [3, { hero: "OFF", holder: false, sa2: false }],
  ]),
  // Manchester: 7.
  ...fill("EGCC", [
    [1, { hero: "OFF" }],
    [1, { hero: "MAN-E2", holder: false, sa2: false }],
    [1, { hero: "MAN-E3", holder: false, sa2: false }],
    [2, { hero: "OFF", holder: false, sa2: false }],
  ]),
];

const others = [];
// The chief pilot and the fleet managers fly the ATR, so never come up as cover
// for an E190.
const OGILVIE = {
  staff_no: "30004",
  name: "Ruth Ogilvie",
  base: "EGPD",
  fleet: "AT76",
  rank: "CPT",
  holder: false,
  sa2: false,
  ltc: true,
  tri: true,
  plant: false,
};
usedNames.add(OGILVIE.name);
usedStaff.add(OGILVIE.staff_no);
others.push(OGILVIE);
// Crew the forms and the chat name, so they keep their names and numbers.
const CAST = [
  ["30655", "Hamish Leask", "EGPD", "E190", "FO", true],
  ["30671", "Yusuf Ahmed", "EGPD", "E190", "FO", true],
  ["52355", "Zoe Milne", "EGPH", "E190", "FO", true],
  ["61344", "Sinead Magee", "EGAC", "E190", "FO", true],
  ["70477", "Ben Quinn", "EGCC", "E190", "FO", true],
  ["30612", "Rory Thain", "EGPD", "AT76", "CPT", false],
  ["61188", "Una Devlin", "EGAC", "AT76", "CPT", false],
  ["52461", "Marek Kowalski", "EGPH", "AT76", "FO", false],
];
for (const [staff_no, name, base, fleet, rank, holder] of CAST) {
  usedNames.add(name);
  usedStaff.add(staff_no);
  others.push({
    staff_no,
    name,
    base,
    fleet,
    rank,
    holder,
    sa2: holder,
    plant: false,
    ltc: false,
    tri: false,
    cast: true,
  });
}
for (const n of ["Iain Barclay", "Blair Brodie"]) usedNames.add(n);
const addCrew = (base, fleet, rank, count, holderShare) => {
  for (let i = 0; i < count; i++) {
    const holder = fleet === "E190" && r.bool(holderShare);
    others.push({
      staff_no: newStaff(base),
      name: newName(),
      base,
      fleet,
      rank,
      holder,
      sa2: holder && r.bool(0.7),
      plant: false,
      ltc: rank === "CPT" && r.bool(0.08),
      tri: rank === "CPT" && r.bool(0.05),
    });
  }
};
addCrew("EGPD", "E190", "FO", 13, 0.75);
addCrew("EGPH", "E190", "FO", 10, 0.8);
addCrew("EGAC", "E190", "FO", 8, 0.75);
addCrew("EGCC", "E190", "FO", 6, 0.75);
addCrew("EGPD", "AT76", "CPT", 10, 0);
addCrew("EGPH", "AT76", "CPT", 8, 0);
addCrew("EGCC", "AT76", "CPT", 8, 0);
addCrew("EGAC", "AT76", "CPT", 4, 0);
addCrew("EGPD", "AT76", "FO", 12, 0);
addCrew("EGPH", "AT76", "FO", 7, 0);
addCrew("EGCC", "AT76", "FO", 8, 0);
addCrew("EGAC", "AT76", "FO", 5, 0);
const PILOTS = [...E190_CAPTAINS, ...others];
const byStaff = Object.fromEntries(PILOTS.map((p) => [p.staff_no, p]));

// ---------------------------------------------------------------- The roster

const dayIndex = (d) => dates.indexOf(d);
const HERO_I = dayIndex(HERO);
const ON_FIRST = 3; // position in the 8-day cycle of the first day on
for (const p of PILOTS) {
  // Five on, three off.
  let pos;
  if (p.hero === "OFF") pos = r.int(0, 2);
  else if (p.hero === "LVE") pos = r.int(0, 7);
  else if (p.hero) pos = r.int(ON_FIRST, 7);
  else pos = r.int(0, 7);
  p.offset = (((pos - HERO_I) % 8) + 8) % 8;
  p.onCycle = (i) => (i + p.offset) % 8 >= 3;
  p.lastRelease = null;
  p.lastDuty = 0;
  p.log = [];
}
// Leave blocks: forced ones over the hero day, others sprinkled.
for (const p of PILOTS) {
  p.leave = new Set();
  if (p.hero === "LVE")
    for (let i = p.longLeave ? 0 : HERO_I - 3; i <= HERO_I + 6; i++)
      p.leave.add(i);
}
for (const p of others)
  if (r.bool(0.1)) {
    const from = r.int(0, dates.length - 8);
    for (let i = from; i < from + 7; i++) p.leave.add(i);
  }
// Two who are long out of the air, with a lapsed medical to show for it.
const grounded = others
  .filter((p) => p.staff_no !== "30004" && !p.cast && p.fleet === "AT76")
  .slice(0, 2);
for (const p of grounded) {
  p.grounded = true;
  for (let i = 0; i < dates.length; i++) p.leave.add(i);
}

const dutyRows = [];
const flightRows = [];
const flightByKey = new Map();
const lcyLandings = {};
const FORCED = {
  // The sectors of two line checks, with the checker free for the second.
  "30147|2026-10-06": "ABZ-E1",
  "30231|2026-10-20": "ABZ-E1",
  "52117|2026-10-26": "EDI-E1",
  // Wednesday's go-around at London City.
  "30147|2026-10-28": "ABZ-E2",
  // The roster doesn't know yet what the email, the form and the notice say.
  "30147|2026-11-05": "ABZ-E2",
  "52117|2026-11-05": "EDI-E4",
  "30231|2026-11-06": "ABZ-E4",
  // The first officer on the Dublin that Slack worries about the night before.
  "30671|2026-11-03": "ABZ-E6",
};
const SA2_TAILS = new Set(["G-FWEC", "G-FWEE"]);
const SA2_FROM = "2026-10-29";
// Who the roster team quietly kept off London City, before it next rebuilt.
const SUSPENDED = {
  30147: ["2026-10-29", "2026-11-02"],
  52117: ["2026-10-27", "2026-11-02"],
  30295: ["2026-08-31", "2026-09-21"],
};
// While a tail is at Prestwick, its flying goes on another SR.
const tailOn = (tail, d) => {
  if (tail === "G-FWEC" && d >= "2026-10-19" && d <= "2026-10-28")
    return "G-FWEF";
  if (tail === "G-FWEE" && d >= "2026-10-12" && d <= "2026-10-18")
    return "G-FWEF";
  if (tail === "G-FWEE" && d >= "2026-10-19" && d <= "2026-10-23")
    return "G-FWEB";
  return tail;
};

const touchesLcy = (t) =>
  t.legs.some(([, a, b]) => a === "EGLC" || b === "EGLC");
const durationOf = (d, t) => {
  const legs = t.legs.map(([no, a, b, std]) => {
    const dep = at(d, std);
    return { no, a, b, dep, arr: dep + blockOf(t.fleet, a, b) * 60000 };
  });
  return {
    legs,
    report: legs[0].dep - 3600000,
    fdpEnd: legs.at(-1).arr,
    release: legs.at(-1).arr + 1800000,
  };
};
const flightMin = (legs) =>
  legs.reduce((n, l) => n + (l.arr - l.dep) / 60000, 0);
const minutes = (a, b) => Math.round((b - a) / 60000);

function canFly(p, t, d, duty, opts = {}) {
  const i = dayIndex(d);
  if (p.fleet !== t.fleet || p.base !== t.base) return false;
  if (p.leave.has(i)) return false;
  if (p.lastRelease !== null) {
    const rest = Math.max(p.lastDuty * 60000, 12 * 3600000);
    if (duty.report < p.lastRelease + rest) return false;
  }
  // The morning's captains are rested for the earliest they could be called on to report.
  if (p.plant && d === addDays(HERO, -1) && duty.release > at(d, "19:30"))
    return false;
  // Next day's fixed duty, if any.
  const next =
    d === addDays(HERO, -1) && p.hero
      ? p.hero
      : FORCED[`${p.staff_no}|${addDays(d, 1)}`];
  if (next) {
    const nt = TEMPLATES.find((x) => x.id === next);
    if (nt) {
      const nd = durationOf(addDays(d, 1), nt);
      const len = minutes(duty.report, duty.release);
      if (nd.report < duty.release + Math.max(len * 60000, 12 * 3600000))
        return false;
    }
    if (
      next === "SBY" &&
      duty.release > at(addDays(d, 1), "06:00") - 12 * 3600000
    )
      return false;
  }
  const since = (days, f) =>
    p.log
      .filter((x) => x.report >= duty.report - days * 86400000)
      .reduce((n, x) => n + f(x), 0);
  if (since(7, (x) => x.duty) + minutes(duty.report, duty.release) > 56 * 60)
    return false;
  if (since(14, (x) => x.duty) + minutes(duty.report, duty.release) > 104 * 60)
    return false;
  if (since(28, (x) => x.duty) + minutes(duty.report, duty.release) > 182 * 60)
    return false;
  if (since(28, (x) => x.flight) + flightMin(duty.legs) > 94 * 60) return false;
  if (touchesLcy(t)) {
    if (!p.holder || p.noLcyFlights) return false;
    if (p.rank === "CPT") {
      const s = SUSPENDED[p.staff_no];
      if (s && d >= s[0] && d <= s[1]) return false;
      if (SA2_TAILS.has(t.tail) && d >= SA2_FROM && !p.sa2 && !opts.force)
        return false;
    }
  }
  return true;
}

const FLOWN = (ms) => ms < AS_OF_MS;
function logDuty(p, row, flight = 0) {
  p.log.push({
    report: Date.parse(row.report_utc),
    duty: row.duty_minutes,
    flight,
    code: row.duty_code,
  });
}
function pushFlt(p, t, d, duty, status) {
  const len = minutes(duty.report, duty.release);
  const sectors = duty.legs.length;
  const row = {
    duty_id: `${p.staff_no}-${d.replaceAll("-", "")}`,
    staff_no: p.staff_no,
    duty_date: d,
    duty_code: "FLT",
    base_icao: p.base,
    rotation_ref: `${t.id}-${d.replaceAll("-", "")}`,
    report_utc: Z(duty.report),
    release_utc: Z(duty.release),
    fdp_end_utc: Z(duty.fdpEnd),
    sectors,
    fdp_minutes: minutes(duty.report, duty.fdpEnd),
    max_fdp_minutes: maxFdp(duty.report, sectors),
    duty_minutes: len,
    status,
  };
  dutyRows.push(row);
  logDuty(p, row, flightMin(duty.legs));
  p.lastRelease = duty.release;
  p.lastDuty = len;
}
function pushOther(p, d, code, startT, endT, status = null) {
  const start = startT ? at(d, startT) : null;
  const end = endT ? at(d, endT) : null;
  const len = start ? minutes(start, end) : 0;
  const countedAs =
    code === "SBY"
      ? Math.round(len * 0.25)
      : code === "GND" || code === "SIM"
        ? len
        : 0;
  const row = {
    duty_id: `${p.staff_no}-${d.replaceAll("-", "")}`,
    staff_no: p.staff_no,
    duty_date: d,
    duty_code: code,
    base_icao: p.base,
    rotation_ref: null,
    report_utc: start ? Z(start) : null,
    release_utc: end ? Z(end) : null,
    fdp_end_utc: null,
    sectors: null,
    fdp_minutes: null,
    max_fdp_minutes: null,
    duty_minutes: countedAs,
    status:
      status ??
      (end && end < AS_OF_MS ? "COMPLETE" : start ? "PLANNED" : "NOTED"),
  };
  dutyRows.push(row);
  if (start) logDuty(p, row);
  if (code === "GND" || code === "SIM") {
    p.lastRelease = end;
    p.lastDuty = len;
  }
}

// What Movement Control types into the remarks column, when anything.
const REMARKS = [
  "Late inbound",
  "ATC slot",
  "De-ice, north pad",
  "PAX medical, met on arrival",
  "Tech log entry, no delay",
  "Rtn to stand, door warning",
  "Crew late from positioning",
  "Bags offloaded, no show",
  "Wx at dest, 1 hold",
  "Fuel uplift late",
  "stand change LCY",
  "APU inop, GPU req",
];
function opsRemark(flightNo, d, st) {
  if (flightNo === "YF431" && d === "2026-10-28")
    return "GA LCY rwy 27 below 500 ft, ldg 2nd app. ASR by cmdr";
  if (st === "SCHEDULED") return null;
  return r.bool(0.05) ? r.pick(REMARKS) : null;
}

const absences = [];
let absenceNo = 4100;
const SICK_NOTE = [
  "Seasonal illness",
  "GP certificate to follow",
  "Back pain",
  "Migraine",
  "Ear infection, unfit to fly",
  "Fit note received",
];

for (const d of dates) {
  const i = dayIndex(d);
  const wd = weekday(d);
  const todays = TEMPLATES.filter((t) => t.days.includes(wd)).sort(
    (a, b) => durationOf(d, a).report - durationOf(d, b).report,
  );
  const taken = new Set();
  const sick = new Set();
  // A few go sick on any day; nobody the morning hangs on.
  for (const p of PILOTS)
    if (
      d !== HERO &&
      !p.plant &&
      !p.leave.has(i) &&
      p.onCycle(i) &&
      r.bool(0.012)
    ) {
      sick.add(p.staff_no);
      absences.push({
        absence_id: `AB${++absenceNo}`,
        staff_no: p.staff_no,
        absence_type: "SICK",
        from_date: d,
        to_date: d,
        notified_utc: Z(at(addDays(d, -1), "21:00") + r.int(0, 600) * 60000),
        note: r.pick(SICK_NOTE),
      });
    }
  const available = (p) =>
    !taken.has(p.staff_no) && !sick.has(p.staff_no) && !p.leave.has(i);
  for (const t of todays) {
    const duty = durationOf(d, t);
    const status =
      duty.fdpEnd < AS_OF_MS
        ? "FLOWN"
        : duty.report < AS_OF_MS
          ? "IN PROGRESS"
          : "PLANNED";
    const fixed = (rank) =>
      PILOTS.filter(
        (p) =>
          p.rank === rank &&
          available(p) &&
          (FORCED[`${p.staff_no}|${d}`] === t.id ||
            (d === HERO && p.hero === t.id)),
      );
    const pick = (rank) => {
      const forced = fixed(rank);
      if (forced.length) return forced[0];
      const candidates = PILOTS.filter(
        (p) =>
          p.rank === rank &&
          available(p) &&
          p.onCycle(i) &&
          !(d === HERO && p.hero) &&
          !(d === "2026-10-26" && p.staff_no === "52009") &&
          !Object.keys(FORCED).some((k) => k === `${p.staff_no}|${d}`) &&
          canFly(p, t, d, duty),
      );
      // On LCY duties, those who need the landings; elsewhere, those who don't hold it first.
      candidates.sort((a, b) => {
        const load = (x) =>
          x.log
            .filter((y) => y.report >= duty.report - 7 * 86400000)
            .reduce((n, y) => n + y.duty, 0);
        const pref = (x) => (touchesLcy(t) ? 0 : x.holder ? 1 : 0);
        return (
          pref(a) - pref(b) ||
          load(a) - load(b) ||
          a.staff_no.localeCompare(b.staff_no)
        );
      });
      if (!candidates.length) {
        // A short base on a heavy day: someone from their days off, as real
        // rosters do, within the same limits.
        const fresh = (p) => {
          // Never the sixth day running, and never eating the two days before the morning.
          const run = dutyRows.filter(
            (x) =>
              x.staff_no === p.staff_no &&
              x.duty_date >= addDays(d, -5) &&
              ["FLT", "SBY", "GND", "SIM"].includes(x.duty_code),
          ).length;
          return run < 5;
        };
        const relief = PILOTS.filter(
          (p) =>
            p.rank === rank &&
            available(p) &&
            !(d === HERO && p.hero) &&
            !(d === "2026-10-26" && p.staff_no === "52009") &&
            fresh(p) &&
            canFly(p, t, d, duty),
        );
        if (relief.length) {
          return relief[0];
        }
        throw new Error(`nobody for ${t.id} ${rank} on ${d}`);
      }
      return candidates[0];
    };
    const cpt = pick("CPT");
    taken.add(cpt.staff_no);
    const fo = pick("FO");
    taken.add(fo.staff_no);
    pushFlt(cpt, t, d, duty, status);
    pushFlt(fo, t, d, duty, status);
    for (const l of duty.legs) {
      const flight_id = `YF${l.no}-${d.replaceAll("-", "")}`;
      let atd = null,
        ata = null,
        st = "SCHEDULED";
      if (FLOWN(l.dep)) {
        const late = r.bool(0.72) ? r.int(-3, 6) : r.int(7, 42);
        atd = l.dep + late * 60000;
        const arrived = l.arr + (late + r.int(-6, 4)) * 60000;
        if (arrived < AS_OF_MS) {
          ata = arrived;
          st = "LANDED";
        } else st = "DEPARTED";
      }
      const row = {
        flight_id,
        flight_no: `YF${l.no}`,
        flight_date: d,
        dep_icao: l.a,
        arr_icao: l.b,
        std_utc: Z(l.dep),
        sta_utc: Z(l.arr),
        atd_utc: atd ? Z(atd) : null,
        ata_utc: ata ? Z(ata) : null,
        status: st,
        tail: tailOn(t.tail, d),
        fleet: t.fleet,
        rotation_ref: `${t.id}-${d.replaceAll("-", "")}`,
        captain_staff_no: cpt.staff_no,
        first_officer_staff_no: fo.staff_no,
        ops_remark: opsRemark(`YF${l.no}`, d, st),
      };
      flightRows.push(row);
      flightByKey.set(flight_id, row);
      if (l.b === "EGLC" && ata && d < SYNC_DATE) {
        lcyLandings[cpt.staff_no] = d;
        lcyLandings[fo.staff_no] = d;
      }
    }
  }
  // Everyone else's day.
  for (const p of PILOTS) {
    if (taken.has(p.staff_no)) continue;
    if (p.leave.has(i)) {
      pushOther(p, d, "LVE");
      continue;
    }
    if (sick.has(p.staff_no)) {
      pushOther(p, d, "SCK");
      continue;
    }
    if (d === "2026-10-26" && p.staff_no === "52009") {
      pushOther(p, d, "GND", "05:00", "15:00");
      continue;
    }
    if (d === HERO && p.hero) {
      if (p.hero === "SBY") pushOther(p, d, "SBY", "06:00", "14:00");
      else if (p.hero === "GND") pushOther(p, d, "GND", "09:00", "17:00");
      else if (p.hero === "SIM") pushOther(p, d, "SIM", "10:00", "16:00");
      else if (p.hero === "OFF") pushOther(p, d, "OFF");
      else throw new Error(`${p.name} wasn't given ${p.hero}`);
      continue;
    }
    if (!p.onCycle(i)) {
      pushOther(p, d, "OFF");
      continue;
    }
    pushOther(p, d, "@", null, null); // decided below, once the standby slots are known
  }
  // Standby slots from those left over; the rest are on reserve, in the simulator or in the office.
  const open = dutyRows.filter((x) => x.duty_date === d && x.duty_code === "@");
  const need = new Map();
  for (const [base, fleet, rank, from, to] of [
    ["EGPD", "E190", "CPT", "06:00", "14:00"],
    ["EGPH", "E190", "CPT", "06:00", "14:00"],
    ["EGCC", "E190", "CPT", "06:00", "14:00"],
    ["EGPD", "E190", "FO", "06:00", "14:00"],
    ["EGPH", "E190", "FO", "06:00", "14:00"],
    ["EGCC", "E190", "FO", "06:00", "14:00"],
    ["EGAC", "E190", "FO", "06:00", "14:00"],
    ["EGPD", "AT76", "CPT", "05:30", "13:30"],
    ["EGPH", "AT76", "CPT", "05:30", "13:30"],
    ["EGCC", "AT76", "CPT", "05:30", "13:30"],
    ["EGAC", "AT76", "CPT", "05:30", "13:30"],
    ["EGPD", "AT76", "CPT", "13:30", "21:30"],
    ["EGPD", "AT76", "FO", "05:30", "13:30"],
    ["EGPH", "AT76", "FO", "05:30", "13:30"],
    ["EGCC", "AT76", "FO", "05:30", "13:30"],
    ["EGAC", "AT76", "FO", "05:30", "13:30"],
  ]) {
    const key = `${base}|${fleet}|${rank}`;
    (need.get(key) ?? need.set(key, []).get(key)).push([from, to]);
  }
  for (const row of open) {
    const p = byStaff[row.staff_no];
    const slots = need.get(`${p.base}|${p.fleet}|${p.rank}`);
    dutyRows.splice(dutyRows.indexOf(row), 1);
    // The morning's E190 captains are all named, so no slot is left for chance on it.
    if (
      slots?.length &&
      !(d === HERO && p.fleet === "E190" && p.rank === "CPT")
    ) {
      const [from, to] = slots.shift();
      pushOther(p, d, "SBY", from, to);
    } else {
      const w = r.next();
      if (w < 0.12) pushOther(p, d, "SIM", "10:00", "16:00");
      else if (w < 0.24) pushOther(p, d, "GND", "09:00", "17:00");
      else pushOther(p, d, "RES", "08:00", "20:00");
    }
  }
}
for (const row of dutyRows) if (row.duty_code === "RES") row.duty_minutes = 0;

// The sick call itself.
absences.push({
  absence_id: `AB${++absenceNo}`,
  staff_no: "30112",
  absence_type: "SICK",
  from_date: HERO,
  to_date: HERO,
  notified_utc: "2026-11-03T07:05:00Z",
  note: "Called crew control. Unfit to report for rotation ABZ-E4.",
});
for (const row of dutyRows)
  if (row.staff_no === "30112" && row.duty_date === HERO)
    row.status = "SICK CALL";
// Every leave block, as the absence system holds it.
for (const p of PILOTS) {
  const days = [...p.leave].sort((a, b) => a - b);
  if (!days.length) continue;
  absences.push({
    absence_id: `AB${++absenceNo}`,
    staff_no: p.staff_no,
    absence_type: p.grounded ? "LONG TERM" : "ANNUAL LEAVE",
    from_date: dates[days[0]],
    to_date: dates[days.at(-1)],
    notified_utc: `${addDays(dates[days[0]], -r.int(21, 120))}T09:00:00Z`,
    note: p.grounded ? "Medical review. Not available for rostering." : "",
  });
}
absences.sort((a, b) => a.notified_utc.localeCompare(b.notified_utc));

// ---------------------------------------------------------------- Loads

const HERO_LOADS = {
  YF417: 86,
  YF418: 91,
  YF421: 88,
  YF422: 79,
  YF312: 58,
  YF553: 66,
  YF651: 71,
  YF233: 62,
  YF234: 54,
  YF241: 71,
  YF242: 66,
  YF641: 97,
  YF642: 95,
  YF461: 64,
  YF462: 58,
};
const flight_loads = [];
const positioning_bookings = [];
const positioned = new Map();
let bookingNo = 7000;
// Crew going to and from the simulator and the office, on the airline's own flights.
for (const row of dutyRows) {
  if (row.duty_code !== "SIM" || !r.bool(0.9)) continue;
  const p = byStaff[row.staff_no];
  const choices = flightRows.filter(
    (f) =>
      f.flight_date === row.duty_date &&
      f.dep_icao === p.base &&
      f.arr_icao === "EGCC" &&
      f.std_utc < row.report_utc,
  );
  if (!choices.length || p.base === "EGCC") continue;
  const f = r.pick(choices);
  positioning_bookings.push({
    booking_id: `PB${++bookingNo}`,
    flight_id: f.flight_id,
    staff_no: p.staff_no,
    seat_type: "PAX",
    reason: "Simulator detail",
    booked_utc: `${addDays(row.duty_date, -r.int(2, 9))}T1${r.int(0, 6)}:30:00Z`,
  });
  positioned.set(f.flight_id, (positioned.get(f.flight_id) ?? 0) + 1);
}
for (const f of flightRows) {
  const seats = seatsOf[f.tail];
  const lcy = f.arr_icao === "EGLC" || f.dep_icao === "EGLC";
  const hour = Number(f.std_utc.slice(11, 13));
  const peak = hour <= 9 || (hour >= 15 && hour <= 19);
  let lf =
    (lcy ? r.between(0.72, 0.96) : r.between(0.52, 0.88)) +
    (peak ? 0.03 : -0.03);
  if (weekday(f.flight_date) >= "6") lf -= 0.12;
  const daysOut = Math.max(0, (day(f.flight_date) - day(HERO)) / 86400000);
  lf *= 1 - 0.035 * daysOut;
  let booked = Math.min(seats, Math.max(14, Math.round(seats * lf)));
  if (f.flight_date === HERO && HERO_LOADS[f.flight_no] !== undefined)
    booked = HERO_LOADS[f.flight_no];
  const held = positioned.get(f.flight_id) ?? 0;
  flight_loads.push({
    flight_id: f.flight_id,
    seats_configured: seats,
    pax_booked: booked,
    crew_seats_held: held,
    seats_open: Math.max(0, seats - booked - held),
    jump_seat_free: "Y",
    load_as_of_utc: f.flight_date <= HERO ? AS_OF : `${HERO}T06:00:00Z`,
  });
}

// ---------------------------------------------------------------- Duty counters

const duty_counters = PILOTS.map((p) => {
  const mine = dutyRows.filter(
    (x) =>
      x.staff_no === p.staff_no &&
      x.report_utc &&
      Date.parse(x.report_utc) < AS_OF_MS,
  );
  const within = (days) =>
    mine.filter((x) => Date.parse(x.report_utc) >= AS_OF_MS - days * 86400000);
  const sum = (rows) => rows.reduce((n, x) => n + x.duty_minutes, 0);
  const flew = flightRows.filter(
    (f) =>
      (f.captain_staff_no === p.staff_no ||
        f.first_officer_staff_no === p.staff_no) &&
      Date.parse(f.std_utc) < AS_OF_MS,
  );
  const flown = (days) =>
    flew
      .filter((f) => Date.parse(f.std_utc) >= AS_OF_MS - days * 86400000)
      .reduce(
        (n, f) => n + minutes(Date.parse(f.std_utc), Date.parse(f.sta_utc)),
        0,
      );
  const worked = mine
    .filter((x) => ["FLT", "GND", "SIM"].includes(x.duty_code))
    .sort((a, b) => a.release_utc.localeCompare(b.release_utc))
    .at(-1);
  const lastLen = worked
    ? minutes(Date.parse(worked.report_utc), Date.parse(worked.release_utc))
    : 0;
  const earliest = worked
    ? Date.parse(worked.release_utc) + Math.max(lastLen * 60000, 12 * 3600000)
    : null;
  const f28 = flown(28);
  const ytd = p.grounded
    ? r.int(120, 260)
    : Math.min(860, Math.round((f28 / 60) * r.between(8.2, 10.2)));
  return {
    staff_no: p.staff_no,
    as_of_utc: AS_OF,
    duty_hours_7d: (sum(within(7)) / 60).toFixed(1),
    duty_hours_14d: (sum(within(14)) / 60).toFixed(1),
    duty_hours_28d: (sum(within(28)) / 60).toFixed(1),
    flight_hours_28d: (f28 / 60).toFixed(1),
    flight_hours_calendar_year: ytd,
    flight_hours_12m: Math.min(
      980,
      ytd + (p.grounded ? r.int(20, 80) : r.int(70, 110)),
    ),
    last_release_utc: worked ? worked.release_utc : null,
    earliest_report_after_rest_utc: earliest ? Z(earliest) : null,
    fdp_extensions_used_7d: 0,
  };
});

// ---------------------------------------------------------------- Cover searches

// Each time a controller runs the crew system's cover search for an open rotation, it
// logs the run here; what it offered is worked out below, once the matrix copy it reads
// exists.
const searchRuns = [];
const CONTROLLERS = ["90014", "90017"];
function runSearch(rotation, runMs, runBy, earliestReport, absent) {
  searchRuns.push({ rotation, runMs, runBy, earliestReport, absent });
}
// Earlier sick calls this programme: a controller ran the search for a rotation at that
// crew member's base, on the day.
for (const a of absences.filter(
  (x) => x.absence_type === "SICK" && x.from_date < HERO,
)) {
  const p = byStaff[a.staff_no];
  const open = flightRows
    .filter((f) => {
      if (f.flight_date !== a.from_date || f.dep_icao !== p.base) return false;
      const t = TEMPLATES.find(
        (x) => f.rotation_ref === `${x.id}-${a.from_date.replaceAll("-", "")}`,
      );
      return t?.fleet === p.fleet;
    })
    .at(-1);
  if (!open) continue;
  const ran = Math.max(
    Date.parse(a.notified_utc),
    Date.parse(`${a.from_date}T05:00:00Z`),
  );
  runSearch(
    open.rotation_ref,
    ran + r.int(2, 14) * 60000,
    r.pick(CONTROLLERS),
    ran + 65 * 60000,
    a.staff_no,
  );
}
// This morning's: Gregor Sim ran it three minutes after the sick call.
runSearch(
  `ABZ-E4-${HERO.replaceAll("-", "")}`,
  Date.parse("2026-11-03T07:08:00Z"),
  "90014",
  AS_OF_MS + 65 * 60000, // called at 07:15, an hour to report
  "30112",
);

// ---------------------------------------------------------------- Training records

const course_catalogue = [
  [
    "OPC",
    "Operator proficiency check",
    6,
    "All flight crew",
    "ORO.FC.230(b); OM-A 5.4",
  ],
  ["LPC", "Licence proficiency check", 12, "All flight crew", "OM-A 5.4"],
  ["LC", "Line check", 12, "All flight crew", "ORO.FC.230(c); OM-A 5.4"],
  [
    "SEP",
    "Emergency and safety equipment",
    12,
    "All flight crew",
    "ORO.FC.230(d); OM-A 5.4",
  ],
  [
    "CRM",
    "Modular crew resource management",
    12,
    "All flight crew",
    "ORO.FC.230(e); OM-A 5.4",
  ],
  ["DG", "Dangerous goods", 24, "All flight crew", "OM-A 5.4"],
  [
    "FAT",
    "Fatigue management",
    24,
    "All flight crew and crew control",
    "ORO.FTL.250; OM-A 7.15",
  ],
  ["WIN", "Winter operations ground school", 12, "All flight crew", "OM-A 5.4"],
  [
    "LCY-INI",
    "London City initial qualification",
    12,
    "E190 flight crew",
    "OM-C EGLC 3",
  ],
  [
    "LCY-REF",
    "London City annual refresher (FSTD)",
    12,
    "E190 flight crew",
    "OM-C EGLC 3",
  ],
  [
    "LCY-SUP",
    "London City supervised sector with a Line Training Captain",
    0,
    "E190 flight crew",
    "OM-C EGLC 3",
  ],
  [
    "E190-SA2",
    "E190 steep approach standard SA-2 differences",
    0,
    "E190 commanders",
    "OM-B 4.7",
  ],
  [
    "CMD",
    "Operator's command course",
    0,
    "Upgrading co-pilots",
    "ORO.FC.105(b)(3); OM-A 5.3",
  ],
  [
    "LTC",
    "Line Training Captain course",
    36,
    "Selected commanders",
    "OM-A 5.6",
  ],
  [
    "TRI",
    "Type rating instructor refresher",
    36,
    "Selected commanders",
    "OM-A 5.6",
  ],
  [
    "CAT-B",
    "Category B aerodrome self-briefing",
    12,
    "Commanders",
    "AMC1 ORO.FC.105(b)(2);(c); OM-A 5.5",
  ],
].map(([course_code, title, validity_months, applies_to, om_reference]) => ({
  course_code,
  title,
  validity_months,
  applies_to,
  om_reference,
}));

const endOfMonth = (s) => {
  const d = day(s);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))
    .toISOString()
    .slice(0, 10);
};
const addMonths = (s, n) => {
  const d = day(s);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1))
    .toISOString()
    .slice(0, 10);
};
// Every form in the Line checks and training forms set: its row in the training events,
// the pilot it concerns and the date. scripts/corpus/forms.txt holds the forms themselves.
const REPORTS = [
  ["TR-2026-0208", "30655", "2026-08-04", "30021", "CMD", "INCOMPLETE"],
  ["LC-2026-0441", "61188", "2026-08-11", "61005", "LC", "PASS"],
  ["LC-2026-0463", "30612", "2026-08-19", "30004", "LC", "PASS"],
  ["LC-2026-0488", "30295", "2026-08-31", "30021", "LC", "PASS"],
  ["LC-2026-0509", "52163", "2026-09-15", "52009", "LC", "PASS"],
  ["LC-2026-0522", "70477", "2026-09-17", "70012", "LC", "PASS"],
  ["TR-2026-0231", "30295", "2026-09-21", "70012", "LCY-REF", "PASS"],
  ["TR-2026-0238", "52355", "2026-09-24", "52009", "OPC", "PASS"],
  ["LC-2026-0544", "70356", "2026-09-28", "70012", "LC", "PASS"],
  ["LC-2026-0551", "52240", "2026-09-29", "52009", "LC", "PASS"],
  ["LC-2026-0537", "52084", "2026-09-30", "52009", "LC", "PASS"],
  ["LC-2026-0564", "61042", "2026-10-01", "61005", "LC", "PASS"],
  ["TR-2026-0244", "52461", "2026-10-02", "30004", "OPC", "PASS"],
  ["LC-2026-0588", "30147", "2026-10-06", "30021", "LC", "PASS"],
  ["LC-2026-0571", "61344", "2026-10-08", "61005", "LC", "PASS"],
  ["LC-2026-0597", "30231", "2026-10-20", "30021", "LC", "PASS"],
  ["LC-2026-0612", "52117", "2026-10-26", "52009", "LC", "PASS"],
].map(([no, staff, date, by, code, result]) => ({
  no,
  staff,
  date,
  by,
  code,
  result,
}));
const REPORT_LC = Object.fromEntries(
  REPORTS.filter((x) => x.code === "LC").map((x) => [x.staff, x.date]),
);
const trainers = E190_CAPTAINS.concat(others).filter((p) => p.ltc || p.tri);
const trainer = (p) => {
  const t = trainers.filter(
    (x) => x.staff_no !== p.staff_no && x.fleet === p.fleet,
  );
  return t.length ? r.pick(t).staff_no : "30004";
};
const training_events = [];
let eventNo = 88000;
const event = (
  p,
  course_code,
  event_date,
  result,
  remarks = "",
  device = null,
  by = null,
) =>
  training_events.push({
    event_id: `TE${++eventNo}`,
    staff_no: p.staff_no,
    course_code,
    event_date,
    result,
    device,
    instructor_staff_no: by ?? trainer(p),
    remarks,
  });
const qualification_matrix = [];
const FSTD = {
  E190: "E190 FSTD (contract, Manchester)",
  AT76: "ATR 72 FSTD (contract, Manchester)",
};
const SA2_DATES = {
  30112: "2026-10-20",
  30147: "2026-10-19",
  30186: "2026-10-22",
  52084: "2026-10-15",
  52117: "2026-10-15",
  52163: "2026-10-21",
  61042: "2026-10-23",
  70356: "2026-10-19",
  30021: "2026-10-05",
  52009: "2026-10-05",
  70012: "2026-10-05",
  61005: "2026-10-06",
};
const LCY_VALID = {
  52084: "2027-03-17",
  52117: "2027-02-14",
  52163: "2027-06-16",
  30147: "2027-03-17",
  30295: "2027-09-21",
  61042: "2027-01-17",
  70356: "2027-04-16",
  30186: "2027-05-17",
  30231: "2027-07-17",
  30112: "2027-02-14",
};
for (const p of PILOTS) {
  // Each check's last date, far enough back to make a history and never lapsed
  // for anyone rostered, or the roster would have stopped them.
  const opc = addDays(HERO, -r.int(12, 165));
  const lpc = addDays(HERO, -r.int(30, 330));
  const line = REPORT_LC[p.staff_no] ?? addDays(HERO, -r.int(25, 340));
  const sep = addDays(HERO, -r.int(20, 340));
  const crm = addDays(HERO, -r.int(20, 340));
  const dg = addDays(HERO, -r.int(60, 690));
  const fat = addDays(HERO, -r.int(60, 690));
  const win = addDays(HERO, -r.int(10, 300));
  const hist = (code, last, stepMonths, n, device = null) => {
    for (let k = n - 1; k >= 0; k--)
      event(
        p,
        code,
        k === 0
          ? last
          : addDays(addMonths(last, -stepMonths * k), r.int(0, 25)),
        "PASS",
        "",
        device,
      );
  };
  hist("OPC", opc, 6, 4, FSTD[p.fleet]);
  hist("LPC", lpc, 12, 2, FSTD[p.fleet]);
  if (REPORT_LC[p.staff_no])
    event(p, "LC", addDays(addMonths(line, -12), r.int(0, 25)), "PASS");
  else hist("LC", line, 12, 2);
  hist("SEP", sep, 12, 2);
  hist("CRM", crm, 12, 2);
  event(p, "DG", dg, "PASS");
  event(p, "FAT", fat, "PASS");
  event(p, "WIN", win, "PASS");
  let lcy_status = "NOT HELD",
    lcy_valid_to = null,
    lcy_last_landing = null,
    lcy_days = null;
  if (p.holder) {
    lcy_status = p.status ?? "CURRENT";
    const landed = lcyLandings[p.staff_no];
    lcy_last_landing =
      p.lastLanding && (!landed || p.lastLanding > landed)
        ? p.lastLanding
        : (landed ?? addDays(SYNC_DATE, -r.int(15, 80)));
    lcy_days = Math.round((day(SYNC_DATE) - day(lcy_last_landing)) / 86400000);
    lcy_valid_to =
      LCY_VALID[p.staff_no] ?? endOfMonth(addDays(HERO, r.int(35, 330)));
    const refresher = addMonths(lcy_valid_to, -11);
    event(
      p,
      "LCY-INI",
      addDays(refresher, -r.int(400, 1500)),
      "PASS",
      "Initial qualification complete after four supervised sectors.",
      FSTD.E190,
    );
    // Part C 3.3: the qualification lasts 12 months from the LCY-REF detail, so the last
    // one is a year before lcy_valid_to: the one a training form records, if any, and
    // the one before it in the events. The draw is kept so the stream stays as it was.
    r.int(0, 20);
    const yearBefore = (s) => `${Number(s.slice(0, 4)) - 1}${s.slice(4)}`;
    const reported = REPORTS.find(
      (x) => x.staff === p.staff_no && x.code === "LCY-REF",
    );
    event(
      p,
      "LCY-REF",
      yearBefore(reported ? reported.date : lcy_valid_to),
      "PASS",
      "",
      FSTD.E190,
    );
  }
  let sa2_differences_on = null;
  if (p.sa2 && p.fleet === "E190") {
    sa2_differences_on =
      SA2_DATES[p.staff_no] ?? addDays("2026-10-05", r.int(0, 21));
    event(
      p,
      "E190-SA2",
      sa2_differences_on,
      "PASS",
      "Computer-based module and one FSTD detail.",
      FSTD.E190,
    );
  }
  if (p.sa2Booked)
    event(
      p,
      "E190-SA2",
      p.sa2Booked,
      "BOOKED",
      "Next available FSTD detail.",
      FSTD.E190,
    );
  if (p.rank === "CPT" && (p.ltc || p.tri))
    event(p, p.tri ? "TRI" : "LTC", addDays(HERO, -r.int(100, 900)), "PASS");
  // The medical lapses only for those out of the air.
  const medical = p.grounded
    ? addDays(HERO, -r.int(30, 90))
    : addDays(HERO, r.int(20, 355));
  qualification_matrix.push({
    staff_no: p.staff_no,
    synced_utc: SYNC_AT,
    synced_on: SYNC_DATE,
    fleet: p.fleet,
    type_rating: p.fleet === "E190" ? "ERJ170/190" : "ATR42/72",
    lpc_valid_to: endOfMonth(addMonths(lpc, 12)),
    opc_valid_to: endOfMonth(addMonths(opc, 6)),
    line_check_valid_to: endOfMonth(addMonths(line, 12)),
    sep_valid_to: endOfMonth(addMonths(sep, 12)),
    crm_valid_to: endOfMonth(addMonths(crm, 12)),
    medical_class: "1",
    medical_valid_to: medical,
    lcy_status,
    lcy_valid_to,
    lcy_last_landing,
    lcy_days_since_landing: lcy_days,
    sa2_differences_on,
    line_training_captain: p.ltc ? "Y" : "N",
    type_rating_instructor: p.tri ? "Y" : "N",
    hours_on_type: p.rank === "CPT" ? r.int(1400, 7800) : r.int(240, 3600),
    hours_total: 0,
  });
  qualification_matrix.at(-1).hours_total =
    qualification_matrix.at(-1).hours_on_type + r.int(200, 5200);
}
// Reports the training department hasn't caught up with sit in the events as
// a pass with a pointer: the narrative is in the report, not in the row.
const addEvent = (staff, code, date, result, remarks, by) => {
  const p = byStaff[staff];
  training_events.push({
    event_id: `TE${++eventNo}`,
    staff_no: staff,
    course_code: code,
    event_date: date,
    result,
    device: code === "LC" ? null : FSTD[p.fleet],
    instructor_staff_no: by,
    remarks,
  });
};
for (const x of REPORTS)
  addEvent(x.staff, x.code, x.date, x.result, `See report ${x.no}.`, x.by);
addEvent(
  "30186",
  "LCY-REF",
  "2026-11-18",
  "BOOKED",
  "Recency refresher. Part C EGLC 3.5.",
  "70012",
);
training_events.sort(
  (a, b) =>
    a.event_date.localeCompare(b.event_date) ||
    a.event_id.localeCompare(b.event_id),
);

// ---------------------------------------------------------------- Cover search

// The crew system's cover search, kept as a log. For each run, one row for each option it
// offers and each way that pilot can reach the rotation's first sector: a standby or
// reserve called out, an office day given up, or a pilot rostered to fly moved across,
// their own rotation taken by the standby at their base (a swap) or left open. It works
// from the roster, the loads, the duty counters' rest and its own weekly copy of the
// matrix, with the FDP as Part A 7.3 and ORO.FTL.215 have it, and ranks the options it
// can report as Part A 7.13 orders them. It reads no notice, form, email or Part C.
const cover_search = [];
{
  const clockText = (m) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const matrixOf = Object.fromEntries(
    qualification_matrix.map((m) => [m.staff_no, m]),
  );
  const paxOf = Object.fromEntries(
    flight_loads.map((x) => [x.flight_id, x.pax_booked]),
  );
  const legsOf = (rotation) =>
    flightRows
      .filter((f) => f.rotation_ref === rotation)
      .sort((a, b) => a.std_utc.localeCompare(b.std_utc));
  const intoLcy = (legs) =>
    legs.some((f) => f.arr_icao === "EGLC" || f.dep_icao === "EGLC");
  // What the matrix copy says of a pilot for these sectors.
  const fit = (staff, legs) => {
    const p = byStaff[staff];
    const m = matrixOf[staff];
    const date = legs[0].flight_date;
    if (p.fleet !== legs[0].fleet) return false;
    for (const to of [
      m.lpc_valid_to,
      m.opc_valid_to,
      m.line_check_valid_to,
      m.medical_valid_to,
    ])
      if (to < date) return false;
    if (intoLcy(legs) && (m.lcy_status !== "CURRENT" || m.lcy_valid_to < date))
      return false;
    return true;
  };
  // Earliest report after rest, as the duty counters work it out.
  const restedAt = (staff, cutoff) => {
    const last = dutyRows
      .filter(
        (x) =>
          x.staff_no === staff &&
          ["FLT", "GND", "SIM"].includes(x.duty_code) &&
          Date.parse(x.report_utc) < cutoff,
      )
      .sort((a, b) => a.release_utc.localeCompare(b.release_utc))
      .at(-1);
    if (!last) return 0;
    const len = Date.parse(last.release_utc) - Date.parse(last.report_utc);
    return Date.parse(last.release_utc) + Math.max(len, 12 * 3600000);
  };
  const KIND = {
    SBY: "STANDBY",
    RES: "RESERVE",
    GND: "OFFICE DAY",
  };
  // The newest run of a rotation stands for it.
  const runs = new Map();
  for (const run of searchRuns.sort((a, b) => a.runMs - b.runMs))
    runs.set(run.rotation, run);
  for (const {
    rotation,
    runMs,
    runBy,
    earliestReport,
    absent,
  } of runs.values()) {
    const legs = legsOf(rotation);
    if (!legs.length) continue;
    const first = Date.parse(legs[0].std_utc);
    const end = legs.at(-1).sta_utc;
    const dep = legs[0].dep_icao;
    const date = legs[0].flight_date;
    const now = date === HERO ? AS_OF_MS : runMs;
    const rank = byStaff[absent].rank;
    const ways = (base) =>
      base === dep
        ? [{ f: null, report: first - 3600000 }]
        : flightRows
            .filter(
              (x) =>
                x.flight_date === date &&
                x.dep_icao === base &&
                x.arr_icao === dep &&
                Date.parse(x.sta_utc) <= first - 3600000,
            )
            .sort((a, b) => a.std_utc.localeCompare(b.std_utc))
            .map((f) => ({ f, report: Date.parse(f.std_utc) - 45 * 60000 }));
    const today = dutyRows.filter((x) => x.duty_date === date);
    const rows = [];
    for (const d of today) {
      const p = byStaff[d.staff_no];
      if (p.staff_no === absent || p.rank !== rank) continue;
      if (d.rotation_ref === rotation) continue;
      const moving = d.duty_code === "FLT" && Date.parse(d.report_utc) > now;
      if (!KIND[d.duty_code] && !moving) continue;
      if (!fit(p.staff_no, legs)) continue;
      // A pilot moved across: the standby at their base takes their own rotation, if
      // the matrix and the window allow, or it's left open.
      let own = null;
      if (moving) {
        const ownLegs = legsOf(d.rotation_ref);
        const taker = today.find(
          (sb) =>
            sb.duty_code === "SBY" &&
            sb.staff_no !== p.staff_no &&
            sb.base_icao === p.base &&
            byStaff[sb.staff_no].rank === rank &&
            Date.parse(sb.report_utc) <= Date.parse(d.report_utc) &&
            Date.parse(sb.release_utc) >= Date.parse(d.report_utc) &&
            restedAt(sb.staff_no, now) <= Date.parse(d.report_utc) &&
            fit(sb.staff_no, ownLegs),
        );
        own = {
          own_rotation_ref: d.rotation_ref,
          own_report_utc: d.report_utc,
          own_sectors: ownLegs.length,
          own_taken_by_staff_no: taker?.staff_no ?? null,
          sectors_left_open: taker ? 0 : ownLegs.length,
          pax_left_open: taker
            ? 0
            : ownLegs.reduce((n, f) => n + paxOf[f.flight_id], 0),
        };
      }
      const rested = restedAt(p.staff_no, now);
      for (const { f, report } of ways(p.base)) {
        const fdp = minutes(report, Date.parse(end));
        const max = maxFdp(report, legs.length);
        const blocked =
          report < earliestReport
            ? "CALL TIME"
            : rested > report
              ? "REST"
              : d.duty_code === "SBY" &&
                  (report < Date.parse(d.report_utc) ||
                    report > Date.parse(d.release_utc))
                ? "STANDBY WINDOW"
                : d.duty_code === "RES" && report < runMs + 10 * 3600000
                  ? "RESERVE NOTICE"
                  : null;
        rows.push({
          option_id: `${rotation}-${p.staff_no}${f ? `-${f.flight_no}` : ""}`,
          run_utc: Z(runMs),
          run_by_staff_no: runBy,
          open_rotation_ref: rotation,
          option_order: null,
          option_type: moving
            ? own.own_taken_by_staff_no
              ? "SWAP"
              : "REASSIGN"
            : KIND[d.duty_code],
          staff_no: p.staff_no,
          duty_code: d.duty_code,
          from_icao: p.base,
          to_icao: dep,
          positioning_flight_id: f?.flight_id ?? null,
          positioning_flight_no: f?.flight_no ?? null,
          positioning_std_utc: f?.std_utc ?? null,
          positioning_sta_utc: f?.sta_utc ?? null,
          seats_open: f
            ? flight_loads.find((x) => x.flight_id === f.flight_id).seats_open
            : null,
          report_utc: Z(report),
          report_possible: blocked ? "N" : "Y",
          report_blocked_by: blocked,
          fdp_end_utc: end,
          sectors_operated: legs.length,
          fdp_minutes: fdp,
          fdp: clockText(fdp),
          max_fdp_minutes: max,
          max_fdp: clockText(max),
          within_limit: fdp <= max ? "Y" : "N",
          own_rotation_ref: own?.own_rotation_ref ?? null,
          own_report_utc: own?.own_report_utc ?? null,
          own_sectors: own?.own_sectors ?? null,
          own_taken_by_staff_no: own?.own_taken_by_staff_no ?? null,
          sectors_left_open: own?.sectors_left_open ?? 0,
          pax_left_open: own?.pax_left_open ?? 0,
          crew_positioned: f ? 1 : 0,
          crew_reassigned: own?.own_taken_by_staff_no ? 2 : 1,
        });
      }
    }
    // Part A 7.13, among the options it can report: the fewest sectors left open, the
    // fewest passengers on them, the fewest crew positioned, the fewest reassigned; then
    // a standby before a pilot with a duty to give up, then the later report.
    const order = rows
      .filter((x) => x.report_possible === "Y" && x.within_limit === "Y")
      .sort(
        (a, b) =>
          a.sectors_left_open - b.sectors_left_open ||
          a.pax_left_open - b.pax_left_open ||
          a.crew_positioned - b.crew_positioned ||
          a.crew_reassigned - b.crew_reassigned ||
          (b.duty_code === "SBY") - (a.duty_code === "SBY") ||
          b.report_utc.localeCompare(a.report_utc) ||
          a.staff_no.localeCompare(b.staff_no),
      );
    order.forEach((x, i) => (x.option_order = i + 1));
    rows.sort(
      (a, b) =>
        (a.option_order ?? 1e9) - (b.option_order ?? 1e9) ||
        a.option_id.localeCompare(b.option_id),
    );
    cover_search.push(...rows);
  }
  cover_search.sort((a, b) => a.run_utc.localeCompare(b.run_utc));
}

// ---------------------------------------------------------------- Pilots, as the ERP holds them

const NAMED_IN_DOCUMENTS = new Set([
  "30004",
  ...CAST.map(([staff_no]) => staff_no),
  ...E190_CAPTAINS.filter((p) =>
    ["Iain Barclay", "Blair Brodie"].includes(p.name),
  ).map((p) => p.staff_no),
  ...NAMED.map((n) => n.staff_no),
  ...REPORTS.flatMap((x) => [x.staff, x.by]),
]);
const messy = (name, i) => {
  const [first, ...rest] = name.split(" ");
  const last = rest.join(" ");
  if (i % 11 === 3) return `${last.toUpperCase()}, ${first}`;
  if (i % 17 === 5) return `${first}  ${last}`;
  return name;
};
const pilots = PILOTS.map((p, i) => {
  return {
    staff_no: p.staff_no,
    full_name: NAMED_IN_DOCUMENTS.has(p.staff_no) ? p.name : messy(p.name, i),
    rank: p.rank,
    fleet: p.fleet,
    base_icao: p.base,
    seniority_no: 0,
    date_joined: addDays("2011-04-04", r.int(0, 5300)),
    employment_status: p.grounded ? "ABSENT" : "ACTIVE",
    crew_code: null,
    email: null,
    line_training_captain: p.ltc ? "Y" : "N",
  };
}).sort((a, b) => a.date_joined.localeCompare(b.date_joined));
pilots.forEach((p, i) => (p.seniority_no = i + 1));
pilots.sort((a, b) => a.staff_no.localeCompare(b.staff_no));
// A crew code is the first initial and two letters of the surname, and an address the
// first initial and the surname. Whoever the documents name keeps the plain one, then
// the lowest staff number; anyone after takes the next that's free: another letter of
// the surname for a code, the whole first name and then a digit for an address. The
// office staff's addresses come first, since the email uses them.
const forename = (name) => name.split(" ")[0].toLowerCase();
const surname = (name) =>
  name.split(" ").slice(1).join("").replace(/'/g, "").toLowerCase();
const DOMAIN = "@fulmarairways.example";
const takenCodes = new Set();
const takenAddresses = new Set(
  OFFICE.map(([, name]) => `${forename(name)[0]}.${surname(name)}${DOMAIN}`),
);
for (const p of [...pilots].sort(
  (a, b) =>
    NAMED_IN_DOCUMENTS.has(b.staff_no) - NAMED_IN_DOCUMENTS.has(a.staff_no) ||
    a.staff_no.localeCompare(b.staff_no),
)) {
  const name = byStaff[p.staff_no].name;
  const [f, l] = [forename(name), surname(name)];
  const codes = [
    ...[...l.slice(1)].map((c) => `${f[0]}${l[0]}${c}`),
    `${f[0]}${f[1]}${l[0]}`,
  ].map((c) => c.toUpperCase());
  const addresses = [
    `${f[0]}.${l}`,
    `${f}.${l}`,
    ...[2, 3, 4].map((n) => `${f}.${l}${n}`),
  ].map((a) => `${a}${DOMAIN}`);
  p.crew_code = codes.find((c) => !takenCodes.has(c));
  p.email = addresses.find((a) => !takenAddresses.has(a));
  if (!p.crew_code || !p.email)
    throw new Error(`no free code or address for ${name}`);
  takenCodes.add(p.crew_code);
  takenAddresses.add(p.email);
}

// ---------------------------------------------------------------- Everyone else

// The office staff the email, minutes and Slack name. The ERP holds them too.
const staff = OFFICE.map(([staff_no, full_name, department, role]) => {
  const [first, ...rest] = full_name.split(" ");
  return {
    staff_no,
    full_name,
    department,
    role,
    email: `${first[0].toLowerCase()}.${rest.join("").toLowerCase()}@fulmarairways.example`,
  };
});

// ---------------------------------------------------------------- Writing

for (const sub of [
  "tables",
  "db",
  "live",
  "documents/operations-manual",
  "documents/crew-notices",
  "documents/line-checks",
  "documents/flight-ops-email",
  "documents/ops-slack",
  "documents/meetings",
])
  rmSync(join(DATA, sub), { recursive: true, force: true });
const flightsOut = flightRows.map(({ fleet, ...f }) => f);
dutyRows.sort((a, b) => a.duty_id.localeCompare(b.duty_id));
const ERP = {
  stations: STATIONS,
  aircraft,
  pilots,
  timetable,
  flights: flightsOut,
  flight_loads,
  duties: dutyRows,
  positioning_bookings,
  cover_search,
  duty_counters,
  qualification_matrix,
  crew_absences: absences,
  fdp_limits,
  staff,
};
const TRAINING = { training_events, course_catalogue };
for (const [name, rows] of Object.entries(ERP))
  write(join(DATA, "tables", "erp", `${name}.csv`), toCsv(rows));
for (const [name, rows] of Object.entries(TRAINING))
  write(join(DATA, "tables", "training", `${name}.csv`), toCsv(rows));

const SCHEMA = {
  stations: [
    "icao CHAR(4) PRIMARY KEY",
    "iata CHAR(3)",
    "name VARCHAR(80)",
    "city VARCHAR(60)",
    "country CHAR(2)",
    "latitude_deg DOUBLE",
    "longitude_deg DOUBLE",
    "elevation_ft INT",
    "crew_base CHAR(1)",
    "short_name VARCHAR(20)",
  ],
  aircraft: [
    "registration VARCHAR(8) PRIMARY KEY",
    "fleet VARCHAR(6)",
    "variant VARCHAR(20)",
    "seats INT",
    "home_base_icao CHAR(4)",
    "delivered_on DATE",
    "status VARCHAR(12)",
    "FOREIGN KEY (home_base_icao) REFERENCES stations(icao)",
  ],
  pilots: [
    "staff_no CHAR(5) PRIMARY KEY",
    "full_name VARCHAR(60)",
    "`rank` VARCHAR(4)",
    "fleet VARCHAR(6)",
    "base_icao CHAR(4)",
    "seniority_no INT",
    "date_joined DATE",
    "employment_status VARCHAR(10)",
    "crew_code CHAR(3)",
    "email VARCHAR(80)",
    "line_training_captain CHAR(1)",
    "FOREIGN KEY (base_icao) REFERENCES stations(icao)",
  ],
  timetable: [
    "flight_no VARCHAR(8) PRIMARY KEY",
    "dep_icao CHAR(4)",
    "arr_icao CHAR(4)",
    "std_time CHAR(5)",
    "sta_time CHAR(5)",
    "block_minutes INT",
    "fleet VARCHAR(6)",
    "days_of_operation VARCHAR(7)",
    "programme VARCHAR(8)",
    "valid_from DATE",
    "valid_to DATE",
    "FOREIGN KEY (dep_icao) REFERENCES stations(icao)",
    "FOREIGN KEY (arr_icao) REFERENCES stations(icao)",
  ],
  flights: [
    "flight_id VARCHAR(16) PRIMARY KEY",
    "flight_no VARCHAR(8)",
    "flight_date DATE",
    "dep_icao CHAR(4)",
    "arr_icao CHAR(4)",
    "std_utc CHAR(20)",
    "sta_utc CHAR(20)",
    "atd_utc CHAR(20)",
    "ata_utc CHAR(20)",
    "status VARCHAR(10)",
    "tail VARCHAR(8)",
    "rotation_ref VARCHAR(20)",
    "captain_staff_no CHAR(5)",
    "first_officer_staff_no CHAR(5)",
    "ops_remark VARCHAR(60)",
    "FOREIGN KEY (flight_no) REFERENCES timetable(flight_no)",
    "FOREIGN KEY (dep_icao) REFERENCES stations(icao)",
    "FOREIGN KEY (arr_icao) REFERENCES stations(icao)",
    "FOREIGN KEY (tail) REFERENCES aircraft(registration)",
    "FOREIGN KEY (captain_staff_no) REFERENCES pilots(staff_no)",
    "FOREIGN KEY (first_officer_staff_no) REFERENCES pilots(staff_no)",
  ],
  flight_loads: [
    "flight_id VARCHAR(16) PRIMARY KEY",
    "seats_configured INT",
    "pax_booked INT",
    "crew_seats_held INT",
    "seats_open INT",
    "jump_seat_free CHAR(1)",
    "load_as_of_utc CHAR(20)",
    "FOREIGN KEY (flight_id) REFERENCES flights(flight_id)",
  ],
  duties: [
    "duty_id VARCHAR(16) PRIMARY KEY",
    "staff_no CHAR(5)",
    "duty_date DATE",
    "duty_code VARCHAR(4)",
    "base_icao CHAR(4)",
    "rotation_ref VARCHAR(20)",
    "report_utc CHAR(20)",
    "release_utc CHAR(20)",
    "fdp_end_utc CHAR(20)",
    "sectors INT",
    "fdp_minutes INT",
    "max_fdp_minutes INT",
    "duty_minutes INT",
    "status VARCHAR(12)",
    "FOREIGN KEY (staff_no) REFERENCES pilots(staff_no)",
  ],
  positioning_bookings: [
    "booking_id VARCHAR(10) PRIMARY KEY",
    "flight_id VARCHAR(16)",
    "staff_no CHAR(5)",
    "seat_type VARCHAR(6)",
    "reason VARCHAR(40)",
    "booked_utc CHAR(20)",
    "FOREIGN KEY (flight_id) REFERENCES flights(flight_id)",
    "FOREIGN KEY (staff_no) REFERENCES pilots(staff_no)",
  ],
  cover_search: [
    "option_id VARCHAR(40) PRIMARY KEY",
    "run_utc CHAR(20)",
    "run_by_staff_no CHAR(5)",
    "open_rotation_ref VARCHAR(20)",
    "option_order INT",
    "option_type VARCHAR(12)",
    "staff_no CHAR(5)",
    "duty_code VARCHAR(3)",
    "from_icao CHAR(4)",
    "to_icao CHAR(4)",
    "positioning_flight_id VARCHAR(16)",
    "positioning_flight_no VARCHAR(8)",
    "positioning_std_utc CHAR(20)",
    "positioning_sta_utc CHAR(20)",
    "seats_open INT",
    "report_utc CHAR(20)",
    "report_possible CHAR(1)",
    "report_blocked_by VARCHAR(16)",
    "fdp_end_utc CHAR(20)",
    "sectors_operated INT",
    "fdp_minutes INT",
    "fdp CHAR(5)",
    "max_fdp_minutes INT",
    "max_fdp CHAR(5)",
    "within_limit CHAR(1)",
    "own_rotation_ref VARCHAR(20)",
    "own_report_utc CHAR(20)",
    "own_sectors INT",
    "own_taken_by_staff_no CHAR(5)",
    "sectors_left_open INT",
    "pax_left_open INT",
    "crew_positioned INT",
    "crew_reassigned INT",
    "FOREIGN KEY (staff_no) REFERENCES pilots(staff_no)",
    "FOREIGN KEY (own_taken_by_staff_no) REFERENCES pilots(staff_no)",
    "FOREIGN KEY (from_icao) REFERENCES stations(icao)",
    "FOREIGN KEY (to_icao) REFERENCES stations(icao)",
    "FOREIGN KEY (positioning_flight_id) REFERENCES flights(flight_id)",
  ],
  duty_counters: [
    "staff_no CHAR(5) PRIMARY KEY",
    "as_of_utc CHAR(20)",
    "duty_hours_7d DECIMAL(5,1)",
    "duty_hours_14d DECIMAL(5,1)",
    "duty_hours_28d DECIMAL(5,1)",
    "flight_hours_28d DECIMAL(5,1)",
    "flight_hours_calendar_year INT",
    "flight_hours_12m INT",
    "last_release_utc CHAR(20)",
    "earliest_report_after_rest_utc CHAR(20)",
    "fdp_extensions_used_7d INT",
    "FOREIGN KEY (staff_no) REFERENCES pilots(staff_no)",
  ],
  qualification_matrix: [
    "staff_no CHAR(5) PRIMARY KEY",
    "synced_utc CHAR(20)",
    "synced_on DATE",
    "fleet VARCHAR(6)",
    "type_rating VARCHAR(12)",
    "lpc_valid_to DATE",
    "opc_valid_to DATE",
    "line_check_valid_to DATE",
    "sep_valid_to DATE",
    "crm_valid_to DATE",
    "medical_class CHAR(1)",
    "medical_valid_to DATE",
    "lcy_status VARCHAR(10)",
    "lcy_valid_to DATE",
    "lcy_last_landing DATE",
    "lcy_days_since_landing INT",
    "sa2_differences_on DATE",
    "line_training_captain CHAR(1)",
    "type_rating_instructor CHAR(1)",
    "hours_on_type INT",
    "hours_total INT",
    "FOREIGN KEY (staff_no) REFERENCES pilots(staff_no)",
  ],
  crew_absences: [
    "absence_id VARCHAR(10) PRIMARY KEY",
    "staff_no CHAR(5)",
    "absence_type VARCHAR(14)",
    "from_date DATE",
    "to_date DATE",
    "notified_utc CHAR(20)",
    "note VARCHAR(80)",
    "FOREIGN KEY (staff_no) REFERENCES pilots(staff_no)",
  ],
  staff: [
    "staff_no CHAR(5) PRIMARY KEY",
    "full_name VARCHAR(60)",
    "department VARCHAR(30)",
    "role VARCHAR(40)",
    "email VARCHAR(80)",
  ],
  fdp_limits: [
    "limit_id VARCHAR(14) PRIMARY KEY",
    "start_from CHAR(5)",
    "start_to CHAR(5)",
    "sectors INT",
    "sectors_label VARCHAR(4)",
    "max_fdp CHAR(5)",
    "max_fdp_minutes INT",
    "source VARCHAR(30)",
  ],
};
const quoteRank = (rows) =>
  rows.map(({ rank, ...rest }) => ({ "`rank`": rank, ...rest }));
const order = Object.keys(ERP).sort(
  (a, b) => (a === "staff") - (b === "staff"),
);
const sql = [
  "-- Fulmar Airways' crew ERP, as of 2026-11-03T07:10:00Z. An invented airline. Written by",
  "-- scripts/build.mjs; edit that, not this. Times are UTC, ISO 8601 text, as the crew",
  "-- system's interface exports them. The same tables are in data/tables/erp.",
  "SET NAMES utf8mb4;",
  "CREATE DATABASE IF NOT EXISTS erp;",
  "USE erp;",
  "",
  ...order.map((name) => {
    const cols = SCHEMA[name];
    const rows =
      name === "pilots"
        ? quoteRank(ERP[name]).map((p) => ({
            staff_no: p.staff_no,
            full_name: p.full_name,
            "`rank`": p["`rank`"],
            fleet: p.fleet,
            base_icao: p.base_icao,
            seniority_no: p.seniority_no,
            date_joined: p.date_joined,
            employment_status: p.employment_status,
            crew_code: p.crew_code,
            email: p.email,
            line_training_captain: p.line_training_captain,
          }))
        : ERP[name];
    return `CREATE TABLE ${name} (\n  ${cols.join(",\n  ")}\n);\n${sqlInserts(name, rows)}`;
  }),
  "CREATE USER 'foundry_reader'@'%' IDENTIFIED BY 'fulmar-readonly-demo';",
  "GRANT SELECT ON erp.* TO 'foundry_reader'@'%';",
  "FLUSH PRIVILEGES;",
  "",
].join("\n");
write(join(DATA, "db", "seed.sql"), sql);
write(
  join(DATA, "db", "compose.yaml"),
  `# Fulmar Airways' crew ERP: an invented airline's MySQL, on Foundry's own Docker network.
# It publishes no port. In Foundry its host is this service's name, airline-erp, with
# Encryption: No TLS, as foundry_reader, who can only select.
name: guide-airline
services:
  airline-erp:
    image: mysql:8.0.46@sha256:7dcddc01f13bab2f15cde676d44d01f61fc9f99fe7785e86196dfc07d358ae2b
    environment:
      MYSQL_RANDOM_ROOT_PASSWORD: "yes"
      MYSQL_DATABASE: erp
    command:
      [
        "--character-set-server=utf8mb4",
        "--collation-server=utf8mb4_unicode_ci",
      ]
    volumes:
      - ./seed.sql:/docker-entrypoint-initdb.d/seed.sql:ro
    healthcheck:
      test:
        [
          "CMD-SHELL",
          "mysqladmin ping -h 127.0.0.1 -ufoundry_reader -pfulmar-readonly-demo --silent && mysql -h 127.0.0.1 -ufoundry_reader -pfulmar-readonly-demo -N -e 'SELECT 1 FROM erp.fdp_limits LIMIT 1' | grep -q 1",
        ]
      interval: 5s
      retries: 60
networks:
  default:
    name: \${FOUNDRY_NETWORK:-helix-foundry_default}
    external: true
`,
);

const rows = Object.values(ERP)
  .concat(Object.values(TRAINING))
  .reduce((n, t) => n + t.length, 0);
console.log(
  `${flightRows.length} flights, ${dutyRows.length} duties, ${PILOTS.length} pilots, ${rows} rows`,
);

buildDocuments({ DATA, write, SECTORS, TABLE_2 });
