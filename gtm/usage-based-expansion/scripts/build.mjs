// Rebuilds data/ for the usage-based expansion guide: Kelpwire's application
// database (as seed.sql and as table files), its Salesforce report exports, its
// PostHog, Stripe and Linear exports in the shape Foundry's connectors write, and
// its order forms as PDFs. Everything else in data/documents is written by hand
// in scripts/corpus/ and copied as it is. Everything is made up.
//
//   node gtm/usage-based-expansion/scripts/build.mjs
//
// Seeded, so a run writes the same files, but for the PDFs' creation dates.

import { cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  addDays,
  daysBetween,
  htmlToPdf,
  random,
  sqlInserts,
  toCsv,
  write,
} from "../../../_shared/lib.mjs";
import {
  EVENT_DAYS,
  GTM_TEAM,
  LAST_WEEK,
  NAMED,
  PLANS,
  SCENARIO_DATE,
  WEEKS,
} from "./company.mjs";
import { ORDER_FORMS } from "./documents.mjs";
import { CONTRACT_EDITS, CRM } from "./crm.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = join(HERE, "..", "data");
const r = random(20261102);

// ---------------------------------------------------------------- Helpers

const BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const token = (n) =>
  Array.from({ length: n }, () => BASE62[r.int(0, 61)]).join("");
const hex = (n) =>
  Array.from({ length: n }, () => r.int(0, 15).toString(16)).join("");
const uuid = () =>
  `${hex(8)}-${hex(4)}-4${hex(3)}-${r.pick(["8", "9", "a", "b"])}${hex(3)}-${hex(12)}`;
const at = (date, h = r.int(7, 18), m = r.int(0, 59)) =>
  `${date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00.000Z`;
const round1 = (x) => Math.round(x * 10) / 10;
const jsonl = (rows) => rows.map((o) => JSON.stringify(o)).join("\n") + "\n";
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

const MONTH_NUMBER = Object.fromEntries(
  "January February March April May June July August September October November December"
    .split(" ")
    .map((m, i) => [m, String(i + 1).padStart(2, "0")]),
);
const isoDate = (text) => {
  const [d, m, y] = text.split(" ");
  return `${y}-${MONTH_NUMBER[m]}-${d.padStart(2, "0")}`;
};

const PLAN = Object.fromEntries(PLANS.map((p) => [p.plan_code, p]));
const weeklyAllowance = (code) =>
  Math.round((PLAN[code].monthly_included_gb * 12) / 52);
// A ramp's committed volume for a month: the Ramp Period the month starts in.
const RAMPS = Object.fromEntries(
  ORDER_FORMS.filter((f) => f.facts.ramp).map((f) => [
    f.id,
    f.facts.ramp.map((p) => ({
      from: isoDate(p.from),
      to: isoDate(p.to),
      gb: Number(p.gb.replace(/,/g, "")),
    })),
  ]),
);
const committedIn = (id, month, plan) =>
  RAMPS[id]?.find((p) => p.from <= month && month <= p.to)?.gb ??
  plan.monthly_included_gb;

const weekStarts = Array.from({ length: WEEKS }, (_, i) =>
  addDays(LAST_WEEK, -7 * (WEEKS - 1 - i)),
);
const eventDays = Array.from({ length: EVENT_DAYS }, (_, i) =>
  addDays(SCENARIO_DATE, -(EVENT_DAYS - i)),
);
const FROM_28D = addDays(SCENARIO_DATE, -28);
const FROM_14D = addDays(SCENARIO_DATE, -14);
// The last day a seat can be given without its holder showing up in PostHog's
// window before it existed.
const LATEST_SEAT = addDays(SCENARIO_DATE, -(EVENT_DAYS + 1));

// ---------------------------------------------------------------- Accounts

const AES = GTM_TEAM.filter((t) => t.role === "Account Executive");
const CSMS = GTM_TEAM.filter((t) => t.role === "Customer Success Manager");
const FIRST =
  "Abena Adil Agnes Aiko Alba Amara Anders Andrei Ania Arjun Asha Ayo Bao Bea Bjorn Carmen Cedric Chiara Cleo Dara Deepa Diego Dmitri Edith Efua Emil Esme Farah Fergus Freya Gael Greta Hana Hector Idris Ines Isla Ivo Jada Jonah Kai Karim Kirsten Lars Leila Lucia Luka Maeve Malik Mateo Nadia Nils Noor Odile Olu Oren Paolo Petra Qing Rafael Rhea Rohan Saoirse Sami Selin Silas Soren Tara Teo Thandi Uma Vera Viktor Wen Xavier Yara Yuki Zara Zeke".split(
    " ",
  );
const LAST =
  "Abara Achterberg Afolabi Ahlgren Alvarado Amsel Andreou Arslan Aston Babic Baptiste Bassi Bellamy Benali Bergstrom Bianchi Bokhari Brandvold Calloway Castano Chaudry Cieslak Coombes Dalgaard Danso Delacroix Dimitrov Dressler Ebner Egan Eriksen Fairley Ferrante Fontaine Gallagher Garnier Goh Grimaldi Halloran Hashemi Hellstrom Hoang Ibarra Ishikawa Jankowski Jarvis Kamara Kapoor Kessler Kovacs Laurent Lemaire Lindholm Lombardi Machado Mansour Mazur Mbatha Nakamura Navarro Nyberg Obi Okoye Olsen Palacios Pereira Petrov Quigley Rahman Rinaldi Rosales Sandhu Santoro Schroeder Sorensen Stroud Takacs Teixeira Thorne Ueda Valdez Vasile Vogel Wallin Yilmaz Zielinski".split(
    " ",
  );
const NAME_A =
  "Arkenby Barrowleigh Callowmere Drennick Eskerby Farrowdale Gantley Hollowick Iverstone Jessamy Kestonby Larkmoor Mossgarth Nethercote Orlowick Pendrith Quarley Rushmere Selworth Tamblyn Ulverby Varnley Wetherden Yarrowfield Zennor Ashcombe Brindlow Corvane Dunholt Elmsgrove Fenwold Glasmere Harlowe Inchbrook Jorvane Kilnsea Lowdham Merrivale Norbreck Ockendale Pallister Quenby Ravensden Sallowfield Thirlby Underley Vexley Wrenbury Yewdale Ardmillan Blackthorn Caldbeck Daneswick Eastwold Faircroft Greywell Hartsop Ilderton Kellaway Lanyon Marlpit Nutbourne Oxenhope Penwarne Rookhope Stanwick Tresillian Wolsingham".split(
    " ",
  );
const NAME_B = {
  Logistics: ["Logistics", "Freight", "Haulage"],
  Software: ["Software", "Systems", "Labs", "Cloud"],
  Payments: ["Payments", "Pay", "Banking"],
  Insurance: ["Insurance", "Assurance"],
  Retail: ["Retail", "Stores", "Commerce"],
  Healthcare: ["Health", "Care", "Medical"],
  Robotics: ["Robotics", "Automation"],
  Media: ["Media", "Studios", "Broadcasting"],
  Energy: ["Energy", "Power", "Utilities"],
  Food: ["Foods", "Brewing", "Dairies"],
  Travel: ["Travel", "Rail", "Air"],
  Games: ["Games", "Interactive"],
};
const TEAMS =
  "Data Platform,Platform,Engineering,Analytics,Finance Systems,Growth,Product,Risk,Operations,Machine Learning,Security,Customer Data,Integrations,Reporting,Billing".split(
    ",",
  );
const TITLES = {
  owner: [
    "Head of Engineering",
    "CTO",
    "VP Engineering",
    "Head of Data",
    "Director of Platform",
  ],
  admin: [
    "Engineering Manager",
    "Staff Engineer",
    "Data Engineering Lead",
    "Platform Lead",
  ],
  member: [
    "Data Engineer",
    "Software Engineer",
    "Analytics Engineer",
    "Senior Engineer",
    "Site Reliability Engineer",
  ],
  viewer: ["Analyst", "Product Manager", "Finance Analyst", "Support Engineer"],
};

const taken = new Set(NAMED.map((a) => a.name));
const takenIds = new Set(NAMED.map((a) => a.id));

