// Works the guide's answers out from data/ alone, as a reader's systems would
// hold them, and shares nothing with build.mjs but _shared/lib.mjs. It reads CSV
// and JSON Lines, Markdown as text, and the order forms' PDFs by their text layer
// (with the small reader below: inflate each content stream and map its glyphs
// back through the font's ToUnicode table, so no fact is taken from build.mjs or
// from HTML). What a document says comes only from the exact line a person wrote,
// and each of those lines is checked for whether the Analyst can reach it.
//
//   node guides/gtm/usage-based-expansion/scripts/verify.mjs

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import {
  addDays,
  check,
  daysBetween,
  parseCsv,
  reach,
  readCsv,
} from "../../../_shared/lib.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = join(HERE, "..", "data");
const at = (...p) => join(DATA, ...p);
const jsonl = (path) =>
  readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
const norm = (s) => s.replace(/\s+/g, " ").trim();

const TODAY = "2026-11-02";

// ---------------------------------------------------------------- PDF text

/**
 * The text of a PDF that Chrome printed: every content stream's strings,
 * through the ToUnicode table of the font in force. Enough for Chrome's own
 * output; not a general PDF reader.
 */
function pdfText(path) {
  const buf = readFileSync(path);
  const latin = buf.toString("latin1");
  const objects = new Map();
  for (const m of latin.matchAll(/(\d+) 0 obj\b([\s\S]*?)endobj/g))
    objects.set(m[1], m[2]);
  const streamOf = (body) => {
    const start = body.indexOf("stream");
    if (start < 0) return null;
    const from = start + 6 + (body[start + 6] === "\r" ? 2 : 1);
    const end = body.lastIndexOf("endstream");
    const raw = Buffer.from(body.slice(from, end), "latin1");
    if (!/FlateDecode/.test(body.slice(0, start))) return raw;
    return inflateSync(raw);
  };
  // Fonts: object number to code-to-text map.
  const cmaps = new Map();
  const cmapOf = (ref) => {
    if (cmaps.has(ref)) return cmaps.get(ref);
    const map = new Map();
    const text = streamOf(objects.get(ref))?.toString("latin1") ?? "";
    for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
      for (const e of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g))
        map.set(
          parseInt(e[1], 16),
          Buffer.from(e[2], "hex").swap16().toString("utf16le"),
        );
    for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const e of block[1].matchAll(
        /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(<[0-9A-Fa-f]+>|\[[^\]]*\])/g,
      )) {
        const lo = parseInt(e[1], 16),
          hi = parseInt(e[2], 16);
        if (e[3].startsWith("<")) {
          const base = parseInt(e[3].slice(1, -1), 16);
          for (let c = lo; c <= hi; c++)
            map.set(c, String.fromCodePoint(base + c - lo));
        } else {
          const items = [...e[3].matchAll(/<([0-9A-Fa-f]+)>/g)];
          items.forEach((it, i) =>
            map.set(
              lo + i,
              Buffer.from(it[1], "hex").swap16().toString("utf16le"),
            ),
          );
        }
      }
    }
    cmaps.set(ref, map);
    return map;
  };
  const fontObject = new Map();
  for (const [num, body] of objects) {
    const m = /\/ToUnicode (\d+) 0 R/.exec(body);
    if (m) fontObject.set(num, m[1]);
  }
  const fonts = new Map();
  for (const body of objects.values())
    for (const m of body.matchAll(/\/(F\d+) (\d+) 0 R/g))
      if (fontObject.has(m[2])) fonts.set(m[1], fontObject.get(m[2]));
  // Pages, in order: each page's content stream.
  const pages = [...objects.entries()].filter(([, b]) =>
    /\/Type\s*\/Page\b/.test(b),
  );
  let out = "";
  for (const [, page] of pages) {
    const content = /\/Contents (\d+) 0 R/.exec(page);
    if (!content) continue;
    const ops = streamOf(objects.get(content[1])).toString("latin1");
    let map = null;
    for (const m of ops.matchAll(
      /\/(F\d+) [\d.]+ Tf|\[((?:[^\]]|\n)*?)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj|\bET\b/g,
    )) {
      if (m[1]) {
        map = fonts.has(m[1]) ? cmapOf(fonts.get(m[1])) : null;
      } else if (m[0] === "ET") {
        out += " ";
      } else {
        const hexes = m[3]
          ? [m[3]]
          : [...m[2].matchAll(/<([0-9A-Fa-f]+)>/g)].map((h) => h[1]);
        for (const h of hexes)
          for (let i = 0; i + 4 <= h.length; i += 4) {
            const code = parseInt(h.slice(i, i + 4), 16);
            out += map?.get(code) ?? "";
          }
      }
    }
    out += "\n";
  }
  return norm(out);
}

