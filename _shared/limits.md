# Foundry's limits, for anyone preparing data

These are Foundry's defaults, read from its code. Helix Cloud may set a stamp's differently, and a refused upload or generation says its limit.

## Documents and table files

| What                | Formats                                                  | Limit                                         |
| ------------------- | -------------------------------------------------------- | --------------------------------------------- |
| Text documents      | `.md`, `.markdown`, `.mdx`, `.txt`                       | 1 byte to 1 MiB each                          |
| PDF                 | `.pdf`                                                   | 3 MiB and 150 pages each, with a text layer   |
| Table files         | `.csv`, `.tsv`, `.json`, `.jsonl`, `.ndjson`, `.parquet` | 3 MiB each                                    |
| A workspace's files | Any uploaded                                             | 200 documents                                 |
| Document sets       | One workspace, and one generation's picks                | 20                                            |
| A document's name   | Any                                                      | 255 characters, no slash or control character |

A scanned PDF has no text to read, and its read fails with "Scanned PDF: no text to read". The same bytes anywhere in the workspace return the existing document, wherever it is.

A table file is a table of its own, which a version's mappings name. It never joins a load as a document.

## Drafting

| What                             | Limit                                                           |
| -------------------------------- | --------------------------------------------------------------- |
| A goal                           | 2,000 characters                                                |
| Tables read                      | 50: synced tables, table files and API sources together         |
| Documents the agent sees per set | The 5 newest text documents. Loads read every document of a set |
| Generations                      | 10 an hour for a workspace                                      |
| One generation                   | $10, 200 model calls and 10 minutes of each attempt, 3 attempts |

## Loading

| What                | Limit                                               |
| ------------------- | --------------------------------------------------- |
| One load            | $20 of AI                                           |
| A workspace's month | $100 of AI on loads                                 |
| At one time         | One live load or extract per ontology               |
| Kept                | The current load and the newest others, five in all |

A load's AI cost follows the text of its documents. Tables cost no AI to load.

## Asking

| What               | Limit                                    |
| ------------------ | ---------------------------------------- |
| One question       | $0.50, 20 model calls and 240 seconds    |
| A workspace        | 30 questions an hour and $30 a month     |
| At one time        | 2 running for a workspace; the rest wait |
| A conversation     | The last 5 turns are its history         |
| One answer         | 4 tables or charts                       |
| One query's output | 200 rows or 100 groups                   |

## What a query can do

A query starts at one type and follows up to 8 links, with up to 20 tests at each step and 20 tests of rule flags overall. It gives back rows, a count, counts by value, or the sum, mean, least or greatest of a number, overall or by group.

It compares a property with a value, never with another property. A rule compares properties. `contains` is case-sensitive.

## Connections

On Helix Cloud a database must accept connections from the internet, over TLS. On a local install a database may be on a private address or this computer (`host.docker.internal`), and may have no TLS (Encryption: **No TLS**). A local install has no API sources: they reach Foundry through the Helix MCP or Helix's ingest endpoint, which only Helix Cloud runs.

Foundry only reads: a database user needs nothing but `SELECT`.