function randomAccount() {
  const sector = r.pick(Object.keys(NAME_B));
  let name;
  do name = `${r.pick(NAME_A)} ${r.pick(NAME_B[sector])}`;
  while (taken.has(name));
  taken.add(name);
  let id;
  do id = `ACC-${r.int(10100, 11900)}`;
  while (takenIds.has(id));
  takenIds.add(id);
  const segment = r.weighted({ smb: 5, mid_market: 3, enterprise: 1 });
  const plan =
    segment === "smb"
      ? r.weighted({ "STARTER-500": 3, "GROWTH-2K": 3, "GROWTH-5K": 1 })
      : segment === "mid_market"
        ? r.weighted({ "GROWTH-2K": 1, "GROWTH-5K": 3, "SCALE-10K": 2 })
        : r.weighted({
            "SCALE-10K": 1,
            "SCALE-25K": 2,
            "SCALE-50K": 1,
            "ENT-100K": 1,
          });
  const ae = r.pick(AES);
  const csm = segment === "smb" ? null : r.pick(CSMS);
  const created = addDays("2022-01-10", r.int(0, 1400));
  const teamCount =
    segment === "smb"
      ? r.int(1, 2)
      : segment === "mid_market"
        ? r.int(2, 5)
        : r.int(3, 7);
  const teams = r.shuffle(TEAMS).slice(0, teamCount);
  const count =
    segment === "smb"
      ? r.int(2, 6)
      : segment === "mid_market"
        ? r.int(5, 14)
        : r.int(10, 26);
  return {
    id,
    name,
    domain: `${slug(name)}.example`,
    segment,
    industry: sector,
    region: r.weighted({ "us-east": 4, "us-west": 2, "eu-west": 4, apac: 1 }),
    plan,
    ae: ae.email,
    csm: csm?.email ?? null,
    created,
    contract: false,
    primary: null,
    people: [],
    fill: { count, teams, activeShare: r.between(0.2, 0.75) },
    random: true,
  };
}

const accounts = [...NAMED];
while (accounts.length < 168) accounts.push(randomAccount());

// A few have left, and a few are still in trial: real books have both.
const randoms = accounts.filter((a) => a.random);
for (const a of randoms.slice(0, 11)) a.status = "churned";
for (const a of randoms.slice(11, 17)) {
  a.status = "trial";
  a.plan = "STARTER-500";
}
for (const a of accounts) a.status ??= "active";
const live = (a) => a.status !== "churned";

// Near misses: hot on usage, but something else is missing.
const hotCandidates = randoms.filter(
  (a) => a.status === "active" && a.segment !== "smb",
);
const hot = {
  twoTeams: hotCandidates.slice(0, 5),
  quietAdmins: hotCandidates.slice(5, 8),
  threeWeeks: hotCandidates.slice(8, 15),
};
for (const a of hot.twoTeams) {
  a.pct6 = Array.from({ length: 6 }, () => r.int(86, 104));
  a.fill.teams = a.fill.teams.slice(0, 2);
}
for (const a of hot.quietAdmins) {
  a.pct6 = Array.from({ length: 6 }, () => r.int(85, 99));
  a.fill.activeShare = 0.7;
  a.fill.adminsQuiet = true;
  while (a.fill.teams.length < 3) a.fill.teams.push(r.pick(TEAMS));
  a.fill.teams = [...new Set(a.fill.teams)];
}
for (const a of hot.threeWeeks) {
  const over = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3);
  a.pct6 = Array.from({ length: 6 }, (_, i) =>
    over.includes(i) ? r.int(86, 98) : r.int(68, 84),
  );
}

// ---------------------------------------------------------------- Usage

const usageWeekly = [];
const rollups = [];
const usageByAccount = {};

for (const a of accounts) {
  if (!live(a)) continue;
  // A ramp's allowance is its period's, which the whole report window sits in.
  const allowance = Math.round(
    (committedIn(a.id, weekStarts[0], PLAN[a.plan]) * 12) / 52,
  );
  if (
    committedIn(a.id, weekStarts.at(-1), PLAN[a.plan]) !==
    committedIn(a.id, weekStarts[0], PLAN[a.plan])
  )
    throw new Error(`${a.name}'s commit changes inside the report's weeks`);
  const six =
    a.pct6 ??
    (() => {
      const base = r.between(12, 74);
      return Array.from({ length: 6 }, () =>
        Math.min(83.5, Math.max(1, base + r.between(-8, 8))),
      );
    })();
  const startPct = a.pctStart ?? Math.max(2, six[0] * r.between(0.55, 1.2));
  const pct13 = a.pct13 ?? startPct + (six[0] - startPct) * 0.55;
  const series = [];
  // Twenty weeks up to the last six: from the start, through pct13 at twelve
  // weeks before the last week (index 13 of 26), to the first of the six.
  for (let i = 0; i < 20; i++) {
    const base =
      i <= 13
        ? startPct + ((pct13 - startPct) * i) / 13
        : pct13 + ((six[0] - pct13) * (i - 13)) / 7;
    const wobble = i === 13 ? 0 : r.between(-2.5, 2.5);
    series.push(Math.max(1, base + wobble));
  }
  series.push(...six);
  const rows = series.map((pct, i) => {
    const gb = round1((pct / 100) * allowance);
    return {
      account_id: a.id,
      week_start: weekStarts[i],
      gb_processed: gb,
      weekly_allowance_gb: allowance,
      pct_of_allowance: round1((gb / allowance) * 100),
      overage_gb: round1(Math.max(0, gb - allowance)),
      active_pipelines: Math.max(
        1,
        Math.round((pct / 100) * r.int(3, PLAN[a.plan].pipeline_limit / 2)),
      ),
    };
  });
  usageWeekly.push(...rows);
  usageByAccount[a.id] = rows;
  const last6 = rows.slice(-6);
  rollups.push({
    account_id: a.id,
    as_of_week: LAST_WEEK,
    last_week_gb: rows.at(-1).gb_processed,
    last_week_pct_of_allowance: rows.at(-1).pct_of_allowance,
    weeks_over_85pct_of_last_6: last6.filter((w) => w.pct_of_allowance >= 85)
      .length,
    avg_pct_last_6_weeks: round1(
      last6.reduce((n, w) => n + w.pct_of_allowance, 0) / 6,
    ),
    growth_12w_pct: round1(
      (rows.at(-1).gb_processed / rows.at(-13).gb_processed - 1) * 100,
    ),
    overage_gb_last_6_weeks: round1(
      last6.reduce((n, w) => n + w.overage_gb, 0),
    ),
  });
}
// RevOps' Monday ranking, as the playbook's section 1 defines it: usage alone.
for (const row of rollups)
  row.pqa_score = round1(
    0.4 * Math.min(row.last_week_pct_of_allowance, 150) +
      0.3 * Math.min(Math.max(row.growth_12w_pct, 0), 200) +
      5 * row.weeks_over_85pct_of_last_6,
  );
[...rollups]
  .sort(
    (a, b) =>
      b.pqa_score - a.pqa_score || a.account_id.localeCompare(b.account_id),
  )
  .forEach((row, i) => (row.pqa_rank = i + 1));

// ---------------------------------------------------------------- People

const workspaces = [];
const seats = [];
const posthogPersons = [];
const dailyEvents = [];
const groups = [];
const EVENTS = {
  pipeline_viewed: 8,
  dashboard_viewed: 6,
  $pageview: 7,
  schema_edited: 2,
  pipeline_deployed: 2,
  alert_configured: 1,
  connector_added: 1,
  usage_page_viewed: 2,
  billing_page_viewed: 1,
  api_request: 3,
};
const isWeekend = (d) =>
  [0, 6].includes(new Date(`${d}T00:00:00Z`).getUTCDay());

function personName(usedEmails, domain) {
  for (;;) {
    const first = r.pick(FIRST),
      last = r.pick(LAST),
      email = `${first}.${last}@${domain}`.toLowerCase();
    if (!usedEmails.has(email)) {
      usedEmails.add(email);
      return { name: `${first} ${last}`, email };
    }
  }
}