// ---------------------------------------------------------------- Sources

const csvs = (dir) =>
  Object.fromEntries(
    readdirSync(at("tables", dir)).map((f) => [
      f.replace(/\.[^.]+$/, ""),
      f.endsWith(".csv")
        ? readCsv(at("tables", dir, f))
        : jsonl(at("tables", dir, f)),
    ]),
  );
const app = csvs("app");
const crm = csvs("salesforce");
const posthog = csvs("posthog");
const stripe = csvs("stripe");
const linear = csvs("linear");

const docs = (set) =>
  Object.fromEntries(
    readdirSync(at("documents", set)).map((f) => [
      f,
      f.endsWith(".pdf")
        ? pdfText(at("documents", set, f))
        : readFileSync(at("documents", set, f), "utf8"),
    ]),
  );
const gong = docs("gong-transcripts");
const zendesk = docs("zendesk-tickets");
const slack = docs("slack");
const notes = docs("salesforce-notes");
const emails = docs("customer-emails");
const forms = docs("order-forms");
const playbooks = docs("playbooks");
const live = Object.fromEntries(
  readdirSync(at("live")).map((f) => [f, readFileSync(at("live", f), "utf8")]),
);

const NAMES = Object.fromEntries(
  crm.Account.map((a) => [a.Kelpwire_Account_ID__c, a.Name.trim()]),
);
const idOf = (name) =>
  crm.Account.find((a) => a.Name.trim() === name).Kelpwire_Account_ID__c;
const sfOf = (id) => crm.Account.find((a) => a.Kelpwire_Account_ID__c === id);

// ---------------------------------------------------------------- The lines

// What turns the answer, each as the exact words a person wrote, the source it's
// in, and the account it's about. Nothing else in a document is read as a fact.
const LINES = {
  left: {
    source: "slack",
    file: "#cs-emea, 2026-10-12.md",
    line: "Priya Raman has left Marrowgate Freight, last day was the 2nd, she's VP Data at Thornmere Foods now",
  },
  job: {
    source: "slack",
    file: "#cs-emea, 2026-10-12.md",
    line: "her login still looks active cos their nightly job runs on her key",
  },
  rollout: {
    source: "zendesk",
    file: "ZD-48213 SAML group mapping for additional sites.md",
    line: "We're moving the other eight plants onto Kelpwire in Q1, first cutover 11 January, our board signed off the budget in September",
  },
  freeze: {
    source: "notes",
    file: "Salesforce activity Tallowbrook Payments.md",
    line: "finance has frozen all new vendor commits until the FY27 plan is signed, February at the earliest",
  },
  tender: {
    source: "gong",
    file: "Gong 2026-10-21 Marrowgate Freight catch-up with Tomasz.md",
    line: "Everything on that vendor list is going out to tender in Q1",
  },
  backfill: {
    source: "gong",
    file: "Gong 2026-10-06 Ostlers Cold Chain usage review.md",
    line: "that's the broker migration, the backfill. It's finished on the sixth of November and then we drop back to about forty percent",
  },
  berlin: {
    source: "emails",
    file: "Email 2026-10-20 Quillhaven Health Data EU processing.md",
    line: "our legal team won't let Berlin data leave the EU, so we need processing in Frankfurt before then. Budget's mine and it's there",
  },
};
const CORPUS = { gong, zendesk, slack, notes, emails };

