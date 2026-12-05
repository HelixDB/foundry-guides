// What the guides' scripts share: a seeded generator, dates, CSV and SQL, and
// HTML to PDF. Generic helpers only: no guide's data or logic lives here, so a
// guide's verify.mjs can use it and still share nothing with its build.mjs.
// Node's standard library only.

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, platform, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";

// ---------------------------------------------------------------- Random

/**
 * A generator seeded with `seed` (mulberry32), the same on every machine.
 *
 * @example
 * const r = random(20261103);
 * r.int(1, 6); r.pick(["a", "b"]); r.weighted({ a: 3, b: 1 }); r.bool(0.1);
 */
export function random(seed) {
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  return {
    next,
    int,
    between: (lo, hi) => lo + next() * (hi - lo),
    bool: (p = 0.5) => next() < p,
    pick: (xs) => xs[Math.floor(next() * xs.length)],
    weighted(weights) {
      const entries = Object.entries(weights);
      let r = next() * entries.reduce((n, [, w]) => n + w, 0);
      for (const [key, w] of entries) if ((r -= w) < 0) return key;
      return entries.at(-1)[0];
    },
    shuffle(xs) {
      const out = [...xs];
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

// ---------------------------------------------------------------- Dates

/** The date part of an ISO date or datetime, as a Date at 00:00 UTC. */
export const day = (s) => new Date(`${s.slice(0, 10)}T00:00:00Z`);
/** A Date as YYYY-MM-DD. */
export const iso = (d) => d.toISOString().slice(0, 10);
/** `s` plus `n` days, as YYYY-MM-DD. */
export const addDays = (s, n) =>
  iso(new Date(day(s).getTime() + n * 86_400_000));
/** Whole days from `a` to `b`. */
export const daysBetween = (a, b) =>
  Math.round((day(b).getTime() - day(a).getTime()) / 86_400_000);

// ---------------------------------------------------------------- CSV

const field = (v) => {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** `rows` (objects) as CSV, with `columns` (default: the first row's keys). */
export function toCsv(rows, columns = Object.keys(rows[0] ?? {})) {
  return (
    [
      columns.map(field).join(","),
      ...rows.map((r) => columns.map((c) => field(r[c])).join(",")),
    ].join("\n") + "\n"
  );
}

/**
 * RFC 4180 text as objects, every value a string, an empty field "".
 *
 * @example
 * parseCsv('a,b\n1,"x,y"\n'); // [{ a: "1", b: "x,y" }]
 */
export function parseCsv(text) {
  const rows = [];
  let row = [],
    cell = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  const [header, ...body] = rows;
  return body.map((r) =>
    Object.fromEntries(header.map((name, i) => [name, r[i] ?? ""])),
  );
}

/** Reads a CSV file as parseCsv does. */
export const readCsv = (path) => parseCsv(readFileSync(path, "utf8"));

// ---------------------------------------------------------------- SQL

const sqlValue = (v) =>
  v === null || v === undefined || v === ""
    ? "NULL"
    : typeof v === "number"
      ? String(v)
      : typeof v === "boolean"
        ? v
          ? "TRUE"
          : "FALSE"
        : `'${String(v).replace(/'/g, "''")}'`;

/**
 * INSERT statements for `rows` in batches, for PostgreSQL or MySQL. Quote a
 * table or column named with a reserved word yourself.
 *
 * @example
 * sqlInserts("pilots", [{ id: "P1", name: "O'Neil" }]);
 * // "INSERT INTO pilots (id, name) VALUES\n  ('P1', 'O''Neil');\n"
 */
export function sqlInserts(table, rows, columns = Object.keys(rows[0] ?? {})) {
  const out = [];
  for (let i = 0; i < rows.length; i += 500)
    out.push(
      `INSERT INTO ${table} (${columns.join(", ")}) VALUES\n` +
        rows
          .slice(i, i + 500)
          .map((r) => `  (${columns.map((c) => sqlValue(r[c])).join(", ")})`)
          .join(",\n") +
        ";\n",
    );
  return out.join("");
}

// ---------------------------------------------------------------- Files

/** Writes `text`, making its folders. */
export function write(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

// ---------------------------------------------------------------- PDF

/**
 * A headless Chrome to print with: CHROME_BIN, else Playwright's, else the
 * system's.
 */
function chrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const cache =
    platform() === "darwin"
      ? join(homedir(), "Library/Caches/ms-playwright")
      : join(homedir(), ".cache/ms-playwright");
  if (existsSync(cache))
    for (const browser of readdirSync(cache).sort().reverse()) {
      if (!browser.startsWith("chromium_headless_shell")) continue;
      for (const sub of readdirSync(join(cache, browser))) {
        const bin = join(cache, browser, sub, "chrome-headless-shell");
        if (existsSync(bin)) return bin;
      }
    }
  for (const bin of [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ])
    if (existsSync(bin)) return bin;
  throw new Error(
    "no Chrome found: set CHROME_BIN, or run pnpm exec playwright install chromium",
  );
}

const PRINT_CSS = `
  @page { size: A4; margin: 22mm 20mm; }
  * { font-variant-ligatures: none; }
  body { font: 10.5pt/1.45 Georgia, "Times New Roman", serif; color: #111; }
  h1 { font: 700 18pt/1.2 Helvetica, Arial, sans-serif; margin: 0 0 6mm; }
  h2 { font: 700 12.5pt/1.25 Helvetica, Arial, sans-serif; margin: 7mm 0 2mm; }
  h3 { font: 700 10.5pt/1.25 Helvetica, Arial, sans-serif; margin: 5mm 0 1.5mm; }
  table { border-collapse: collapse; width: 100%; margin: 3mm 0; font-size: 9.5pt; }
  th, td { border: 0.5pt solid #777; padding: 1.2mm 1.8mm; text-align: left; vertical-align: top; }
  th { background: #eee; }
  .meta { color: #444; font-size: 9pt; }
`;

/**
 * Prints `html` (a document's body, or a whole page) to a PDF with a text
 * layer at `path`. Chrome's print is what real documents look like enough, and
 * pdf.js and Foundry read its text.
 */
export function htmlToPdf(html, path) {
  const dir = mkdtempSync(join(tmpdir(), "guide-pdf-"));
  try {
    const page = join(dir, "page.html");
    writeFileSync(
      page,
      /<html/i.test(html)
        ? html
        : `<!doctype html><html><head><meta charset="utf-8"><style>${PRINT_CSS}</style></head><body>${html}</body></html>`,
    );
    mkdirSync(dirname(path), { recursive: true });
    execFileSync(
      chrome(),
      [
        "--headless",
        "--no-sandbox",
        "--disable-gpu",
        "--no-pdf-header-footer",
        `--print-to-pdf=${path}`,
        `file://${page}`,
      ],
      { stdio: "ignore" },
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------- Proofs

/** Fails a verify.mjs with `message` unless `condition` holds. */
export function check(condition, message) {
  if (!condition) {
    console.error(`FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`ok: ${message}`);
}

// ---------------------------------------------------------------- What the Analyst can read

/** What the Analyst sees of a section it reads: engine `VALUE_BYTES`. */
export const READABLE_BYTES = 400;
const MAX_SECTION_BYTES = 4000;

const bytes = (text) => Buffer.byteLength(text, "utf8");

/**
 * Cuts text into sections as the engine does: blocks at blank lines and, in
 * Markdown, before headings; a heading starts a section; blocks are packed up
 * to 4,000 bytes. `media` is "markdown" or "text" (a PDF reads as "text").
 */
export function sectionsOf(text, media = "markdown") {
  const blocks = [];
  let current = "";
  let startsHeading = false;
  let previousBlank = false;
  for (const line of text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const blank = line.trim() === "";
    const heading = media === "markdown" && line.trimStart().startsWith("#");
    if ((heading || (previousBlank && !blank)) && current) {
      blocks.push({ text: current, startsHeading });
      current = "";
      startsHeading = heading;
    } else if (!current) {
      startsHeading = heading;
    }
    previousBlank = blank;
    current += line;
  }
  if (current) blocks.push({ text: current, startsHeading });
  const sections = [];
  for (const block of blocks) {
    const last = sections[sections.length - 1];
    if (
      last !== undefined &&
      !block.startsHeading &&
      bytes(last + block.text) <= MAX_SECTION_BYTES
    )
      sections[sections.length - 1] = last + block.text;
    else sections.push(block.text);
  }
  return sections.map((s) => s.trim()).filter(Boolean);
}

/**
 * Whether the Analyst can read a line by following a mention into its section,
 * on the stricter bound of engines before 05a9320, which showed a section's
 * first READABLE_BYTES. Since then `read_section` reads a section whole, so a
 * line this says yes to is readable on any engine; one it says no to arrives on
 * older ones only by being extracted.
 */
export function reach(text, line, media = "markdown") {
  const sections = sectionsOf(text, media);
  const index = sections.findIndex((s) => s.includes(line));
  if (index < 0) return { found: false, readable: false };
  const before = sections[index].slice(0, sections[index].indexOf(line));
  const end = bytes(before) + bytes(line);
  return {
    found: true,
    section: index,
    ends_at_byte: end,
    readable: end <= READABLE_BYTES,
  };
}