for (const a of accounts) {
  // Workspaces: one per team.
  const namedTeams = a.people.map((p) => p.team);
  const teamList = [...new Set([...namedTeams, ...a.fill.teams])];
  const wsByTeam = {};
  for (const team of teamList) {
    const id = `ws_${token(10)}`;
    wsByTeam[team] = id;
    workspaces.push({
      workspace_id: id,
      account_id: a.id,
      name: `${a.name.split(" ")[0]} ${team}`,
      team,
      status: live(a) ? "active" : "archived",
      created_at: at(addDays(a.created, r.int(0, 300))),
    });
  }

  const used = new Set();
  const people = a.people.map((p) => {
    const email =
      p.email ?? `${p.name.toLowerCase().replace(/ /g, ".")}@${a.domain}`;
    used.add(email);
    return { ...p, email, named: true };
  });

  const fillTeams = a.fill.teams;
  const activeTeams = fillTeams;
  for (let i = 0; i < a.fill.count; i++) {
    const { name, email } = personName(used, a.domain);
    const team = a.fill.teamsAlwaysSeated
      ? fillTeams[i % fillTeams.length]
      : r.pick(fillTeams);
    const hasOwner = people.some((p) => p.role === "owner");
    const role = !hasOwner
      ? "owner"
      : people.filter((p) => p.role === "admin").length < 1 && i < 3
        ? "admin"
        : r.weighted({ member: 7, viewer: 2, admin: 1 });
    const active =
      live(a) && a.status !== "trial"
        ? r.bool(a.fill.activeShare)
        : a.status === "trial" && r.bool(0.5);
    people.push({
      name,
      email,
      title: r.pick(TITLES[role]),
      role,
      team,
      rate: active
        ? a.fill.busy
          ? r.between(0.45, 0.9)
          : r.between(0.08, 0.5)
        : 0,
      lastSeen: active
        ? null
        : live(a) && r.bool(0.6)
          ? addDays(FROM_28D, -r.int(2, 160))
          : null,
    });
  }

  // Every team gets someone active, when the account's activity should show
  // across its teams (not Cadwick, whose seats are on paper).
  if (live(a) && a.status === "active" && a.fill.activeShare > 0 && a.pct6) {
    for (const team of activeTeams) {
      const inTeam = people.filter((p) => p.team === team);
      if (inTeam.length && !inTeam.some((p) => p.rate > 0)) {
        inTeam[0].rate = r.between(0.1, 0.4);
        inTeam[0].lastSeen = null;
      }
    }
  }
  // An account with quiet admins: its owners and admins haven't been in for
  // over a fortnight, however busy everyone else is.
  if (a.fill.adminsQuiet)
    for (const p of people)
      if (p.role === "owner" || p.role === "admin") {
        p.rate = 0;
        p.quietUntil = addDays(FROM_14D, -r.int(1, 12));
      }

  a.primary ??= (people.find((p) => p.role === "owner") ?? people[0]).email;
  a.resolved = people;

  // Seats: one per person per workspace; some people sit in two. A seat is
  // given before its holder's first event in PostHog's window, and before the
  // day someone was last seen; a seat on an account that left is removed after
  // it was given, and both of a person's seats go together. Each draw is still
  // one draw, in the same order, so the seed's sequence holds.
  for (const p of people) {
    const home = wsByTeam[p.team];
    const latest = p.assigned
      ? addDays(SCENARIO_DATE, -1)
      : [LATEST_SEAT, p.lastSeen, p.lastActive].filter(Boolean).sort()[0];
    const assigned =
      p.assigned ??
      addDays(
        a.created,
        r.int(1, Math.max(1, Math.min(500, daysBetween(a.created, latest)))),
      );
    p.seatAssigned = assigned;
    const back = Math.min(300, daysBetween(assigned, SCENARIO_DATE) - 1);
    const seat = {
      seat_id: `seat_${token(10)}`,
      account_id: a.id,
      workspace_id: home,
      email: p.email,
      full_name: p.name,
      title: p.title,
      role: p.role,
      assigned_at: at(assigned),
      removed_at: !live(a)
        ? at(addDays(SCENARIO_DATE, -r.int(Math.min(40, back), back)))
        : null,
    };
    seats.push(seat);
    const others = Object.values(wsByTeam).filter((w) => w !== home);
    const room = Math.max(
      0,
      Math.min(
        90,
        daysBetween(assigned, latest),
        seat.removed_at ? daysBetween(assigned, seat.removed_at) : 90,
      ),
    );
    if (others.length && r.bool(0.18))
      seats.push({
        seat_id: `seat_${token(10)}`,
        account_id: a.id,
        workspace_id: r.pick(others),
        email: p.email,
        full_name: p.name,
        title: p.title,
        role: p.role === "owner" ? "admin" : p.role,
        assigned_at: at(addDays(assigned, r.int(Math.min(1, room), room))),
        removed_at: seat.removed_at,
      });
  }

  if (!live(a)) continue;

  // PostHog: a person per seat holder, and what each did by day.
  const seen = {};
  for (const p of people) {
    const personId = uuid();
    p.personId = personId;
    const days = [];
    if (p.rate > 0)
      for (const d of eventDays) {
        const pr = isWeekend(d) ? p.rate * 0.12 : p.rate;
        if (r.bool(pr)) days.push(d);
      }
    // Keep the people the documents name to the days they were last active,
    // and make sure anyone meant to be active did something in the window.
    let active = days;
    if (p.lastActive) {
      active = days.filter((d) => d <= p.lastActive);
      if (!active.includes(p.lastActive)) active.push(p.lastActive);
    } else if (p.rate > 0 && !days.some((d) => d >= FROM_28D)) {
      active = [...days, addDays(SCENARIO_DATE, -r.int(1, 27))];
    }
    if (p.quietUntil)
      active = eventDays.filter((d) => d <= p.quietUntil && r.bool(0.3));
    if (p.assigned) active = active.filter((d) => d >= p.assigned);
    if (p.nightly) active = [...eventDays];
    active = [...new Set(active)].sort();
    for (const d of active) {
      if (p.nightly) {
        // A job under a person's key, every night, and nothing a person does.
        dailyEvents.push({
          day: d,
          event: "api_request",
          person_id: personId,
          events: r.int(380, 910),
        });
        continue;
      }
      const n = a.fill.busy ? r.int(2, 5) : r.int(1, 3);
      const picked = new Set();
      for (let i = 0; i < n; i++) picked.add(r.weighted(EVENTS));
      for (const event of picked)
        dailyEvents.push({
          day: d,
          event,
          person_id: personId,
          events: a.fill.busy ? r.int(12, 80) : r.int(1, 30),
        });
    }
    if (p.buying) {
      dailyEvents.push({
        day: "2026-10-26",
        event: "billing_page_viewed",
        person_id: personId,
        events: 4,
      });
      if (!active.includes("2026-10-26"))
        active = [...active, "2026-10-26"].sort();
    }
    p.activeDays = active;
    const lastSeen = active.at(-1) ?? p.lastSeen ?? null;
    if (lastSeen) seen[p.email] = lastSeen;
    const shownEmail =
      p.mixedCaseEmail || r.bool(0.07)
        ? p.email.replace(/(^|\.)([a-z])/g, (_, s, c) => s + c.toUpperCase())
        : p.email;
    posthogPersons.push({
      person_id: personId,
      // PostHog makes a person at their first event: within a fortnight of
      // their seat, and never after the first or last day it saw them.
      created_at: at(
        p.assigned ??
          addDays(
            p.seatAssigned,
            r.int(
              0,
              Math.max(
                0,
                Math.min(
                  14,
                  daysBetween(
                    p.seatAssigned,
                    [active[0], lastSeen, addDays(SCENARIO_DATE, -1)]
                      .filter(Boolean)
                      .sort()[0],
                  ),
                ),
              ),
            ),
          ),
      ),
      is_identified: true,
      email: shownEmail,
      name: p.name,
      properties: {
        email: shownEmail,
        name: p.name,
        account_id: a.id,
        team: p.team,
        app_role: p.role,
        last_seen_on: lastSeen,
      },
    });
  }

  // The account's PostHog group: the numbers a nightly job sets on it.
  const in28 = people.filter((p) => p.activeDays.some((d) => d >= FROM_28D));
  const adminsIn14 = people.filter(
    (p) =>
      (p.role === "owner" || p.role === "admin") &&
      p.activeDays.some((d) => d >= FROM_14D),
  );
  const lastAdminSeen = people
    .filter((p) => p.role === "owner" || p.role === "admin")
    .flatMap((p) => p.activeDays)
    .sort()
    .at(-1);
  groups.push({
    group_type: "account",
    group_key: a.id,
    name: a.name,
    created_at: at(a.created),
    properties: {
      name: a.name,
      plan_code: a.plan,
      active_users_28d: in28.length,
      active_teams_28d: new Set(in28.map((p) => p.team)).size,
      admins_active_14d: adminsIn14.length,
      last_admin_seen_on: lastAdminSeen ?? null,
    },
  });
}
dailyEvents.sort(
  (a, b) =>
    a.day.localeCompare(b.day) ||
    a.person_id.localeCompare(b.person_id) ||
    a.event.localeCompare(b.event),
);