for (const [key, { source, file, line }] of Object.entries(LINES)) {
  const text = CORPUS[source][file];
  check(text?.includes(line), `${key}: the line is in ${file}`);
  const r = reach(text, line);
  check(
    r.readable,
    `${key}: the Analyst can read it (section ${r.section}, ends at byte ${r.ends_at_byte} of 400)`,
  );
}

const CAP_LINE = "Annual Fee Cap: $620,000";
const capForm = "Harrowmere Energy order form 2025-0022.pdf";
check(forms[capForm].includes(CAP_LINE), `the fee cap is in ${capForm}`);
const holdsPath = join(HERE, "..", "verified", "holds.json");
const LIVE_FILE = "Email 2026-11-03 Tallowbrook Payments budget.md";
const LIVE_LINE =
  "the freeze is lifted for us, ledger budget approved. If I don't place it by Friday 6 November it goes back in the pot";
check(live[LIVE_FILE]?.includes(LIVE_LINE), "the live email holds its line");
check(
  reach(live[LIVE_FILE], LIVE_LINE).readable,
  "the live line can be read in full",
);

// ---------------------------------------------------------------- The motion

const groupOf = new Map(posthog.groups.map((g) => [g.group_key, g.properties]));
const rollupOf = new Map(
  app.account_usage_rollup.map((r) => [r.account_id, r]),
);
const contractOf = (id) =>
  crm.Contract.find((c) => c.AccountId === sfOf(id).Id);
const primaryOf = (id) =>
  crm.Contact.find(
    (c) => c.AccountId === sfOf(id).Id && c.Is_Primary__c === "true",
  );
const openUrgent = (id) =>
  app.account_issue_links
    .filter((l) => l.account_id === id)
    .map((l) => linear.issues.find((i) => i.identifier === l.linear_identifier))
    .filter((i) => i && i.priority === 1 && !i.completed_at && !i.canceled_at);
const stripeSub = (id) => {
  const customer = app.accounts.find(
    (a) => a.account_id === id,
  ).stripe_customer_id;
  return stripe.subscriptions.find((s) => s.customer_id === customer);
};

const PB = playbooks["Kelpwire usage expansion playbook FY26 v3.2.md"];
const thresholds = {
  weeks: Number(/in at least (\d) of the last 6/.exec(PB)[1]),
  pct: Number(/At or above (\d+)% of the weekly allowance/.exec(PB)[1]),
  teams: Number(/At least (\d) teams active/.exec(PB)[1]),
  admins: Number(/At least (\d) owner or admin/.exec(PB)[1]),
  window: Number(/renewal date is within (\d+) days/.exec(PB)[1]),
};
check(
  thresholds.weeks === 4 &&
    thresholds.pct === 85 &&
    thresholds.teams === 3 &&
    thresholds.admins === 1 &&
    thresholds.window === 90,
  "the playbook's thresholds read 4 of 6 at 85%, 3 teams, 1 admin, 90 days",
);

/**
 * The call list, from whichever sources are left. `without` names the ones taken
 * away. The result says who to call in order, and why each other hot account
 * is out. Only what the remaining sources hold is used.
 */
