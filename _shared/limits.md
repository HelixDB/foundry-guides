# Foundry's limits, for anyone preparing data

These are Helix Cloud's limits as of December 2026. A local install has the same ones, apart from those under [On your computer](#on-your-computer). A refused upload, generation or question says which limit it met.

## Documents and table files

| What | Formats | Limit |
| --- | --- | --- |
| Text documents | Markdown `.md`, `.markdown`, MDX `.mdx`, text `.txt`, WebVTT `.vtt` | 1 MiB each |
| PDF | `.pdf` | 3 MiB and 150 pages each, with a text layer |
| Table files | `.csv`, `.tsv`, `.json`, `.jsonl`, `.ndjson`, `.parquet` | 3 MiB each |
| A workspace's uploads | Any | 200 documents. A connection's own documents don't count |
| Document sets | A workspace's, and one generation's picks | 20 |
| A document's name | Any | 1 to 255 characters, with no slash, backslash or control character |

A scanned PDF has no text to read, and its read fails with "Scanned PDF: no text to read". The same bytes anywhere in the workspace return the existing document.

A table file is a table of its own, which a version's mappings name. It never joins a load as a document.

## Drafting

| What | Limit |
| --- | --- |
| A goal | 2,000 characters |
| Tables read | 200: synced tables and table files together |
| Documents the agent sees per set | The 5 newest text documents. Loads read every document of a set |
| Generations | 10 an hour for a workspace |
| One generation | $5 of AI, 150 model calls and 20 minutes an attempt, up to 3 attempts |

## Loading

| What | Limit |
| --- | --- |
| One load | $10 of AI |
| A workspace's month | $50 of AI on loads and document reads, across its ontologies |
| At one time | One load or extract queued or running per ontology |
| Kept | The current load and the newest others, five in all |

A load writes the tables, then has a model read the documents, so its AI cost follows how much text its documents hold.

## Asking

| What | Limit |
| --- | --- |
| One question | $0.50 of AI, 20 model calls and 240 seconds |
| A workspace | 30 questions an hour and $15 a month |
| A restricted member | 10 questions an hour and $10 a month |
| At one time | 2 questions running for a workspace; the rest wait |
| One answer | 4 tables or charts |

**Founder** asks the data for you, and each question it asks counts toward the limits above. Its own turns have a budget apart from questions':

| What | Limit |
| --- | --- |
| One Founder turn | $0.50 of AI, 20 model calls and 240 seconds |
| A person | 30 messages an hour |
| A workspace | $30 a month, 2 turns running at once |

## What a query can do

A query starts at one type and follows up to 8 links. Each position on the way takes up to 20 tests, each comparing one property with a value, and the query takes up to 20 tests against rule flags and constraints. It gives back rows (up to 20 columns and 200 rows), a count, counts by value (up to 100 groups), or the sum, mean, least or greatest of a number, overall or by group. `contains` and `starts_with` are case-sensitive.

## Connections

On Helix Cloud, a database must be reachable on a public address: Helix Cloud refuses private addresses. On a local install a database may be on a private address or on your computer (`host.docker.internal`). Either way, **Encryption** offers **No TLS** for a database without it.

Foundry only reads: a database user needs nothing but `SELECT` on the tables it syncs.

## On your computer

A local install runs on your own key or a local model, under these caps instead, from helix-foundry's [`backend/cmd/foundry/foundry.yaml`](https://github.com/HelixDB/helix-foundry/blob/main/backend/cmd/foundry/foundry.yaml):

| What | Helix Cloud | On your computer |
| --- | --- | --- |
| One generation | $5, 150 model calls, 20 minutes an attempt | $10, 200 model calls, 40 minutes an attempt |
| One load | $10 | $20 |
| A workspace's loads | $50 a month | $100 a month |
| One question | 240 seconds | 299 seconds |
| A workspace's questions | $15 a month | $30 a month |

A local model counts no cost, so the spend caps don't stop it. A local install has no API sources and sends no email. Its agents connect through its own MCP, `http://localhost:8081/mcp` ([Connect your agent](https://github.com/HelixDB/helix-foundry/blob/main/local/README.md#connect-your-agent)).