// ---------------------------------------------------------------- Stripe

const customers = [];
const subscriptions = [];
const invoices = [];
const lineItems = [];
const RATES = Object.fromEntries(
  ORDER_FORMS.filter((f) => f.facts.unit).map((f) => [
    f.id,
    { unit: Number(f.facts.unit), overage: Number(f.facts.overage) },
  ]),
);
const CAPS = Object.fromEntries(
  ORDER_FORMS.filter((f) => f.facts.cap).map((f) => [
    f.id,
    Number(f.facts.cap.replace(/,/g, "")),
  ]),
);
const months = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(Date.UTC(2025, 10 + i, 1));
  return d.toISOString().slice(0, 10);
});
const nextMonth = (first) => {
  const d = new Date(`${first}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString().slice(0, 10);
};

// Noise in collections: a few accounts a few days late, none of them hot.
const lateNoise = new Set(
  randoms
    .filter((a) => a.status === "active" && !a.pct6)
    .slice(0, 5)
    .map((a) => a.id),
);

for (const a of accounts) {
  const signedUp = at(a.created);
  const customerId = `cus_${token(14)}`;
  a.stripeCustomer = customerId;
  const onForm = ORDER_FORMS.some((f) => f.id === a.id);
  const pastDue = a.id === "ACC-10754" || lateNoise.has(a.id);
  customers.push({
    customer_id: customerId,
    name: a.name,
    email: `billing@${a.domain}`,
    created: signedUp,
    currency: "usd",
    delinquent: pastDue,
    balance: 0,
    invoice_prefix: token(8).toUpperCase(),
    livemode: true,
    tax_exempt: "none",
    metadata: { kelpwire_account_id: a.id },
  });
  const subscriptionId = `sub_${token(14)}`;
  const status =
    a.status === "churned"
      ? "canceled"
      : a.status === "trial"
        ? "trialing"
        : pastDue
          ? "past_due"
          : "active";
  const canceledOn =
    status === "canceled" ? addDays(SCENARIO_DATE, -r.int(40, 280)) : null;
  const method =
    onForm || a.segment !== "smb" ? "send_invoice" : "charge_automatically";
  const plan = PLAN[a.plan];
  const rates = RATES[a.id] ?? {
    unit: plan.list_usd_per_gb,
    overage: plan.overage_usd_per_gb,
  };
  let latestInvoice = null;
  let seq = 1;
  if (status !== "trialing")
    for (const month of months) {
      const issued = nextMonth(month);
      if (issued <= a.created) continue;
      if (canceledOn && issued > canceledOn) break;
      const invoiceId = `in_${token(16)}`;
      // Overage is billed on the calendar month: each week's volume spread
      // over its seven days, against the month's included volume.
      let monthGb = 0;
      for (const w of usageByAccount[a.id] ?? [])
        for (let d = 0; d < 7; d++) {
          const date = addDays(w.week_start, d);
          if (date >= month && date < issued) monthGb += w.gb_processed / 7;
        }
      const committedGb = committedIn(a.id, month, plan);
      const overageGb = round1(Math.max(0, monthGb - committedGb));
      const cap = CAPS[a.id];
      const commitCents = cap
        ? Math.round((cap * 100) / 12)
        : Math.round(committedGb * rates.unit * 100);
      const overageCents = cap
        ? 0
        : Math.round(overageGb * rates.overage * 100);
      const total = commitCents + overageCents;
      const due = addDays(issued, 30);
      // The latest invoice (issued 1 November) is open and not yet due on
      // send_invoice accounts. Pellbrook's July and August invoices are far
      // past due; the noise accounts' September invoice is a few days late.
      const pellbrookLate =
        a.id === "ACC-10754" &&
        (issued === "2026-08-01" || issued === "2026-09-01");
      const noiseLate = lateNoise.has(a.id) && issued === "2026-10-01";
      const stillOpen =
        (method === "send_invoice" && issued === "2026-11-01") ||
        pellbrookLate ||
        noiseLate;
      invoices.push({
        invoice_id: invoiceId,
        customer_id: customerId,
        subscription_id: subscriptionId,
        number: `${customers.at(-1).invoice_prefix}-${String(seq++).padStart(4, "0")}`,
        status: stillOpen ? "open" : "paid",
        paid: !stillOpen,
        collection_method: method,
        billing_reason: "subscription_cycle",
        amount_due: total,
        amount_paid: stillOpen ? 0 : total,
        amount_remaining: stillOpen ? total : 0,
        currency: "usd",
        created: at(issued, 3, 0),
        period_start: at(month, 0, 0),
        period_end: at(issued, 0, 0),
        due_date: method === "send_invoice" ? at(due, 0, 0) : null,
        attempt_count: method === "send_invoice" ? 0 : 1,
        charge_id:
          stillOpen || method === "send_invoice" ? null : `ch_${token(16)}`,
        payment_intent_id: stillOpen ? null : `pi_${token(16)}`,
      });
      latestInvoice = invoiceId;
      lineItems.push({
        line_item_id: `il_${token(16)}`,
        invoice_id: invoiceId,
        subscription_id: subscriptionId,
        description: cap
          ? `Fixed annual fee, monthly instalment (${plan.plan_name})`
          : `Committed volume: ${committedGb.toLocaleString("en-US")} GB (${plan.plan_name})`,
        amount: commitCents,
        currency: "usd",
        quantity: committedGb,
        type: "subscription",
        proration: false,
        period: { start: at(month, 0, 0), end: at(issued, 0, 0) },
      });
      if (overageCents > 0)
        lineItems.push({
          line_item_id: `il_${token(16)}`,
          invoice_id: invoiceId,
          subscription_id: subscriptionId,
          description: `Overage: ${overageGb.toLocaleString("en-US")} GB at $${rates.overage.toFixed(2)} per GB`,
          amount: overageCents,
          currency: "usd",
          quantity: Math.round(overageGb),
          type: "invoiceitem",
          proration: false,
          period: { start: at(month, 0, 0), end: at(issued, 0, 0) },
        });
    }
  subscriptions.push({
    subscription_id: subscriptionId,
    customer_id: customerId,
    status,
    collection_method: method,
    currency: "usd",
    created: signedUp,
    start_date: signedUp,
    current_period_start: at("2026-11-01", 0, 0),
    current_period_end: at("2026-12-01", 0, 0),
    cancel_at_period_end: false,
    canceled_at: canceledOn ? at(canceledOn) : null,
    ended_at: canceledOn ? at(canceledOn) : null,
    days_until_due: method === "send_invoice" ? 30 : null,
    invoice_id: latestInvoice,
    livemode: true,
    metadata: { plan_code: a.plan, kelpwire_account_id: a.id },
  });
}

// ---------------------------------------------------------------- Linear

const linearTeams = [
  ["INC", "Incidents", "Customer-affecting incidents, by severity."],
  [
    "SUP",
    "Support Escalations",
    "Escalations from support that need engineering.",
  ],
  ["PLAT", "Platform", "Control plane and infrastructure."],
  ["CONN", "Connectors", "Source and destination connectors."],
  ["BILL", "Metering and Billing", "Usage metering and invoicing."],
].map(([key, name, description]) => ({
  team_id: uuid(),
  key,
  name,
  description,
  timezone: "Etc/UTC",
  created_at: at("2022-02-01"),
  updated_at: at("2026-06-01"),
  archived_at: null,
  parent_id: null,
}));
const linearUsers =
  "Alma Rask,Bertrand Osei,Chidi Lund,Daria Volkov,Eero Salo,Fatima Zaidi,Gus Marlowe,Hye-jin Park,Ibrahim Toure,Jess Rowan,Kofi Mensah,Lotte Weber"
    .split(",")
    .map((name, i) => ({
      user_id: uuid(),
      name,
      display_name: name.split(" ")[0].toLowerCase(),
      email: `${name
        .toLowerCase()
        .replace(/[^a-z ]/g, "")
        .replace(/ /g, ".")}@kelpwire.example`,
      active: true,
      admin: i < 2,
      guest: false,
      title: i < 3 ? "Engineering Manager" : "Software Engineer",
      timezone: "Etc/UTC",
      created_at: at("2022-03-01"),
      updated_at: at("2026-05-01"),
      archived_at: null,
    }));
const STATES = [
  ["Triage", "triage"],
  ["Backlog", "backlog"],
  ["Todo", "unstarted"],
  ["In Progress", "started"],
  ["In Review", "started"],
  ["Done", "completed"],
  ["Canceled", "canceled"],
];
const workflowStates = linearTeams.flatMap((t) =>
  STATES.map(([name, type], i) => ({
    workflow_state_id: uuid(),
    name,
    type,
    position: i + 1,
    color: r.pick(["#95a2b3", "#f2c94c", "#5e6ad2", "#4cb782", "#eb5757"]),
    description: null,
    created_at: at("2022-02-01"),
    updated_at: at("2024-01-15"),
    archived_at: null,
    team_id: t.team_id,
  })),
);
const stateOf = (team, name) =>
  workflowStates.find((s) => s.team_id === team.team_id && s.name === name);
const LABELS =
  "sev-1,sev-2,sev-3,customer-reported,regression,postmortem,connector:postgres,connector:mysql,connector:kafka,destination:snowflake,destination:bigquery,metering,control-plane,tech-debt".split(
    ",",
  );
const issueLabels = LABELS.map((name) => ({
  label_id: uuid(),
  name,
  color: r.pick(["#eb5757", "#f2994a", "#5e6ad2", "#26b5ce", "#95a2b3"]),
  description: null,
  is_group: false,
  created_at: at("2022-04-01"),
  updated_at: at("2025-01-10"),
  archived_at: null,
  team_id: null,
  parent_id: null,
  creator_id: linearUsers[0].user_id,
}));
const label = (name) => issueLabels.find((l) => l.name === name).label_id;
const SUBJECTS = {
  INC: [
    "Consumer lag on {r} ingest",
    "Replication slot invalidated",
    "Destination writes failing with 503s",
    "Control plane API latency over SLO",
    "Duplicate events after failover",
    "Schema registry timeouts",
    "Delayed metering rollups",
    "Pipeline deploys stuck in pending",
    "Dropped heartbeat on {r} workers",
    "Snowflake stage credential rotation failed",
  ],
  SUP: [
    "Customer can't pause a pipeline during maintenance",
    "Backfill stalled at 80%",
    "Column type change broke destination",
    "Lag dashboard disagrees with destination",
    "SCIM group sync missing users",
    "Alert fatigue from schema change alerts",
    "Export of metering records incomplete",
    "Webhook destination retrying forever",
    "Connector password rotation fails silently",
  ],
  PLAT: [
    "Upgrade worker fleet in {r}",
    "Reduce control plane cold starts",
    "Move secrets to the new vault",
    "Terraform drift in {r}",
    "Autoscale workers by lag",
    "Rate limit noisy tenant at the gateway",
  ],
  CONN: [
    "MySQL 8.4 binlog format support",
    "Postgres logical decoding on read replica",
    "Kafka header passthrough",
    "BigQuery streaming write API migration",
    "Snowflake Iceberg destination",
    "SQL Server CDC beta feedback",
  ],
  BILL: [
    "Overage line rounds differently from export",
    "Weekly allowance wrong after plan change",
    "Rollup job runs late on the first of the month",
    "Credit note flow for service credits",
    "Metering replay double counts on retry",
  ],
};
const counters = { INC: 1180, SUP: 620, PLAT: 2040, CONN: 880, BILL: 310 };
const reserved = new Set(["INC-1377", "INC-1482", "INC-1490"]);
const issues = [];
const accountIssueLinks = [];
const linkable = accounts.filter(live);

function addIssue(team, spec) {
  const state = stateOf(team, spec.state);
  issues.push({
    issue_id: uuid(),
    identifier: spec.identifier,
    number: Number(spec.identifier.split("-")[1]),
    title: spec.title,
    description: spec.description ?? null,
    priority: spec.priority,
    estimate: spec.estimate ?? null,
    url: `https://linear.example/kelpwire/issue/${spec.identifier}`,
    due_date: spec.due ?? null,
    label_ids: spec.labels ?? [],
    // Within a day the order holds: created, started, finished, updated.
    created_at: at(spec.created, 8),
    updated_at: at(spec.updated ?? spec.created, 17),
    started_at: spec.started ? at(spec.started, 10) : null,
    completed_at: spec.completed ? at(spec.completed, 16) : null,
    canceled_at: spec.canceled ? at(spec.canceled, 16) : null,
    archived_at: null,
    team_id: team.team_id,
    workflow_state_id: state.workflow_state_id,
    assignee_id: r.pick(linearUsers).user_id,
    creator_id: r.pick(linearUsers).user_id,
    project_id: null,
    cycle_id: null,
    parent_id: null,
  });
}