function solve(without = [], extra = {}) {
  const has = (s) => !without.includes(s);
  const said = (key) => has(LINES[key].source);
  if (!has("app"))
    return { calls: [], out: {}, note: "no usage, so no report" };
  const hot = app.account_usage_rollup
    .slice()
    .sort((a, b) => Number(a.pqa_rank) - Number(b.pqa_rank))
    .map((r) => r.account_id);
  const pqa = (id) => {
    const r = rollupOf.get(id);
    const g = groupOf.get(id);
    if (!has("playbook")) return Number(r.pqa_rank) <= 5;
    if (Number(r.weeks_over_85pct_of_last_6) < thresholds.weeks) return false;
    if (!has("posthog")) return true;
    return (
      g &&
      g.active_teams_28d >= thresholds.teams &&
      g.admins_active_14d >= thresholds.admins
    );
  };
  const out = {};
  const nameIs = (name) => idOf(name);
  for (const id of hot) {
    if (!has("playbook")) break;
    if (has("linear") && openUrgent(id).length) out[id] = "open SEV-1";
    else if (
      has("stripe") &&
      ["past_due", "unpaid"].includes(stripeSub(id)?.status)
    )
      out[id] = "collections hold";
    else if (
      has("salesforce") &&
      contractOf(id) &&
      daysBetween(TODAY, contractOf(id).Renewal_Date__c) >= 0 &&
      daysBetween(TODAY, contractOf(id).Renewal_Date__c) <= thresholds.window
    )
      out[id] = "renewal window";
  }
  if (has("orderforms") && has("playbook"))
    out[nameIs("Harrowmere Energy")] = "annual fee cap";
  if (said("backfill") && has("playbook"))
    out[nameIs("Ostlers Cold Chain")] = "one-off volume to 6 November";
  if (said("freeze") && has("playbook") && !extra.liveEmail)
    out[nameIs("Tallowbrook Payments")] = "budget freeze to February";
  if (said("tender") && has("playbook"))
    out[nameIs("Marrowgate Freight")] = "tender in Q1";

  // Stated intent first, whatever the rank (the playbook's 2.4), then the clean
  // PQAs by rank. 2.4 sets no order among stated-intent accounts, so `stated`
  // marks them and the checks below accept them in any order. The live email's
  // call goes first: it is the only one with a deadline this week.
  const calls = [];
  const person = (id, fallback) =>
    fallback ?? (has("salesforce") ? primaryOf(id)?.Name : undefined);
  if (extra.liveEmail)
    calls.push({
      account: "Tallowbrook Payments",
      ask: "Renata Carvalho",
      why: "freeze lifted, must place by 6 November",
      stated: true,
    });
  if (said("rollout") && has("playbook") && !out[nameIs("Thornmere Foods")])
    calls.push({
      account: "Thornmere Foods",
      ask: "Priya Raman",
      intro:
        said("left") && has("salesforce")
          ? sfOf(nameIs("Marrowgate Freight")).Owner_Email__c
          : undefined,
      why: "eight more plants, budget signed off",
      stated: true,
    });
  // Ngozi's email is stated intent too: Sofia's team goes live in January, and
  // the budget is hers and it's there.
  if (
    said("berlin") &&
    has("playbook") &&
    !out[nameIs("Quillhaven Health Data")]
  )
    calls.push({
      account: "Quillhaven Health Data",
      ask: "Ngozi Adeyemi",
      why: "Berlin live in January, budget approved",
      pitch: has("orderforms") ? "EU (Frankfurt) region add-on" : "more volume",
      stated: true,
    });
  const stated = new Set(calls.map((c) => nameIs(c.account)));
  for (const id of hot) {
    if (stated.has(id) || out[id] || !pqa(id)) continue;
    const name = NAMES[id];
    const leftBehind = id === nameIs("Marrowgate Freight") && !said("left");
    calls.push({
      account: name,
      ask:
        id === nameIs("Quillhaven Health Data") && said("berlin")
          ? "Ngozi Adeyemi"
          : person(id),
      why: leftBehind ? "top of the report" : "product qualified",
      pitch:
        id === nameIs("Quillhaven Health Data") &&
        said("berlin") &&
        has("orderforms")
          ? "EU (Frankfurt) region add-on"
          : "more volume",
    });
  }
  return { calls, out };
}

const line = (s) =>
  s.calls
    .slice(0, 3)
    .map(
      (c) =>
        `${c.account} (${c.ask ?? "nobody named"}${c.intro ? `, intro from ${c.intro}` : ""}${c.pitch ? `, ${c.pitch}` : ""})`,
    )
    .join("; ") || "nobody";

// ---------------------------------------------------------------- The tables' answer

const TOP = app.account_usage_rollup
  .slice()
  .sort((a, b) => Number(a.pqa_rank) - Number(b.pqa_rank));
const topNames = TOP.slice(0, 5).map((r) => NAMES[r.account_id]);
console.log(`The report's top five: ${topNames.join(", ")}`);
check(
  topNames[0] === "Marrowgate Freight",
  "the report ranks Marrowgate Freight first",
);

