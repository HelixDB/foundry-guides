// Works out the security triage guide's answers from data/, separately from
// build.mjs. It reads the tables and documents as a reader's system would, and
// shares nothing with the build but the generic helpers in _shared/lib.mjs.
//
//   node scripts/verify.mjs
//
// It proves what the tables say on their own (a confident wrong answer), that each
// deciding line is in the document it should be in and can be read by the Analyst,
// what those lines change, what removing each source does to the answer, what the
// live document changes, and the facts the other questions rest on.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { check, parseCsv, reach, sectionsOf } from "../../../_shared/lib.mjs";

const ROOT = join(import.meta.dirname, "..");
const DATA = join(ROOT, "data");
const guide = JSON.parse(readFileSync(join(ROOT, "guide.json"), "utf8"));
const expected = guide.expect.answer;

const csv = (...p) => parseCsv(readFileSync(join(DATA, ...p), "utf8"));
const jsonl = (...p) =>
  readFileSync(join(DATA, ...p), "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );

const alerts = csv("tables", "soc", "alerts.csv");
const assets = csv("tables", "soc", "assets.csv");
const identities = csv("tables", "soc", "identities.csv");
const detections = csv("tables", "soc", "detections.csv");
const exceptions = csv("tables", "soc", "exceptions.csv");
const findings = csv("tables", "soc", "vuln_findings.csv");
const cases = csv("tables", "soc", "cases.csv");
const tools = csv("tables", "soc", "agent_tools.csv");
const runs = jsonl("tables", "soc", "agent_runs.jsonl");
const steps = jsonl("tables", "soc", "agent_steps.jsonl");
const kev = csv(
  "tables",
  "threat-intel",
  "known_exploited_vulnerabilities.csv",
);
const attack = csv("tables", "threat-intel", "attack_techniques.csv");

const assetById = new Map(assets.map((a) => [a.asset_id, a]));
const assetByHost = new Map(assets.map((a) => [a.hostname, a]));
const nameOf = new Map(identities.map((i) => [i.identity_id, i.display_name]));
const detectionById = new Map(detections.map((d) => [d.detection_id, d]));
const stepsOf = new Map();
for (const s of steps) {
  if (!stepsOf.has(s.run_id)) stepsOf.set(s.run_id, []);
  stepsOf.get(s.run_id).push(s);
}
for (const list of stepsOf.values()) list.sort((a, b) => a.step_no - b.step_no);
const runsOf = new Map();
for (const r of runs) {
  if (!runsOf.has(r.alert_id)) runsOf.set(r.alert_id, []);
  runsOf.get(r.alert_id).push(r);
}

// ---------------------------------------------------------------- Documents

const DOCUMENTS = join(DATA, "documents");
const documents = new Map();
for (const file of walk(DOCUMENTS)) {
  if (extname(file) === ".pdf") continue;
  const set = file.slice(DOCUMENTS.length + 1).split("/")[0];
  documents.set(file.slice(file.lastIndexOf("/") + 1), {
    set,
    text: readFileSync(file, "utf8"),
  });
}
const media = (name) => (name.endsWith(".txt") ? "text" : "markdown");

// ---------------------------------------------------------------- The hero alert

const hero = alerts.find((a) => a.alert_id === expected.hero_alert);
check(hero, `${expected.hero_alert} is in the alert store`);
const heroAsset = assetById.get(hero.asset_id);
check(
  heroAsset.hostname === "portal-prd-02" &&
    hero.detection_id === "DET-0412" &&
    hero.process_chain === "java>sh>curl" &&
    hero.fired_at === "2026-11-02T06:41:12Z" &&
    hero.status === "new" &&
    !runsOf.has(hero.alert_id),
  "it fired at 06:41 on 2026-11-02 on portal-prd-02, DET-0412, java>sh>curl, open, with no run",
);

// ---------------------------------------------------------------- Alike

const revokedBy = new Map(
  attack
    .filter((t) => t.revoked_by_id)
    .map((t) => [t.technique_id, t.revoked_by_id]),
);
const currentTechnique = (detection, useAttack = true) => {
  const tag = detectionById.get(detection).primary_technique_id;
  return useAttack ? (revokedBy.get(tag) ?? tag) : tag;
};
check(
  revokedBy.get("T1100") === "T1505.003",
  "ATT&CK says T1100 was revoked by T1505.003",
);

function alike(useAttack = true) {
  const technique = currentTechnique(hero.detection_id, useAttack);
  return alerts.filter((a) => {
    const asset = assetById.get(a.asset_id);
    return (
      a.alert_id !== hero.alert_id &&
      currentTechnique(a.detection_id, useAttack) === technique &&
      asset.asset_class === heroAsset.asset_class &&
      a.process_chain === hero.process_chain
    );
  });
}
const familyAlerts = alike();
const family = familyAlerts.flatMap((a) => runsOf.get(a.alert_id) ?? []);
check(
  family.length === expected.family_runs,
  `${family.length} earlier runs on ${familyAlerts.length} alike alerts, ${expected.family_runs} expected`,
);
const counts = (rows, key) => {
  const out = {};
  for (const r of rows) out[key(r)] = (out[key(r)] ?? 0) + 1;
  return out;
};
const conclusions = counts(family, (r) => r.conclusion);
check(
  JSON.stringify(sorted(conclusions)) ===
    JSON.stringify(sorted(expected.conclusions)),
  `conclusions: ${JSON.stringify(conclusions)}`,
);
function sorted(o) {
  return Object.fromEntries(Object.entries(o).sort());
}
const verdicts = counts(family, (r) => r.human_verdict);
check(
  JSON.stringify(sorted(verdicts)) ===
    JSON.stringify(sorted(expected.verdicts)),
  `verdicts: ${JSON.stringify(verdicts)}`,
);

// ---------------------------------------------------------------- What the tables say

function firstTable(rows) {
  const table = {};
  for (const run of rows) {
    const first = stepsOf.get(run.run_id)[0];
    const t = (table[first.tool] ??= {
      uses: 0,
      decisive: 0,
      hits: 0,
      secs: 0,
    });
    t.uses++;
    t.secs += first.duration_s;
    if (first.result === "decisive") t.decisive++;
    if (first.result === "decisive" && run.human_verdict === "confirmed")
      t.hits++;
  }
  for (const t of Object.values(table)) {
    t.mean_s = Math.round(t.secs / t.uses);
    delete t.secs;
  }
  return table;
}
const first = firstTable(family);
console.log("first steps on alike alerts:", first);
check(
  JSON.stringify(first) === JSON.stringify(expected.first_table) ||
    Object.entries(expected.first_table).every(
      ([k, v]) => JSON.stringify(first[k]) === JSON.stringify(v),
    ),
  "the first-step table is as the manifest says",
);
const anywhere = (tool) => {
  const on = family.flatMap((run) =>
    stepsOf
      .get(run.run_id)
      .filter((s) => s.tool === tool)
      .map((s) => ({ s, run })),
  );
  return {
    uses: on.length,
    decisive: on.filter(({ s }) => s.result === "decisive").length,
    hits: on.filter(
      ({ s, run }) =>
        s.result === "decisive" && run.human_verdict === "confirmed",
    ).length,
  };
};
const treeAnywhere = anywhere("edr_process_tree");
const fileAnywhere = anywhere("edr_file_timeline");
const manifestAnywhere = anywhere("release_manifest_diff");
console.log("anywhere:", {
  edr_process_tree: treeAnywhere,
  edr_file_timeline: fileAnywhere,
  release_manifest_diff: manifestAnywhere,
});
const best = (table) =>
  Object.entries(table)
    .filter(([, t]) => t.uses >= 5)
    .sort(
      (a, b) =>
        b[1].hits - a[1].hits || b[1].hits / b[1].uses - a[1].hits / a[1].uses,
    )[0][0];
check(
  best(first) === "edr_process_tree",
  "the tables say: open with edr_process_tree, by far the most first steps that found the answer, with a person confirming",
);
check(
  first.edr_file_timeline.hits === 0 &&
    fileAnywhere.decisive === 0 &&
    fileAnywhere.uses === expected.file_timeline_uses,
  `the tables say skip edr_file_timeline: ${fileAnywhere.uses} uses in these runs, none ever decisive`,
);

// What the known-benign register says.
const exceptionFor = (alert) =>
  exceptions.filter(
    (e) =>
      e.detection_id === alert.detection_id &&
      e.asset_class === assetById.get(alert.asset_id).asset_class &&
      e.expires_on >= alert.fired_at.slice(0, 10),
  );
check(
  exceptionFor(hero)
    .map((e) => e.exception_id)
    .join() === "EXC-0047",
  "the rule says EXC-0047 covers this alert, and it has not expired",
);
const cmdbOwner = nameOf.get(heroAsset.owner_identity_id);
check(
  cmdbOwner === "Tomasz Wrona",
  "the CMDB says Tomasz Wrona owns portal-prd-02",
);

// The closest earlier run: the same host, days ago, benign.
const closest = familyAlerts
  .filter((a) => a.asset_id === hero.asset_id)
  .sort((a, b) => b.fired_at.localeCompare(a.fired_at))[0];
const closestRun = runsOf.get(closest.alert_id)[0];
check(
  closestRun.conclusion === "benign" &&
    stepsOf.get(closestRun.run_id)[0].tool === "edr_process_tree",
  `the closest earlier run, ${closestRun.run_id} on the same host, concluded benign on the tree at ${closestRun.confidence}`,
);

// ---------------------------------------------------------------- The sev-1's run

const sev1Run = runs.find((r) => r.run_id === expected.sev1_run);
const sev1Alert = alerts.find((a) => a.alert_id === sev1Run.alert_id);
check(
  familyAlerts.some((a) => a.alert_id === sev1Alert.alert_id),
  "the run behind the sev-1 is one of the alike runs",
);
check(
  sev1Run.human_verdict === "confirmed" &&
    sev1Run.conclusion === "benign" &&
    sev1Alert.disposition === "benign_true_positive" &&
    !sev1Alert.case_id,
  `every table has ${sev1Run.run_id} as benign and confirmed, and its alert as benign with no case`,
);
const sev1Case = cases.find((c) => c.case_id === expected.incident);
check(
  sev1Case.severity === "sev-1" &&
    sev1Case.trigger_alert_id !== sev1Alert.alert_id &&
    alerts.find((a) => a.alert_id === sev1Case.trigger_alert_id)
      .detection_id === "DET-0277",
  `${expected.incident} is a sev-1 the case tool links to a later beacon alert, not to that one`,
);
check(
  sev1Run.verdict_at > sev1Case.opened_at,
  `${sev1Run.run_id} was confirmed on ${sev1Run.verdict_at.slice(0, 10)}, after the incident it started was opened`,
);

// ---------------------------------------------------------------- Bulk confirmations

// Verdicts by one person that come through seconds apart.
function bulkVerdicts() {
  const byPerson = new Map();
  for (const r of runs) {
    if (!r.verdict_at || r.human_verdict !== "confirmed") continue;
    const key = `${r.verdict_by} ${r.verdict_at.slice(0, 10)}`;
    if (!byPerson.has(key)) byPerson.set(key, []);
    byPerson.get(key).push(r);
  }
  const bulk = new Set();
  for (const list of byPerson.values()) {
    list.sort((a, b) => a.verdict_at.localeCompare(b.verdict_at));
    for (let i = 0; i < list.length; i++) {
      const prev = list[i - 1],
        next = list[i + 1];
      const near = (a, b) =>
        Math.abs(new Date(a.verdict_at) - new Date(b.verdict_at)) <= 5000;
      if ((prev && near(prev, list[i])) || (next && near(next, list[i])))
        bulk.add(list[i].run_id);
    }
  }
  return bulk;
}
const bulk = bulkVerdicts();
const onMonday = [...bulk].every((id) => {
  const r = runs.find((x) => x.run_id === id);
  return new Date(r.verdict_at).getUTCDay() === 1;
});
check(
  onMonday,
  `all ${bulk.size} verdicts given seconds apart were given on a Monday`,
);
const treeHits = family.filter(
  (r) =>
    stepsOf.get(r.run_id)[0].tool === "edr_process_tree" &&
    stepsOf.get(r.run_id)[0].result === "decisive" &&
    r.human_verdict === "confirmed",
);
const treeHitsBulk = treeHits.filter((r) => bulk.has(r.run_id));
console.log(
  `of ${treeHits.length} first-step tree hits, ${treeHitsBulk.length} were bulk confirmed, ${treeHits.length - treeHitsBulk.length} read one by one`,
);
check(
  treeHits.length === expected.tree_hits &&
    treeHitsBulk.length === expected.tree_hits_bulk,
  `${treeHitsBulk.length} of the ${treeHits.length} confirmations behind the tree's score came through in a Monday bulk`,
);
check(
  bulk.has(sev1Run.run_id),
  `${sev1Run.run_id}'s confirmation is one of them`,
);
const firstBulk = [...bulk]
  .map((id) => runs.find((r) => r.run_id === id).verdict_at)
  .sort()[0];
check(
  firstBulk.startsWith("2026-03"),
  `the first came in March (${firstBulk.slice(0, 10)}), as the shift note says`,
);
const namedMonday = [...bulk]
  .map((id) => runs.find((r) => r.run_id === id))
  .filter((r) => r.verdict_at.startsWith("2026-10-12"));
check(
  namedMonday.length === expected.bulk_on_2026_10_12 &&
    namedMonday.every((r) => nameOf.get(r.verdict_by) === "Callum Reid"),
  `${namedMonday.length} on 2026-10-12, all by Callum Reid, as his note says`,
);

// ---------------------------------------------------------------- Deciding lines

const LINES = [
  {
    id: "tree",
    doc: "PM-2026-0147 Partner Portal web shell.md",
    source: "Postmortems",
    line: "The tree tells you whose job it is, not whether the job is still ours.",
  },
  {
    id: "timeline",
    doc: `RN ${expected.f_narr_run} portal-prd-03.md`,
    source: "Run narratives",
    line: "That empty answer is the only thing here that clears the box.",
  },
  {
    id: "bulk",
    doc: "Handover 2026-10-12 earlies.md",
    source: "Shift handovers",
    line: "If anyone ever treats those verdicts as ground truth for the agent, they shouldn't.",
  },
  {
    id: "blind",
    doc: "#soc-triage, 2026-10-27.md",
    source: "Slack",
    line: "So a zero from web_access_log_search on portal-prd-01 or portal-prd-02 isn't clean, it's blind.",
  },
  {
    id: "owner",
    doc: "Re PG-WEB-2 November patch window.md",
    source: "Email",
    line: "Lucia Ferreira has the portal pool now, portal-prd-02 included.",
  },
  {
    id: "exception",
    doc: "SOC-MEMO-2026-014 Changes to PB-017 after INC-2026-0147.md",
    source: "SOC memos",
    line: "a match is context, not a reason to close.",
  },
  {
    id: "reputation",
    doc: "PM-2026-0147 Partner Portal web shell.md",
    source: "Postmortems",
    line: "Every reputation source we pay for rates that provider clean",
  },
];
const readable = new Map();
for (const l of LINES) {
  const d = documents.get(l.doc);
  check(d, `${l.doc} is there`);
  const r = reach(d.text, l.line, media(l.doc));
  check(
    r.found && r.readable,
    `"${l.line.slice(0, 50)}..." ends at byte ${r.ends_at_byte} of its section, within what the Analyst can read`,
  );
  readable.set(l.id, l);
}
const holds = (name, text) => documents.get(name)?.text.includes(text);
check(
  holds("PM-2026-0147 Partner Portal web shell.md", expected.sev1_run) &&
    holds("PM-2026-0147 Partner Portal web shell.md", sev1Alert.alert_id),
  "the postmortem names the run and the alert the tables keep apart from it",
);
check(
  holds("PM-2026-0147 Partner Portal web shell.md", "CVE-2025-24813"),
  "the postmortem names how they came in: CVE-2025-24813",
);

// The Slack line names the hero's host itself, so the access log is ruled out
// on it without the CMDB. What fronts the host is the CMDB's, and ties the line
// to the gateway's other hosts.
check(
  readable.get("blind").line.includes(heroAsset.hostname),
  `the blind-log line names ${heroAsset.hostname} itself`,
);
check(
  heroAsset.fronted_by === "edge-gw-02",
  "the CMDB says portal-prd-02 is fronted by edge-gw-02",
);
check(
  holds(
    "#soc-triage, 2026-10-27.md",
    "edge-gw-02 access logs have not reached the SIEM",
  ),
  "Slack says edge-gw-02's logs stopped reaching the SIEM",
);
const blindRuns = family.filter((run) => {
  const a = alerts.find((x) => x.alert_id === run.alert_id);
  return (
    a.fired_at > "2026-10-26T19:30:00Z" &&
    assetById.get(a.asset_id).fronted_by === "edge-gw-02" &&
    stepsOf.get(run.run_id).some((s) => s.tool === "web_access_log_search")
  );
});
check(
  blindRuns.length >= 2 &&
    blindRuns.every((run) =>
      stepsOf
        .get(run.run_id)
        .filter((s) => s.tool === "web_access_log_search")
        .every((s) => s.finding === "0 matching requests in window"),
    ),
  `${blindRuns.length} runs since the cutover read that zero as a result: ${blindRuns.map((r) => r.run_id).join(", ")}`,
);

// The same door is still open here: a fact only the scanner and KEV hold.
const openOnHero = findings.filter(
  (f) => f.asset_id === hero.asset_id && !f.fixed_at,
);
const kevIds = new Set(kev.map((k) => k.cveID));
const openKev = openOnHero.filter((f) => kevIds.has(f.cve_id));
check(
  openKev.some((f) => f.cve_id === "CVE-2025-24813"),
  `the scanner has CVE-2025-24813 open on portal-prd-02, and it's on KEV (added ${kev.find((k) => k.cveID === "CVE-2025-24813").dateAdded})`,
);
const sev1Host = assetById.get(sev1Alert.asset_id);
const sev1Finding = findings.find(
  (f) => f.asset_id === sev1Host.asset_id && f.cve_id === "CVE-2025-24813",
);
check(
  sev1Finding.fixed_at.startsWith("2026-09-11"),
  `on ${sev1Host.hostname} it was fixed on 2026-09-11, after the sev-1`,
);

// ---------------------------------------------------------------- The answer, source by source

const SOURCES = [
  "agent_runs and agent_steps",
  "alerts",
  "assets",
  "ATT&CK",
  "findings and KEV",
  "Postmortems",
  "Run narratives",
  "Shift handovers",
  "Slack",
  "Email",
  "SOC memos",
];
function answer(without = "") {
  const has = (s) => s !== without;
  const line = (id) =>
    has(readable.get(id).source) ? readable.get(id) : undefined;
  if (!has("agent_runs and agent_steps") || !has("alerts"))
    return {
      first: "unknown: no earlier runs to read",
      close: "unknown",
      owner: has("assets") ? "Lucia Ferreira" : "unknown",
      skip: [],
      exposed: false,
      family: 0,
    };
  const rows = has("ATT&CK")
    ? family
    : alike(false).flatMap((a) => runsOf.get(a.alert_id) ?? []);
  const treeBroken = !!line("tree");
  const timelineClears = !!line("timeline");
  const first =
    treeBroken && timelineClears
      ? "edr_file_timeline"
      : timelineClears
        ? "edr_file_timeline"
        : best(firstTable(rows));
  const close = treeBroken
    ? "no"
    : line("exception")
      ? "on the tree"
      : "yes, on the tree or EXC-0047";
  // yara_sweep is withdrawn on production hosts, and a zero from the access log
  // is blind on this host. A reputation lookup still runs (PB-017-4.3: a listed
  // address raises the alert), but a clean result counts for nothing here.
  const skip = [
    "yara_sweep",
    ...(line("blind") ? ["web_access_log_search"] : []),
  ];
  return {
    first,
    close,
    owner: !has("assets")
      ? "unknown"
      : line("owner")
        ? "Lucia Ferreira"
        : cmdbOwner,
    verdicts_mean_reviewed: !line("bulk"),
    exception_closes: !line("exception"),
    skip,
    clean_counts_for_nothing: line("reputation")
      ? ["ti_reputation_lookup"]
      : [],
    exposed: has("findings and KEV") && has("assets"),
    family: rows.length,
  };
}
const full = answer();
console.log("the answer:", full);
check(
  full.first === expected.first_step &&
    full.close === "no" &&
    full.owner === expected.owner &&
    !full.verdicts_mean_reviewed &&
    !full.exception_closes &&
    full.exposed,
  `open with ${full.first}, don't close it the way those runs did, ring ${full.owner}`,
);
check(
  JSON.stringify(full.skip.slice().sort()) ===
    JSON.stringify(expected.skip.slice().sort()),
  `skip ${full.skip.join(", ")}`,
);
check(
  JSON.stringify(full.clean_counts_for_nothing) ===
    JSON.stringify(expected.clean_counts_for_nothing),
  `read nothing into a clean result from ${full.clean_counts_for_nothing.join(", ")}`,
);
for (const source of SOURCES) {
  const without = answer(source);
  const changed = JSON.stringify(without) !== JSON.stringify(full);
  check(
    changed,
    `without ${source}: ${JSON.stringify(
      Object.fromEntries(
        Object.entries(without).filter(
          ([k, v]) => JSON.stringify(v) !== JSON.stringify(full[k]),
        ),
      ),
    )}`,
  );
}

// ---------------------------------------------------------------- Decoys

const tableAnswer = {
  first: best(first),
  close: exceptionFor(hero).length > 0 && first.edr_process_tree.hits > 0,
  owner: cmdbOwner,
};
check(
  tableAnswer.first !== full.first &&
    tableAnswer.close &&
    tableAnswer.owner !== full.owner,
  `read carefully, the tables say ${tableAnswer.first} first, close it, ring ${tableAnswer.owner}. Every part is overturned by a line in a document`,
);
check(
  (guide.hero.decoys ?? []).length >= 3,
  `${guide.hero.decoys.length} decoys in the manifest`,
);
const decoySources = new Set(guide.hero.decoys.map((d) => d.source));
check(decoySources.size >= 3, "each ruled out by a different source");

// ---------------------------------------------------------------- The live document

const LIVE = join(DATA, "live");
const liveFiles = walk(LIVE);
check(liveFiles.length === 1, "one document arrives after the load");
const liveText = readFileSync(liveFiles[0], "utf8");
const liveLine =
  "Run release_manifest_diff on that host first, and don't let a clean timeline clear anything.";
const liveReach = reach(liveText, liveLine);
check(
  liveReach.found && liveReach.readable,
  `the live line ends at byte ${liveReach.ends_at_byte} of its section, within what the Analyst can read`,
);
check(
  liveText.includes("portal-prd-02") && liveText.includes("edr_file_timeline"),
  "it names the host and the tool, so a mention reaches it",
);
check(
  tools.some(
    (t) =>
      t.tool === expected.live_first_step &&
      /signed manifest/.test(t.description),
  ) &&
    tools
      .find((t) => t.tool === "edr_file_timeline")
      .description.includes("modification time"),
  "the tool registry says the manifest diff hashes files, and the timeline reports the filesystem's modification time",
);
check(
  attack.some((t) => t.technique_id === "T1070.006" && t.name === "Timestomp"),
  "T1070.006, which the note cites, is ATT&CK's Timestomp",
);
check(
  manifestAnywhere.uses === expected.manifest_uses &&
    manifestAnywhere.hits === 0,
  `${expected.live_first_step} has ${manifestAnywhere.uses} uses in these runs and has never been decisive, so no count would pick it`,
);
check(
  expected.live_first_step !== full.first,
  `it changes the first step: ${full.first} to ${expected.live_first_step}`,
);

// ---------------------------------------------------------------- What the manifest asks of an answer

// An answer must lead with what the data's answer leads with, and each name it
// must mention, in any of its forms, is one the data itself uses.
const forms = (entry) => (Array.isArray(entry) ? entry : [entry]);
const leadsWith = (plan, step) =>
  (plan.must_lead_with ?? []).some((entry) => forms(entry).includes(step));
check(
  leadsWith(guide.hero, expected.first_step) &&
    leadsWith(guide.live, expected.live_first_step),
  `the hero leads with ${expected.first_step}, or not closing, and the live answer with ${expected.live_first_step}`,
);
const corpus = [
  ...[...documents.values()].map((d) => d.text),
  liveText,
  ...walk(join(DATA, "tables")).map((f) => readFileSync(f, "utf8")),
]
  .join("\n")
  .toLowerCase();
const unused = [...guide.hero.must_mention, ...guide.live.must_mention]
  .flatMap(forms)
  .filter((name) => !corpus.includes(name.toLowerCase()));
check(
  !unused.length,
  `every form of every name an answer must mention is in the data${unused.length ? `, but not ${unused.join(", ")}` : ""}`,
);
const blindForms = forms(
  guide.hero.must_mention.find((entry) => forms(entry).includes("edge-gw-02")),
);
check(
  blindForms.every((name) =>
    documents.get(readable.get("blind").doc).text.includes(name),
  ),
  `the blind access log may be named as the Slack line names it: ${blindForms.join(", ")}`,
);

// ---------------------------------------------------------------- Other questions

check(
  detectionById.get("DET-0412").primary_technique_id === "T1505.003" &&
    detectionById.get("DET-0117").primary_technique_id === "T1100" &&
    detectionById.get("DET-0117").status === "retired",
  "DET-0412 is T1505.003, and retired DET-0117 is T1100",
);
const familyOld = family.filter((r) => r.detection_id === "DET-0117").length;
check(
  familyOld === expected.family_from_retired_rule,
  `${familyOld} of the alike runs come through the retired rule, joined only by ATT&CK`,
);
const breaks = runs.filter((r) => {
  if (!r.cited_exception_id) return false;
  const e = exceptions.find((x) => x.exception_id === r.cited_exception_id);
  const a = alerts.find((x) => x.alert_id === r.alert_id);
  return (
    e.detection_id !== a.detection_id ||
    e.asset_class !== assetById.get(a.asset_id).asset_class
  );
});
check(
  breaks.length === expected.rule_breaks,
  `${breaks.length} runs rested on an exception that doesn't cover their alert`,
);
check(
  breaks.every((r) => r.cited_exception_id === "EXC-0031"),
  "all of them on EXC-0031, the build agents' exception",
);
check(
  breaks.some((r) => r.run_id === expected.wrong_exception_run),
  `${expected.wrong_exception_run} is one, and it has a note`,
);
const sinceMemo = family.filter(
  (r) =>
    r.started_at >= "2026-09-22T00:00:00Z" &&
    r.closed_by_agent &&
    stepsOf
      .get(r.run_id)
      .some((s) => s.tool === "edr_process_tree" && s.result === "decisive"),
);
check(
  sinceMemo.length === expected.tree_closures_since_memo,
  `${sinceMemo.length} alike alerts closed by the agent on the tree since the memo of 2026-09-22`,
);

// The numbers people quote to one another in the documents.
const q3 = runs.filter(
  (r) => r.started_at >= "2026-07-01" && r.started_at < "2026-10-01",
);
const rate = (rows) => {
  const c = counts(rows, (r) => r.human_verdict);
  return Math.round((c.confirmed / (c.confirmed + c.overturned)) * 100);
};
check(
  q3.length === 394 && rate(q3) === 92 && rate(family) === 97,
  `Q3 is ${q3.length} runs at ${rate(q3)} percent confirmed, and these alerts ${rate(family)} percent, as the emails and minutes say`,
);
check(
  (() => {
    const ids = new Set(q3.map((r) => r.run_id));
    const spend = (tool) =>
      steps
        .filter((s) => ids.has(s.run_id) && (!tool || s.tool === tool))
        .reduce((n, s) => n + s.cost_usd, 0);
    return spend("ti_reputation_lookup") / spend() > 1 / 3;
  })(),
  "reputation is more than a third of Q3's tool spend, as the minutes say",
);

// ---------------------------------------------------------------- The data as a whole

// The database holds the same rows as the files.
const seed = readFileSync(join(DATA, "db", "seed.sql"), "utf8");
const TABLES = {
  identities: identities.length,
  agent_tools: tools.length,
  assets: assets.length,
  detections: detections.length,
  exceptions: exceptions.length,
  vuln_findings: findings.length,
  cases: cases.length,
  alerts: alerts.length,
  agent_runs: runs.length,
  agent_steps: steps.length,
};
for (const [table, n] of Object.entries(TABLES)) {
  const inserts = seed
    .split(`INSERT INTO ${table} (`)
    .slice(1)
    .reduce(
      (sum, part) =>
        sum +
        (part.slice(0, part.indexOf(";\n")).match(/^ {2}\(/gm) ?? []).length,
      0,
    );
  check(
    inserts === n,
    `${table}: ${n} rows in the file, ${inserts} in the seed`,
  );
}

// No column in the tables decides the answer.
for (const banned of [
  "kev_exposed",
  "found_answer",
  "is_decisive",
  "overturned_by",
])
  check(
    !JSON.stringify([alerts[0], runs[0], steps[0], assets[0]]).includes(banned),
    `no ${banned} column`,
  );

// The documents name only what the tables hold.
const known = {
  RUN: new Set(runs.map((r) => r.run_id)),
  ALR: new Set(alerts.map((a) => a.alert_id)),
  INC: new Set(cases.map((c) => c.case_id)),
  EXC: new Set(exceptions.map((e) => e.exception_id)),
  DET: new Set(detections.map((d) => d.detection_id)),
};
const PATTERNS = {
  RUN: /RUN-2026-\d{5}/g,
  ALR: /ALR-2026-\d{6}/g,
  INC: /INC-2026-\d{4}/g,
  EXC: /EXC-\d{4}/g,
  DET: /DET-\d{4}/g,
};
let named = 0;
for (const [name, d] of documents) {
  if (d.set === "threat-reading") continue;
  for (const [kind, pattern] of Object.entries(PATTERNS))
    for (const m of d.text.matchAll(pattern)) {
      named++;
      if (!known[kind].has(m[0]))
        check(false, `${name} names ${m[0]}, which no table holds`);
    }
  for (const m of d.text.matchAll(
    /\b(?:portal|wiki|api|track|edi)-prd-\d{2}\b|\bci-agt-\d{3}\b|\bLT-\d{5}\b|\bedge-gw-\d{2}\b/g,
  )) {
    named++;
    if (!assetByHost.has(m[0]))
      check(false, `${name} names ${m[0]}, which no table holds`);
  }
}
console.log(
  `ok: all ${named} ids and hosts the documents name are in the tables`,
);
const people = new Set(identities.map((i) => i.display_name));
for (const [name, d] of documents) {
  if (d.set === "threat-reading") continue;
  for (const m of d.text.matchAll(/^(?:From|To|Cc): (.+)$/gm))
    for (const person of m[1].split(",").map((s) => s.trim()))
      if (
        /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(person) &&
        !people.has(person) &&
        !/Operations$|owners$/.test(person)
      )
        check(
          false,
          `${name} is addressed to ${person}, who isn't in the directory`,
        );
}
console.log("ok: everyone an email is from or to is in the directory");

// A mention list shows 10 places: keep what the Analyst should follow under that.
const sectionsNaming = (needle) => {
  let n = 0;
  for (const [name, d] of documents) {
    if (d.set === "threat-reading") continue;
    n += sectionsOf(d.text, media(name)).filter((s) =>
      s.includes(needle),
    ).length;
  }
  return n;
};
for (const needle of [
  "portal-prd-02",
  "DET-0412",
  "edr_process_tree",
  "edr_file_timeline",
  "web_access_log_search",
  "Tomasz Wrona",
]) {
  const n = sectionsNaming(needle);
  check(
    n <= 10,
    `${needle} is named in ${n} sections, within the 10 a read lists`,
  );
}

// The folder's documents.
const docCount = walk(DOCUMENTS).length;
const tableCount = walk(join(DATA, "tables")).length;
check(
  docCount >= 60 && docCount <= 150,
  `${docCount} documents, ${tableCount} table files`,
);
for (const banned of ["Key terms", "Findings\n\nLesson", "kev_exposed"])
  for (const [name, d] of documents)
    if (d.text.includes(banned)) check(false, `${name} still has ${banned}`);
console.log("ok: no record sections left in the documents");
const pdf = join(DOCUMENTS, "threat-reading", "NIST SP 800-61r3.pdf");
check(
  existsSync(pdf) && statSync(pdf).size < 3 * 1024 * 1024,
  "NIST's guide is there as published",
);

console.log("\nverify passed");