for (const team of linearTeams) {
  const howMany = { INC: 260, SUP: 300, PLAT: 170, CONN: 130, BILL: 60 }[
    team.key
  ];
  for (let i = 0; i < howMany; i++) {
    let identifier;
    do identifier = `${team.key}-${counters[team.key]++}`;
    while (reserved.has(identifier));
    const created = addDays(SCENARIO_DATE, -r.int(1, 365));
    const age = Math.round(
      (new Date(`${SCENARIO_DATE}T00:00:00Z`) -
        new Date(`${created}T00:00:00Z`)) /
        86_400_000,
    );
    const closedShare = age > 45 ? 0.95 : age > 14 ? 0.7 : 0.35;
    const closed = r.bool(closedShare);
    const canceled = closed && r.bool(0.08);
    const sev = team.key === "INC" ? r.weighted({ 1: 1, 2: 3, 3: 6 }) : null;
    // Random Urgent issues are always closed: an open SEV-1 is a real event,
    // and this book has one that matters, plus one on a quiet account below.
    const priority = sev ? Number(sev) : r.weighted({ 2: 2, 3: 5, 4: 3 }) * 1;
    const finished = closed
      ? addDays(created, Math.min(age - 1, r.int(0, priority === 1 ? 3 : 25)))
      : null;
    const open = !closed;
    addIssue(team, {
      identifier,
      title: `${sev ? `[SEV-${sev}] ` : ""}${r.pick(SUBJECTS[team.key]).replace("{r}", r.pick(["us-east", "eu-west", "apac"]))}`,
      priority: open && priority === 1 ? 2 : priority,
      state: canceled
        ? "Canceled"
        : closed
          ? "Done"
          : r.pick(["Triage", "Backlog", "Todo", "In Progress", "In Review"]),
      labels: [
        ...(sev ? [label(`sev-${open && priority === 1 ? 2 : sev}`)] : []),
        ...(team.key === "SUP" || r.bool(0.2)
          ? [label("customer-reported")]
          : []),
        ...(r.bool(0.1) ? [label(r.pick(LABELS.slice(4)))] : []),
      ],
      estimate: r.pick([null, 1, 2, 3, 5, 8]),
      created,
      updated: finished ?? addDays(created, r.int(0, Math.max(0, age - 1))),
      started: closed && !canceled ? created : null,
      completed: closed && !canceled ? finished : null,
      canceled: canceled ? finished : null,
    });
    if ((team.key === "INC" || team.key === "SUP") && r.bool(0.72)) {
      const hits = team.key === "INC" ? r.int(1, 4) : 1;
      for (const a of r.shuffle(linkable).slice(0, hits)) {
        // Keep the story's accounts clear of invented incidents.
        if (["ACC-11560", "ACC-11203", "ACC-10988"].includes(a.id) && open)
          continue;
        if (priority === 1 && open) continue;
        accountIssueLinks.push({
          account_id: a.id,
          linear_identifier: identifier,
          relation:
            team.key === "INC" ? "incident_impact" : "customer_reported",
          linked_at: at(created),
          linked_by_email: r.pick(CSMS).email,
        });
      }
    }
  }
}