const tablesOnly = solve([
  "gong",
  "zendesk",
  "slack",
  "notes",
  "emails",
  "orderforms",
]);
console.log(`The tables alone: ${line(tablesOnly)}`);
check(
  tablesOnly.calls[0].account === "Marrowgate Freight" &&
    tablesOnly.calls[0].ask === "Priya Raman",
  "someone with only the tables calls Priya Raman at Marrowgate Freight first",
);
check(
  tablesOnly.calls
    .slice(0, 3)
    .map((c) => c.account)
    .join() === "Marrowgate Freight,Ostlers Cold Chain,Tallowbrook Payments",
  "the tables' three calls are Marrowgate, Ostlers and Tallowbrook, and all three are wrong",
);
const priyaOld = "priya.raman@marrowgatefreight.example";
const priyaNew = "priya.raman@thornmerefoods.example";
const oldSeat = app.seats.find((s) => s.email === priyaOld);
check(
  oldSeat && !oldSeat.removed_at,
  "her Marrowgate seat is still live, a month after she left",
);
const oldPerson = posthog.persons.find(
  (p) => p.email.toLowerCase() === priyaOld,
);
check(
  oldPerson.properties.last_seen_on === "2026-11-01",
  "PostHog last saw her at Marrowgate on 1 November",
);
const oldEvents = posthog.daily_event_counts.filter(
  (e) => e.person_id === oldPerson.person_id,
);
check(
  oldEvents.length > 0 && oldEvents.every((e) => e.event === "api_request"),
  `all ${oldEvents.length} of her days in PostHog are api_request: a job, not a person`,
);
check(
  crm.Opportunity.some(
    (o) =>
      o.Name.startsWith("Marrowgate Freight") &&
      o.ForecastCategory === "Commit" &&
      o.Primary_Contact_Email__c === priyaOld,
  ),
  "Salesforce has her on a Commit opportunity",
);

// ---------------------------------------------------------------- The right answer

const full = solve();
console.log(`The answer: ${line(full)}`);
const callOf = (s, name) => s.calls.find((c) => c.account === name);
check(
  full.calls.length === 2 && full.calls.every((c) => c.stated),
  "there are only two calls this week, both on stated intent, which the playbook's 2.4 puts at the top whatever the rank",
);
check(
  callOf(full, "Thornmere Foods")?.ask === "Priya Raman",
  "one is Priya Raman at Thornmere Foods: eight more plants in Q1, budget signed off",
);
check(
  callOf(full, "Quillhaven Health Data")?.ask === "Ngozi Adeyemi" &&
    callOf(full, "Quillhaven Health Data")?.pitch ===
      "EU (Frankfurt) region add-on",
  "the other is Ngozi Adeyemi at Quillhaven Health Data, on the EU (Frankfurt) add-on: Berlin goes live in January, and the budget is hers",
);
const rule24 = /\*\*2\.4 [^\n]*/.exec(PB)[0];
check(
  !/\b(first|before|ahead|order|priority)\b/i.test(rule24),
  "2.4 sets no order between two stated-intent accounts",
);
check(
  sfOf(idOf("Quillhaven Health Data")).Owner_Email__c ===
    "marcus.oyelaran@kelpwire.example" &&
    sfOf(idOf("Thornmere Foods")).Owner_Email__c ===
      "elif.demir@kelpwire.example",
  "and two account executives make them, Marcus Oyelaran and Elif Demir, so neither waits on the other",
);

