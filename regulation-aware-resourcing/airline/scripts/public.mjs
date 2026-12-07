// Fetches this guide's real public documents into data/documents, at their true length:
// UK Regulation (EU) No 965/2012 as legislation.gov.uk publishes it (Open Government
// Licence v3.0), turned from its HTML into Markdown with nothing but its amendment notes
// and "U.K." extent marks left out, and the Air Accidents Investigation Branch's reports
// on London City and the E190 family as the PDFs GOV.UK publishes (Open Government
// Licence v3.0). It prints the SHA-256 of what it read, for data/SOURCES.md. build.mjs
// leaves what this writes alone. Node 24 and its standard library only.
//
//   node guides/regulation-aware-resourcing/airline/scripts/public.mjs

import { createHash } from "node:crypto";
import { join } from "node:path";
import { rmSync, writeFileSync } from "node:fs";
import { write } from "../../../_shared/lib.mjs";

const DATA = join(import.meta.dirname, "..", "data", "documents");

const LAW = {
  III: "https://www.legislation.gov.uk/eur/2012/965/annex/III",
  IV: "https://www.legislation.gov.uk/eur/2012/965/annex/IV",
};

const AAIB = [
  [
    "AAIB AAR 5-2009 BAe 146-200 EI-CZO London City.pdf",
    "https://assets.digital.cabinet-office.gov.uk/media/5422eb10e5274a1314000055/5-2009_EI-CZO.pdf",
  ],
  [
    "AAIB Avro 146-RJ100 G-CFAD London City.pdf",
    "https://assets.digital.cabinet-office.gov.uk/media/5422eb1940f0b6134600004f/G-CFAD.pdf",
  ],
  [
    "AAIB Avro RJ100 HB-IYU London City.pdf",
    "https://assets.digital.cabinet-office.gov.uk/media/5422f21fe5274a13170003dd/Avro_RJ100__HB-IYU_08-08.pdf",
  ],
  [
    "AAIB DHC-8-311 G-JEDE London City.pdf",
    "https://assets.digital.cabinet-office.gov.uk/media/5422ee93ed915d13710001ff/DHC-8-311_Dash_8__G-JEDE_8-05.pdf",
  ],
  [
    "AAIB ERJ 170-100 G-LCYF Edinburgh.pdf",
    "https://assets.digital.cabinet-office.gov.uk/media/542301e7e5274a1314000adf/ERJ_170-100_STD_Embraer_170__G-LCYF_01-11.pdf",
  ],
  [
    "AAIB ERJ 190-100 SR G-LCYL London City.pdf",
    "https://assets.publishing.service.gov.uk/media/5f58dafe8fa8f51065f7a53f/ERJ_190-100_SR_Embraer_190_G-LCYL_04-19.pdf",
  ],
  [
    "AAIB ERJ 190-100 SR G-LCYZ London City.pdf",
    "https://assets.publishing.service.gov.uk/media/5f467d38e90e07298dde48e1/ERJ_190-100_SR_Embraer_190_G-LCYZ_06-19.pdf",
  ],
];

const fetched = async (url) => {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  const bytes = Buffer.from(await answer.arrayBuffer());
  console.log(
    `${createHash("sha256").update(bytes).digest("hex")}  ${bytes.length}  ${url}`,
  );
  return bytes;
};

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "-",
  mdash: "-",
};
const decode = (s) =>
  s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/g, (m, n) => ENTITIES[n] ?? m);