const inc = linearTeams[0];
const namedIssues = [
  {
    identifier: "INC-1482",
    title:
      "[SEV-1] Vellacott: replication slot invalidated, order events missing downstream",
    description:
      "A failover on Vellacott's primary invalidated the replication slot for the orders pipeline. About nine hours of order events never reached their warehouse. Resnapshot in progress, reconciliation with the customer ongoing. Customer's CTO on the bridge.",
    priority: 1,
    state: "In Progress",
    labels: [
      label("sev-1"),
      label("customer-reported"),
      label("connector:postgres"),
    ],
    created: "2026-10-29",
    started: "2026-10-29",
    updated: "2026-11-01",
    account: "ACC-11560",
    relation: "incident_impact",
  },
  {
    identifier: "INC-1377",
    title: "[SEV-1] Quillhaven: claims pipeline lag after WAL disk filled",
    description:
      "Replication slot ran out of disk on the customer's primary and the connector retried until invalidated. Three hours of lag on claims. Earlier warning threshold shipped on 16 September. Post-incident review done with the customer.",
    priority: 1,
    state: "Done",
    labels: [label("sev-1"), label("postmortem"), label("connector:postgres")],
    created: "2026-09-14",
    started: "2026-09-14",
    completed: "2026-09-18",
    updated: "2026-09-18",
    account: "ACC-11203",
    relation: "incident_impact",
  },
  {
    identifier: "INC-1490",
    title: "[SEV-2] Tallowbrook: intermittent schema registry timeouts",
    description:
      "Schema registry calls time out intermittently under load on eu-west. No data loss, retries clear within minutes. Fix scheduled for the next release.",
    priority: 2,
    state: "In Review",
    labels: [label("sev-2"), label("customer-reported")],
    created: "2026-10-22",
    started: "2026-10-23",
    updated: "2026-10-30",
    account: "ACC-10988",
    relation: "customer_reported",
  },
];
for (const i of namedIssues) {
  addIssue(inc, i);
  accountIssueLinks.push({
    account_id: i.account,
    linear_identifier: i.identifier,
    relation: i.relation,
    linked_at: at(i.created),
    linked_by_email:
      i.account === "ACC-10988"
        ? "hannah.brandt@kelpwire.example"
        : "sunil.menon@kelpwire.example",
  });
}
// An open Urgent on an account nobody would be calling anyway, for realism.
const quiet = randoms.find((a) => a.status === "active" && !a.pct6);
addIssue(inc, {
  identifier: "INC-1491",
  title: "[SEV-1] Destination writes failing after credential rotation",
  description:
    "Customer rotated warehouse credentials without updating the connection; all pipelines failing. Working with them.",
  priority: 1,
  state: "In Progress",
  labels: [label("sev-1"), label("customer-reported")],
  created: "2026-10-31",
  started: "2026-10-31",
  updated: "2026-11-01",
});
accountIssueLinks.push({
  account_id: quiet.id,
  linear_identifier: "INC-1491",
  relation: "incident_impact",
  linked_at: at("2026-10-31"),
  linked_by_email: "sunil.menon@kelpwire.example",
});
// Linear numbers a team's issues in the order they were made. The issues above
// were drawn with any number, so number each team's again by created_at, the
// Incidents team's from where Vellacott's SEV-1 is INC-1482, as the documents
// call it, and carry the new numbers into the links.
const renumbered = new Map();
for (const team of linearTeams) {
  const own = issues
    .map((issue, i) => ({ issue, i }))
    .filter(({ issue }) => issue.team_id === team.team_id)
    .sort(
      (a, b) =>
        a.issue.created_at.localeCompare(b.issue.created_at) || a.i - b.i,
    )
    .map(({ issue }) => issue);
  const pinned = own.findIndex((i) => i.identifier === "INC-1482");
  let next = pinned >= 0 ? 1482 - pinned : counters[team.key] - own.length;
  for (const issue of own) {
    const identifier = `${team.key}-${next}`;
    renumbered.set(issue.identifier, identifier);
    Object.assign(issue, {
      identifier,
      number: next++,
      url: `https://linear.example/kelpwire/issue/${identifier}`,
    });
  }
}
for (const l of accountIssueLinks)
  l.linear_identifier = renumbered.get(l.linear_identifier);
// The documents name two incidents by number: each must be its account's.
for (const [name, file] of [
  ["Vellacott", "customer-emails/Email 2026-10-30 Vellacott Retail Systems escalation.md"],
  ["Quillhaven", "salesforce-notes/Salesforce activity Quillhaven Health Data.md"],
]) {
  const sev1 = issues.find((i) => i.title.startsWith(`[SEV-1] ${name}:`));
  const text = readFileSync(join(HERE, "corpus", file), "utf8");
  if (!new RegExp(`\\b${sev1.identifier}\\b`).test(text))
    throw new Error(`${file} should name ${sev1.identifier}`);
}

// Links are unique per account and issue.
const uniqueLinks = [
  ...new Map(
    accountIssueLinks.map((l) => [`${l.account_id} ${l.linear_identifier}`, l]),
  ).values(),
]
  .sort((a, b) => a.linked_at.localeCompare(b.linked_at))
  .map((l, i) => ({ link_id: i + 1, ...l }));

// ---------------------------------------------------------------- Salesforce

// Report exports, as RevOps pulls them. Salesforce is what reps last typed, so it
// lags: the contact on file, the health, the next step and the forecast are all
// as they were the last time someone updated the record.
const sfId = (prefix) => `${prefix}${token(15)}`;
const STAGES = ["Qualification", "Discovery", "Proposal", "Negotiation"];
const sfUsers = [
  ...GTM_TEAM,
  ...[
    ["Marisol Vega", "Support Engineer", "EMEA"],
    ["Tobias Wren", "Support Engineer", "North America"],
    ["Keiko Aldana", "Support Engineer", "APAC"],
    ["Ravi Nair", "Support Lead", "Global"],
  ].map(([name, role, region]) => ({
    email: `${name.toLowerCase().replace(/ /g, ".")}@kelpwire.example`,
    name,
    role,
    region,
  })),
].map((u) => ({
  Id: sfId("005"),
  Name: u.name,
  Email: u.email,
  Title: u.role,
  Region__c: u.region,
  IsActive: true,
}));


const sfAccounts = [];
const sfContacts = [];
const sfContracts = [];
const sfOpportunities = [];