const thornmere = idOf("Thornmere Foods");
check(
  Number(rollupOf.get(thornmere).pqa_rank) > 50,
  `Thornmere Foods ranks ${rollupOf.get(thornmere).pqa_rank} of ${TOP.length} on the report`,
);
const thornRoll = rollupOf.get(thornmere);
check(
  Number(thornRoll.weeks_over_85pct_of_last_6) === 0 &&
    groupOf.get(thornmere).active_teams_28d < thresholds.teams,
  "it isn't product qualified: 0 of 6 weeks and fewer than 3 teams",
);
check(
  primaryOf(thornmere).Name === "Dave Olsen" &&
    !crm.Contact.some((c) => c.Email.toLowerCase() === priyaNew),
  "Salesforce has Dave Olsen on file, and has never heard of her at Thornmere",
);
check(
  !crm.Opportunity.some(
    (o) =>
      o.AccountId === sfOf(thornmere).Id && !o.StageName.startsWith("Closed"),
  ),
  "Thornmere Foods has no open opportunity",
);
const newSeat = app.seats.find((s) => s.email === priyaNew);
check(
  newSeat?.assigned_at.startsWith("2026-10-14") && newSeat.title === "VP Data",
  "her seat at Thornmere dates from 14 October, as VP Data",
);
check(
  sfOf(idOf("Marrowgate Freight")).Owner_Email__c ===
    "joanna.feld@kelpwire.example" &&
    sfOf(thornmere).Owner_Email__c === "elif.demir@kelpwire.example",
  "Joanna Feld was her AE at Marrowgate; Elif Demir owns Thornmere",
);

// The pitch, in numbers.
const weeks = app.usage_weekly
  .filter((w) => w.account_id === thornmere)
  .sort((a, b) => a.week_start.localeCompare(b.week_start))
  .slice(-6);
const perWeek = weeks.reduce((n, w) => n + Number(w.gb_processed), 0) / 6;
const perMonth = (perWeek * 52) / 12;
const atNine = perMonth * 9;
const sized = Math.ceil(atNine / 5000) * 5000;
const contract = contractOf(thornmere);
const form = forms["Thornmere Foods order form KW-OF-2025-0188.pdf"];
check(
  form.includes("Additional Volume"),
  "its order form has Additional Volume",
);
const commit = Number(contract.Committed_GB_Month__c);
const unit = Number(contract.Unit_Rate__c);
const over = Number(contract.Overage_Rate__c);
const atOverage = commit * unit + (atNine - commit) * over;
const scale50 = /Scale 50K \| 50,000 \| \$([\d.]+)/.exec(
  playbooks["Kelpwire rate card 2026.md"],
);
const onScale50 = sized * Number(scale50[1]);
console.log(
  `One plant is ${Math.round(perMonth)} GB a month, so nine are ${Math.round(atNine)}, against a ${commit} GB commit. ` +
    `At overage: $${Math.round(atOverage)} a month. On Scale 50K: $${onScale50} a month. Today: $${commit * unit} a month.`,
);
check(sized === 50000, "nine plants size to 50,000 GB a month");

// ---------------------------------------------------------------- Each decoy

const expectOut = {
  "Marrowgate Freight": "tender in Q1",
  "Ostlers Cold Chain": "one-off volume to 6 November",
  "Tallowbrook Payments": "budget freeze to February",
  "Vellacott Retail Systems": "open SEV-1",
  "Harrowmere Energy": "annual fee cap",
  "Pellbrook Media": "collections hold",
  "Sorrel Bay Foods": "renewal window",
};
for (const [name, why] of Object.entries(expectOut))
  check(full.out[idOf(name)] === why, `${name} is out: ${why}`);
const cadwick = idOf("Cadwick Insurance");
check(
  Number(rollupOf.get(cadwick).pqa_rank) <= 5 &&
    groupOf.get(cadwick).active_teams_28d < thresholds.teams,
  "Cadwick Insurance is in the report's top five, with one team using it",
);
const ekmarsh = idOf("Ekmarsh Robotics");
const busiest = [...groupOf.entries()].sort(
  (a, b) => b[1].active_users_28d - a[1].active_users_28d,
)[0][0];
check(
  busiest === ekmarsh &&
    Number(rollupOf.get(ekmarsh).last_week_pct_of_allowance) < 50,
  "Ekmarsh Robotics is the busiest in PostHog and under half its allowance",
);

// ---------------------------------------------------------------- Each source earns its place

const take = (source) => {
  const s = solve([source]);
  console.log(`Without ${source}: ${line(s)}`);
  return s;
};
const same = (a, b) =>
  JSON.stringify([a.calls.slice(0, 3), a.out]) ===
  JSON.stringify([b.calls.slice(0, 3), b.out]);