// Text of an element: footnote marks and extent marks out, spaces tidied.
const textOf = (html) =>
  decode(
    html
      .replace(/<a [^>]*class="LegCommentaryLink"[^>]*>.*?<\/a>/g, "")
      .replace(
        /<span class="LegExtentRestriction"[^>]*>.*?<span class="bbr"><\/span><\/span>/g,
        "",
      )
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .replace(/ ([,.;:)])/g, "$1")
    .replace(/\( /g, "(")
    .trim();

function tableToMarkdown(html) {
  const rows = [...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map((m) =>
    [...m[1].matchAll(/<t[dh]\b[^>]*>(.*?)<\/t[dh]>/gs)].map((c) =>
      textOf(c[1]),
    ),
  );
  const width = Math.max(...rows.map((r) => r.length));
  const line = (r) =>
    `| ${Array.from({ length: width }, (_, i) => r[i] ?? "").join(" | ")} |`;
  return [
    line(rows[0]),
    line(Array.from({ length: width }, () => "---")),
    ...rows.slice(1).map(line),
  ].join("\n");
}

// One part of an annex as Markdown: a heading per article, a line per paragraph.
function lawToMarkdown(html) {
  let body = html
    // Amendment notes sit in their own block after each article.
    .replace(/<div class="LegAnnotations.*?<\/div>\s*<\/div>/gs, "")
    .replace(/<p class="LegAnnotationsGroupHeading".*?<\/p>/gs, "");
  const tables = [];
  body = body.replace(/<table\b.*?<\/table>/gs, (t) => {
    tables.push(tableToMarkdown(t));
    return `\n@@TABLE${tables.length - 1}@@\n`;
  });
  const lines = [];
  const re =
    /<(h[1-6]|p|div class="LegListItemNo|div class="LegLevel\dNo)\b([^>]*)>(.*?)<\/(?:h[1-6]|p|div)>|@@TABLE(\d+)@@/gs;
  let pendingNo = "";
  let m;
  while ((m = re.exec(body))) {
    if (m[4] !== undefined) {
      lines.push("", tables[Number(m[4])], "");
      continue;
    }
    const tag = m[1];
    const text = textOf(m[3]);
    if (!text) continue;
    if (/^F\d+Annex|^Textual Amendments$|^Modifications etc/.test(text))
      continue;
    if (tag.startsWith("div")) {
      pendingNo = text;
      continue;
    }
    const item = pendingNo ? `${pendingNo} ${text}` : text;
    pendingNo = "";
    if (/^(ORO|CAT)\.[A-Z.]+\.?[A-Z]?\.?\d+/.test(text) && tag !== "p")
      lines.push("", `## ${text}`, "");
    else if (tag.startsWith("h"))
      lines.push("", tag === "h5" || tag === "h4" ? `### ${item}` : item, "");
    else lines.push(item);
  }
  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const between = (html, from, to) => {
  const start = html.indexOf(from);
  if (start < 0) throw new Error(`no ${from}`);
  const open = html.lastIndexOf("<h", start);
  const end = html.indexOf(to, start);
  if (end < 0) throw new Error(`no ${to}`);
  return html.slice(open, html.lastIndexOf("<h", end));
};

const FRONT = (annex, url, what) =>
  `# UK Regulation (EU) No 965/2012, Annex ${annex}: ${what}\n\nAs published on legislation.gov.uk (${url}), retrieved 2026-11-04. Contains public sector information licensed under the Open Government Licence v3.0. Amendment notes left out.\n\n`;

const annexIII = (await fetched(LAW.III)).toString("utf8");
const annexIV = (await fetched(LAW.IV)).toString("utf8");
const documents = {
  "UK 965-2012 Annex III Subpart FTL.md":
    FRONT("III", LAW.III, "Subpart FTL, flight and duty time limitations") +
    lawToMarkdown(
      between(annexIII, "ORO.FTL.100 Scope", "ORO.FTL.250 Fatigue management") +
        annexIII.slice(
          annexIII.lastIndexOf(
            "<h",
            annexIII.indexOf("ORO.FTL.250 Fatigue management"),
          ),
          annexIII.indexOf(
            "</div>",
            annexIII.indexOf(
              "</p>",
              annexIII.indexOf("ORO.FTL.250 Fatigue management"),
            ),
          ),
        ),
    ),
  "UK 965-2012 Annex III Subpart FC.md":
    FRONT("III", LAW.III, "Subpart FC, flight crew, general points") +
    lawToMarkdown(between(annexIII, "ORO.FC.005", "ORO.CC.005")),
  "UK 965-2012 Annex IV CAT.POL.A performance class A.md":
    FRONT("IV", LAW.IV, "CAT.POL.A, performance class A") +
    lawToMarkdown(between(annexIV, "CAT.POL.A.200", "CAT.POL.A.300")),
};
rmSync(join(DATA, "regulations"), { recursive: true, force: true });
for (const [name, text] of Object.entries(documents)) {
  write(join(DATA, "regulations", name), `${text}\n`);
  console.log(`${name}: ${text.length} characters`);
}

rmSync(join(DATA, "safety-library"), { recursive: true, force: true });
for (const [name, url] of AAIB) {
  const bytes = await fetched(url);
  write(join(DATA, "safety-library", name), "");
  writeFileSync(join(DATA, "safety-library", name), bytes);
}