for (const a of accounts) {
  const crm = CRM[a.id] ?? {};
  const accountId = sfId("001");
  a.sfId = accountId;
  const type = {
    active: "Customer",
    trial: "Trial",
    churned: "Former customer",
  }[a.status];
  sfAccounts.push({
    Id: accountId,
    // Names as a sales tool lets people type them, on accounts nothing turns on.
    Name:
      a.random && r.bool(0.06)
        ? `${a.name} ${r.pick(["Ltd", "Inc", "(old)", "- HQ"])}`
        : a.name,
    Kelpwire_Account_ID__c: a.id,
    Type: type,
    Industry: a.industry,
    Segment__c: a.segment,
    Owner_Email__c: a.ae,
    CSM_Email__c: a.csm ?? "",
    Health__c:
      crm.health ??
      (a.status === "active"
        ? r.weighted({ Green: 6, Yellow: 3, Red: 1, "": 2 })
        : ""),
    Last_Activity_Date:
      crm.lastActivity ??
      (a.status === "churned"
        ? addDays(SCENARIO_DATE, -r.int(200, 500))
        : addDays(SCENARIO_DATE, -r.int(3, 180))),
    Next_Step__c: crm.nextStep ?? "",
  });

  // Contacts: who a rep once typed in, in whatever case. Never everyone.
  const people = (a.resolved ?? []).filter((p) => !p.notInCrm);
  const onFile = people
    .filter((p) => p.named || p.email === a.primary)
    .concat(
      r
        .shuffle(people.filter((p) => !p.named && p.email !== a.primary))
        .slice(0, r.int(0, 3)),
    );
  for (const p of onFile) {
    const email =
      !p.named && r.bool(0.08)
        ? p.email.replace(/(^|\.)([a-z])/g, (_, s, c) => s + c.toUpperCase())
        : p.email;
    sfContacts.push({
      Id: sfId("003"),
      AccountId: accountId,
      Name: p.name,
      Email: email,
      Title: p.title ?? "",
      Is_Primary__c: p.email === a.primary,
      Last_Activity_Date:
        crm.contactActivity?.[p.email] ??
        (r.bool(0.3) ? "" : addDays(SCENARIO_DATE, -r.int(10, 400))),
    });
  }

  // Contracts: the fields the CPQ tool carries. A cap, a ramp or a clause isn't
  // one of them: those stay in the order form.
  const form = ORDER_FORMS.find((f) => f.id === a.id)?.facts;
  const plan = PLAN[a.plan];
  if (form)
    sfContracts.push({
      Id: sfId("800"),
      AccountId: accountId,
      Order_Form_No__c: form.number,
      Start_Date: isoDate(form.effective),
      Term_Months__c: form.months,
      Renewal_Date__c: isoDate(form.renewal),
      Committed_GB_Month__c: Number(form.committed.replace(/,/g, "")),
      Unit_Rate__c: form.unit ? Number(form.unit) : "",
      Overage_Rate__c: form.overage ? Number(form.overage) : "",
      Notice_Days__c: form.notice,
      // Where someone typed over what the CPQ tool copied from the form.
      ...CONTRACT_EDITS[a.id],
    });
  else if (a.status === "active" && a.segment !== "smb" && r.bool(0.7)) {
    const months = r.pick([12, 12, 24, 36]);
    const start = addDays(
      SCENARIO_DATE,
      -r.int(20, Math.max(40, months * 30 - 130)),
    );
    const id = sfId("800"); // drawn first, as the row's first field always was
    // Order form numbers never repeat: a taken one moves to the next free.
    let n = r.int(300, 980);
    const number = () =>
      `KW-OF-${start.slice(0, 4)}-${String(n).padStart(4, "0")}`;
    while (sfContracts.some((c) => c.Order_Form_No__c === number())) n++;
    sfContracts.push({
      Id: id,
      AccountId: accountId,
      Order_Form_No__c: number(),
      Start_Date: start,
      Term_Months__c: months,
      Renewal_Date__c: addDays(start, months * 30),
      Committed_GB_Month__c: plan.monthly_included_gb,
      Unit_Rate__c:
        Math.round(plan.list_usd_per_gb * r.between(0.88, 1) * 100) / 100,
      Overage_Rate__c: plan.overage_usd_per_gb,
      Notice_Days__c: r.pick([30, 60, 60, 90]),
    });
  }

  // Opportunities: how it was won, and whatever a rep has open now.
  const won = PLAN[a.plan];
  if (a.status !== "trial")
    sfOpportunities.push({
      Id: sfId("006"),
      AccountId: accountId,
      Name: `${a.name} - New business`,
      Type: "New Business",
      StageName: "Closed Won",
      Amount: Math.round(
        won.monthly_included_gb *
          won.list_usd_per_gb *
          12 *
          r.between(0.4, 0.9),
      ),
      CloseDate: a.created,
      ForecastCategory: "Closed",
      Primary_Contact_Email__c: a.primary ?? "",
      Next_Step__c: "",
      LastModifiedDate: addDays(a.created, r.int(1, 30)),
    });
  for (const o of crm.opportunities ?? [])
    sfOpportunities.push({
      Id: sfId("006"),
      AccountId: accountId,
      Name: o.name,
      Type: o.type ?? "Expansion",
      StageName: o.stage,
      Amount: o.amount,
      CloseDate: o.close,
      ForecastCategory: o.forecast,
      Primary_Contact_Email__c: o.contact ?? a.primary ?? "",
      Next_Step__c: o.next ?? "",
      LastModifiedDate: o.modified,
    });
  if (!CRM[a.id] && a.status === "active" && r.bool(0.28)) {
    const open = r.bool(0.55);
    const id = sfId("006"); // drawn first, as the row's first field always was
    const what = r.pick([
      "Commit uplift",
      "Plan upgrade",
      "Add region",
      "Renewal",
      "Multi-year",
    ]);
    const stage = open
      ? r.pick(STAGES)
      : r.pick(["Closed Won", "Closed Lost", "Closed Lost"]);
    sfOpportunities.push({
      Id: id,
      AccountId: accountId,
      Name: `${a.name} - ${what}`,
      Type: what === "Renewal" ? "Renewal" : "Expansion",
      StageName: stage,
      Amount: r.bool(0.1)
        ? ""
        : Math.round(
            won.monthly_included_gb * won.list_usd_per_gb * r.between(1, 6),
          ),
      CloseDate: open
        ? addDays(SCENARIO_DATE, r.int(5, 120))
        : addDays(SCENARIO_DATE, -r.int(10, 300)),
      // Salesforce's categories: a lost deal is Omitted, a won one Closed, and
      // nothing at Qualification or Discovery is Commit yet.
      ForecastCategory: open
        ? ((pick) =>
            pick === "Commit" && STAGES.indexOf(stage) < 2 ? "Best Case" : pick)(
            r.pick(["Pipeline", "Pipeline", "Best Case", "Commit"]),
          )
        : stage === "Closed Won"
          ? "Closed"
          : "Omitted",
      Primary_Contact_Email__c: a.primary ?? "",
      Next_Step__c: open
        ? r.pick([
            "Send proposal",
            "Follow up",
            "Chase",
            "Call after QBR",
            "Waiting on them",
            "",
          ])
        : "",
      LastModifiedDate: addDays(SCENARIO_DATE, -r.int(3, 200)),
    });
  }
}

// ---------------------------------------------------------------- App tables

const planRows = PLANS.map((p) => ({
  ...p,
  weekly_allowance_gb: weeklyAllowance(p.plan_code),
}));
const accountRows = accounts.map((a) => ({
  account_id: a.id,
  // Names as a sales tool lets people type them: a little mess on the
  // accounts nothing depends on.
  name: a.random && r.bool(0.05) ? `  ${a.name.replace(" ", "  ")}` : a.name,
  domain: a.random && r.bool(0.04) ? null : a.domain,
  region: a.region,
  plan_code: a.plan,
  contract_type:
    ORDER_FORMS.some((f) => f.id === a.id) ||
    (a.random && a.segment === "enterprise")
      ? "order_form"
      : "self_serve",
  status: a.status,
  stripe_customer_id: a.stripeCustomer,
  created_at: at(a.created),
}));