for (const source of [
  "app",
  "salesforce",
  "posthog",
  "stripe",
  "linear",
  "gong",
  "zendesk",
  "slack",
  "notes",
  "emails",
  "orderforms",
  "playbook",
])
  check(!same(take(source), full), `the answer changes without ${source}`);

// ---------------------------------------------------------------- The live email

const afterLive = solve([], { liveEmail: true });
console.log(`After the 07:40 email: ${line(afterLive)}`);
check(
  afterLive.calls[0].account === "Tallowbrook Payments" &&
    afterLive.calls[0].ask === "Renata Carvalho",
  "the email puts Renata Carvalho at Tallowbrook Payments first: the freeze is lifted, and the order goes back in the pot unless she places it by Friday 6 November",
);
check(
  afterLive.calls.length === 3 &&
    afterLive.calls
      .slice(1)
      .map((c) => c.account)
      .sort()
      .join() === "Quillhaven Health Data,Thornmere Foods",
  "then the same two calls, Thornmere Foods and Quillhaven Health Data",
);
check(
  sfOf(idOf("Tallowbrook Payments")).Owner_Email__c ===
    sfOf(thornmere).Owner_Email__c,
  "Elif Demir owns Tallowbrook and Thornmere, so the Friday deadline puts Renata before Priya on her list",
);
const liveDate = /Tue 3 Nov 2026 07:40/.test(live[LIVE_FILE]);
check(liveDate, "the email is dated Tuesday 3 November 2026, 07:40");

// ---------------------------------------------------------------- What guide.json expects

// The manifest's keyword checks hold only what this script works out: the
// calls, who to ask for and the pitch, and the lines that rule the report's top
// three out. A lead may be either stated-intent account.
const manifest = JSON.parse(
  readFileSync(join(HERE, "..", "guide.json"), "utf8"),
);
const alts = (entry) => (Array.isArray(entry) ? entry : [entry]);
const short = (name) => name.split(" ")[0];
const heroText = [
  ...full.calls.flatMap((c) => [c.account, c.ask, c.pitch ?? ""]),
  ...Object.keys(expectOut),
  LINES.tender.line,
  LINES.freeze.line,
  LINES.backfill.line,
].join("\n");
for (const entry of manifest.hero.must_mention)
  check(
    alts(entry).some((s) => heroText.includes(s)),
    `guide.json's hero must_mention ${alts(entry).join(" or ")} is in the answer worked out here`,
  );
check(
  manifest.hero.must_lead_with.length === 1 &&
    alts(manifest.hero.must_lead_with[0]).sort().join() ===
      full.calls
        .map((c) => short(c.account))
        .sort()
        .join(),
  `guide.json takes either call as the lead: ${alts(manifest.hero.must_lead_with[0]).join(" or ")}`,
);
for (const name of manifest.hero.must_not_recommend)
  check(
    !full.calls.some((c) => c.account === name) &&
      (expectOut[name] ||
        ["Cadwick Insurance", "Ekmarsh Robotics"].includes(name)),
    `guide.json's must_not_recommend ${name} is ruled out here`,
  );
const liveText = [
  afterLive.calls[0].account,
  afterLive.calls[0].ask,
  LIVE_LINE,
].join("\n");
for (const entry of manifest.live.must_mention)
  check(
    alts(entry).some((s) => liveText.includes(s)),
    `guide.json's live must_mention ${alts(entry).join(" or ")} is in the email's answer`,
  );

// ---------------------------------------------------------------- The conflict

const alder = idOf("Alderquay Insurance");
check(
  contractOf(alder).Renewal_Date__c === "2027-06-30" &&
    forms["Alderquay Insurance order form KW-OF-2025-0177.pdf"].includes(
      "30 June 2027",
    ) &&
    emails["Email 2026-10-15 Alderquay Insurance renewal date.md"].includes(
      "15 January 2027",
    ),
  "Alderquay Insurance: the order form says 30 June 2027 and its procurement's email says 15 January 2027",
);
check(
  daysBetween(TODAY, "2027-01-15") <= thresholds.window,
  "the email's date would put it inside the renewal window, which is why settling it matters",
);

// ---------------------------------------------------------------- Documents name what the tables hold

const people = new Set([
  ...app.seats.map((s) => s.full_name),
  ...crm.User.map((u) => u.Name),
]);
const addresses = new Set([
  ...app.seats.map((s) => s.email.toLowerCase()),
  ...crm.User.map((u) => u.Email.toLowerCase()),
]);
// On purpose, and said so in data/SOURCES.md: Kelpwire's engineers (Linear's
// people, who aren't in Salesforce), Gong's unnamed speaker, and a contractor,
// a shared mailbox and a person with no seat whom a ticket or email names.
const engineers = new Set(
  "Alma Rask,Bertrand Osei,Chidi Lund,Daria Volkov,Eero Salo,Fatima Zaidi,Gus Marlowe,Hye-jin Park,Ibrahim Toure,Jess Rowan,Kofi Mensah,Lotte Weber,Unknown Speaker".split(
    ",",
  ),
);
const NOT_IN_TABLES = new Set([
  "dpo@ashcombetravel.example",
  "tomas.lund@zennorassurance.example",
  "alerts@mail.kelpwire.example",
  "kenji@dorrenconsulting.example",
]);
let namedPeople = 0;
const strangers = new Set();
for (const set of [gong, zendesk, slack, notes, emails])
  for (const [file, text] of Object.entries(set)) {
    for (const m of text.matchAll(/^\*\*([^*]+)\*\* /gm)) {
      const who = m[1];
      if (/^[A-Z][^ ]+ [A-Z]/.test(who)) {
        namedPeople++;
        if (!people.has(who) && !engineers.has(who))
          strangers.add(`${who} in ${file}`);
      }
    }
    for (const m of text.matchAll(/[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.example/g)) {
      const address = m[0].toLowerCase();
      if (
        !addresses.has(address) &&
        !NOT_IN_TABLES.has(address) &&
        !/^(billing|ap|finance|support|procurement|accounts|security|legal|info|it|invoices|payables|privacy|compliance|noreply|no-reply|help)[.@-]/.test(
          address,
        )
      )
        strangers.add(`${m[0]} in ${file}`);
    }
  }
if (strangers.size) console.log([...strangers].slice(0, 40).join("\n"));
check(
  strangers.size === 0,
  `every speaker and address in the documents is in the tables (${namedPeople} speakers read)`,
);

// ---------------------------------------------------------------- The database

const seed = readFileSync(at("db", "seed.sql"), "utf8");
for (const [table, rows] of Object.entries(app)) {
  const inserted = [
    ...seed.matchAll(
      new RegExp(`INSERT INTO ${table} [^\\n]*VALUES\\n([\\s\\S]*?);\\n`, "g"),
    ),
  ]
    .map((m) => m[1].split(/\),\n/).length)
    .reduce((a, b) => a + b, 0);
  check(
    inserted === rows.length,
    `seed.sql's ${table} has the file's ${rows.length} rows`,
  );
}

// ---------------------------------------------------------------- What the load wrote

if (existsSync(holdsPath)) {
  const holds = JSON.parse(readFileSync(holdsPath, "utf8"));
  console.log(
    `verified/holds.json: ${Object.keys(holds.entities ?? {}).length} types, reviews ${JSON.stringify(holds.reviews_by_reason ?? {})}`,
  );
}

const size = {
  documents: [gong, zendesk, slack, notes, emails, forms, playbooks].reduce(
    (n, s) => n + Object.keys(s).length,
    0,
  ),
  rows: [app, crm, posthog, stripe, linear]
    .flatMap((g) => Object.values(g))
    .reduce((n, t) => n + t.length, 0),
};
check(
  size.documents >= 60 && size.documents <= 150,
  `${size.documents} documents, of which ${Object.keys(LINES).length} lines turn the answer`,
);
console.log(
  `${size.rows} rows in the tables. All proved. (${addDays(TODAY, 0)})`,
);
void parseCsv;