const APP = {
  plan_limits: {
    rows: planRows,
    columns: [
      "plan_code",
      "plan_name",
      "monthly_included_gb",
      "weekly_allowance_gb",
      "list_usd_per_gb",
      "overage_usd_per_gb",
      "seat_limit",
      "workspace_limit",
      "pipeline_limit",
    ],
    ddl: `CREATE TABLE plan_limits (
  plan_code text PRIMARY KEY,
  plan_name text NOT NULL,
  monthly_included_gb integer NOT NULL,
  weekly_allowance_gb integer NOT NULL,
  list_usd_per_gb numeric(6,3) NOT NULL,
  overage_usd_per_gb numeric(6,3) NOT NULL,
  seat_limit integer NOT NULL,
  workspace_limit integer NOT NULL,
  pipeline_limit integer NOT NULL
);`,
  },
  accounts: {
    rows: accountRows,
    columns: [
      "account_id",
      "name",
      "domain",
      "region",
      "plan_code",
      "contract_type",
      "status",
      "stripe_customer_id",
      "created_at",
    ],
    ddl: `CREATE TABLE accounts (
  account_id text PRIMARY KEY,
  name text NOT NULL,
  domain text,
  region text NOT NULL,
  plan_code text NOT NULL REFERENCES plan_limits (plan_code),
  contract_type text NOT NULL,
  status text NOT NULL,
  stripe_customer_id text NOT NULL,
  created_at timestamptz NOT NULL
);`,
  },
  workspaces: {
    rows: workspaces,
    columns: [
      "workspace_id",
      "account_id",
      "name",
      "team",
      "status",
      "created_at",
    ],
    ddl: `CREATE TABLE workspaces (
  workspace_id text PRIMARY KEY,
  account_id text NOT NULL REFERENCES accounts (account_id),
  name text NOT NULL,
  team text NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL
);`,
  },
  seats: {
    rows: seats,
    columns: [
      "seat_id",
      "account_id",
      "workspace_id",
      "email",
      "full_name",
      "title",
      "role",
      "assigned_at",
      "removed_at",
    ],
    ddl: `CREATE TABLE seats (
  seat_id text PRIMARY KEY,
  account_id text NOT NULL REFERENCES accounts (account_id),
  workspace_id text NOT NULL REFERENCES workspaces (workspace_id),
  email text NOT NULL,
  full_name text NOT NULL,
  title text,
  role text NOT NULL,
  assigned_at timestamptz NOT NULL,
  removed_at timestamptz
);`,
  },
  usage_weekly: {
    rows: usageWeekly,
    columns: [
      "account_id",
      "week_start",
      "gb_processed",
      "weekly_allowance_gb",
      "pct_of_allowance",
      "overage_gb",
      "active_pipelines",
    ],
    ddl: `CREATE TABLE usage_weekly (
  account_id text NOT NULL REFERENCES accounts (account_id),
  week_start date NOT NULL,
  gb_processed numeric(12,1) NOT NULL,
  weekly_allowance_gb integer NOT NULL,
  pct_of_allowance numeric(6,1) NOT NULL,
  overage_gb numeric(12,1) NOT NULL,
  active_pipelines integer NOT NULL,
  PRIMARY KEY (account_id, week_start)
);`,
  },
  account_usage_rollup: {
    rows: rollups,
    columns: [
      "account_id",
      "as_of_week",
      "last_week_gb",
      "last_week_pct_of_allowance",
      "weeks_over_85pct_of_last_6",
      "avg_pct_last_6_weeks",
      "growth_12w_pct",
      "overage_gb_last_6_weeks",
      "pqa_score",
      "pqa_rank",
    ],
    ddl: `CREATE TABLE account_usage_rollup (
  account_id text PRIMARY KEY REFERENCES accounts (account_id),
  as_of_week date NOT NULL,
  last_week_gb numeric(12,1) NOT NULL,
  last_week_pct_of_allowance numeric(6,1) NOT NULL,
  weeks_over_85pct_of_last_6 integer NOT NULL,
  avg_pct_last_6_weeks numeric(6,1) NOT NULL,
  growth_12w_pct numeric(8,1) NOT NULL,
  overage_gb_last_6_weeks numeric(12,1) NOT NULL,
  pqa_score numeric(7,1) NOT NULL,
  pqa_rank integer NOT NULL
);`,
  },
  account_issue_links: {
    rows: uniqueLinks,
    columns: [
      "link_id",
      "account_id",
      "linear_identifier",
      "relation",
      "linked_at",
      "linked_by_email",
    ],
    ddl: `CREATE TABLE account_issue_links (
  link_id integer PRIMARY KEY,
  account_id text NOT NULL REFERENCES accounts (account_id),
  linear_identifier text NOT NULL,
  relation text NOT NULL,
  linked_at timestamptz NOT NULL,
  linked_by_email text
);`,
  },
};

// ---------------------------------------------------------------- Writing

rmSync(join(DATA, "tables"), { recursive: true, force: true });
rmSync(join(DATA, "documents"), { recursive: true, force: true });
rmSync(join(DATA, "day-2"), { recursive: true, force: true });
rmSync(join(DATA, "live"), { recursive: true, force: true });

let seed = `-- Kelpwire's application database, as of ${SCENARIO_DATE}. Made up.
-- Written by scripts/build.mjs. Foundry reads it as foundry_reader, who can only select.

`;
for (const [name, t] of Object.entries(APP)) {
  seed += `${t.ddl}\n\n`;
  write(join(DATA, "tables", "app", `${name}.csv`), toCsv(t.rows, t.columns));
}
for (const [name, t] of Object.entries(APP))
  seed += `${sqlInserts(name, t.rows, t.columns)}\n`;
seed += `CREATE ROLE foundry_reader LOGIN PASSWORD 'kelpwire-reader-made-up';
GRANT USAGE ON SCHEMA public TO foundry_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO foundry_reader;
`;
write(join(DATA, "db", "seed.sql"), seed);
write(
  join(DATA, "db", "compose.yaml"),
  `# Kelpwire's made-up application database, on Foundry's Docker network. It
# publishes no port. In Foundry its host is gtm-app, its database app.
name: guide-usage-based-expansion

services:
  gtm-app:
    image: postgres:17.11-alpine@sha256:266d3c257594e195b309ae9d1805e54c788f1d7b375f56bf6c367aac6c917e7b
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: kelpwire
      POSTGRES_PASSWORD: kelpwire-owner-made-up
    volumes: ["./seed.sql:/docker-entrypoint-initdb.d/seed.sql:ro"]
    tmpfs: ["/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U kelpwire -d app"]
      interval: 2s
      retries: 60
    networks: [foundry]

networks:
  foundry:
    name: \${FOUNDRY_NETWORK:-helix-foundry_default}
    external: true
`,
);

// PostHog: the connector's tables and columns. A column that holds JSON stays
// JSON, so the files with one are JSON Lines.
write(join(DATA, "tables", "posthog", "groups.jsonl"), jsonl(groups));
write(join(DATA, "tables", "posthog", "persons.jsonl"), jsonl(posthogPersons));
write(
  join(DATA, "tables", "posthog", "daily_event_counts.csv"),
  toCsv(dailyEvents, ["day", "event", "person_id", "events"]),
);

// Stripe: the connector's names (id as <object>_id, references as <table>_id,
// timestamps as ISO 8601). A subset of each object's fields.
write(join(DATA, "tables", "stripe", "customers.jsonl"), jsonl(customers));
write(
  join(DATA, "tables", "stripe", "subscriptions.jsonl"),
  jsonl(subscriptions),
);
write(join(DATA, "tables", "stripe", "invoices.jsonl"), jsonl(invoices));
write(
  join(DATA, "tables", "stripe", "invoice_line_items.jsonl"),
  jsonl(lineItems),
);

// Linear: the connector's tables and columns, snake_case.
write(join(DATA, "tables", "linear", "issues.jsonl"), jsonl(issues));

// Salesforce: report exports, one file per object.
write(join(DATA, "tables", "salesforce", "Account.csv"), toCsv(sfAccounts));
write(join(DATA, "tables", "salesforce", "Contact.csv"), toCsv(sfContacts));
write(join(DATA, "tables", "salesforce", "Contract.csv"), toCsv(sfContracts));
write(
  join(DATA, "tables", "salesforce", "Opportunity.csv"),
  toCsv(sfOpportunities),
);
write(join(DATA, "tables", "salesforce", "User.csv"), toCsv(sfUsers));

// Documents: what people wrote, copied as it is, and the order forms printed.
const CORPUS = join(HERE, "corpus");
for (const set of [
  "gong-transcripts",
  "zendesk-tickets",
  "slack",
  "salesforce-notes",
  "customer-emails",
  "playbooks",
])
  cpSync(join(CORPUS, set), join(DATA, "documents", set), { recursive: true });
cpSync(join(CORPUS, "live"), join(DATA, "live"), { recursive: true });
mkdirSync(join(DATA, "documents", "order-forms"), { recursive: true });
if (!process.argv.includes("--no-pdf"))
  for (const f of ORDER_FORMS)
    htmlToPdf(f.html, join(DATA, "documents", "order-forms", f.file));

// ---------------------------------------------------------------- Summary

const counts = {
  ...Object.fromEntries(
    Object.entries(APP).map(([n, t]) => [n, t.rows.length]),
  ),
  groups: groups.length,
  persons: posthogPersons.length,
  daily_event_counts: dailyEvents.length,
  customers: customers.length,
  subscriptions: subscriptions.length,
  invoices: invoices.length,
  invoice_line_items: lineItems.length,
  issues: issues.length,
  Account: sfAccounts.length,
  Contact: sfContacts.length,
  Contract: sfContracts.length,
  Opportunity: sfOpportunities.length,
  User: sfUsers.length,
};
console.log(counts);
console.log(
  "rows",
  Object.values(counts).reduce((a, b) => a + b, 0),
);
