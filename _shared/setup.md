# Set up Foundry for a guide

Every guide starts here. You need about 10 minutes, and either an account on Helix Cloud or Docker on your computer.

## Get the guide's files

Clone this repository, or download it from GitHub, then go to the guide's folder, for example:

```sh
cd investigation-agents/security-triage
```

Every path a guide gives (`data/`, `goal.txt`, `scripts/`) is relative to its folder, and its commands run from there.

## Choose where to run it

|  | Helix Cloud | On your computer |
| --- | --- | --- |
| Sign-up | An account at [foundry.helix-db.com](https://foundry.helix-db.com) | None |
| Needs | A browser | Docker with Compose v2, a few GB of disk, and ports 3000, 8333 and 8081 free (`FOUNDRY_MCP_PORT` moves 8081) |
| AI | Helix's Claude, or your own key on Pro or Max | Your own key, or a local model |
| Your agent connects to | The Helix MCP, `https://mcp.helix-db.com/mcp` | The install's own MCP, `http://localhost:8081/mcp`, with the install's owner token |
| A guide's database | Upload its table files instead, or use your own database | Runs next to Foundry, one command |
| API sources | Available | Not available |
| People | Members, whom owners and admins can restrict to chosen sources | One owner |
| Email when a load ends | Yes | No |
| Limits | [Helix Cloud's](limits.md) | [Higher spend caps](limits.md#on-your-computer), on your own key |

Choose your computer to see Foundry connect to a real database. Each guide's README says where its recorded session ran. We haven't run a guide through a local install's MCP yet.

### Helix Cloud

Sign in at [foundry.helix-db.com](https://foundry.helix-db.com). A workspace you make in Foundry comes with a free 12-month Helix trial, so it can create databases. A workspace with no ontology opens on **Get started**, which offers **Set up with your agent** (**Copy prompt** gives your agent what it needs) and **Set up here** (the app's own steps).

To give your agent Foundry, add the Helix MCP and the Foundry skills. For Claude Code:

```sh
claude mcp add --transport http helix https://mcp.helix-db.com/mcp   # then /mcp to sign in
npx skills add HelixDB/skills
```

### On your computer

Foundry's local install is in its own repository, [helix-foundry](https://github.com/HelixDB/helix-foundry). Run this anywhere outside the guides:

```sh
git clone https://github.com/HelixDB/helix-foundry.git
cd helix-foundry
export ANTHROPIC_API_KEY=...   # or OPENAI_API_KEY, or see local/README.md for local models
docker compose up -d --wait
```

Open **http://localhost:3000**. It opens in **My workspace**, with no sign-in. Keep the `helix-foundry` folder: its own commands, such as reading the owner token below, run from there.

A small local model may stop a draft early, so use a hosted model the first time you run a guide. **Settings › AI models** says which provider Foundry found, and can change it.

To give your agent Foundry, point it at the install's MCP, `http://localhost:8081/mcp`, with the install's owner token as its bearer. [Connect your agent](https://github.com/HelixDB/helix-foundry/blob/main/local/README.md#connect-your-agent) in helix-foundry's `local/README.md` says how. **Set up with your agent** works locally too. A local install has no API sources: an agent can read and ask, but can't send its runs back in.

## Bring in documents

Each folder under a guide's `data/documents/` is one **document set**, and each folder under `data/tables/` holds table files.

1. Open **Connectors** at the foot of the sidebar.
2. Hover over the Connectors explorer's `documents/` folder and press its **New set** icon. Name the set as the guide's table names it.
3. Hover over the set and press its **Describe** icon, and paste the set's description from the guide's table. The ontology agent reads it.
4. Hover over the set and press its **Upload into** icon, and choose the folder's files. Where the guide's `guide.json` lists files under `upload_last`, upload those last, in that order: a draft shows the agent the five newest text documents of each set.
5. Wait for each PDF and table file to be read: its row shows a dot when it can't be, and its tooltip says its rows or pages.

Table files go into a set the same way, and each file becomes a table named after it.

## Connect a guide's database

Only on your computer. With Foundry running, start the guide's database from the guide's folder. It joins Foundry's Docker network, and publishes no port.

```sh
docker compose -f data/db/compose.yaml up -d --wait
```

Then in Foundry:

1. Open **Connectors**, press **Add data**, and choose the kind the guide says (PostgreSQL or MySQL).
2. Fill in the values the guide gives. Under **Connection options**, set **Encryption** to **No TLS**.
3. Press **Test connection**, choose the tables, then press **Connect and sync**.
4. Wait for the first sync to finish: the connection's dot in the explorer turns green.

Each guide's README says when its database route was last tested.

On Helix Cloud, upload the guide's `data/tables/` folders as table files instead: Helix Cloud can't reach a database on your computer. If you have a database Helix Cloud can reach on a public address, you can run the guide's `data/db/seed.sql` on it and connect it the same way.

## Make the ontology

**With your agent.** Tell it who you are, what you decide and what you added, as the guide's step 2 shows. It writes the goal, drafts the ontology and loads it, asking before anything that spends.

**In the app.** Press **Set up here** on **Get started**, or **New ontology** in the **Ontologies** panel:

1. **Your company** is optional. The guides' companies are made up, so press **Skip**.
2. **Connect your data or upload documents**: choose the guide's connection or table files, and its sets.
3. **Goal**: paste the goal the guide's step 2 shows. It is the guide's `goal.txt`, the goal an agent wrote on the recorded run.
4. **Review and create**: under **Advanced: name and database**, name the ontology and choose a new database. Then press **Create and generate**.

In the app, Foundry makes the ontology's first draft current and loads it as soon as the draft is stored, and on Helix Cloud emails you when you can ask (a local install sends no email). Your agent shows you the draft first, and asks before it makes it current and loads it. A draft may wait in a queue before it starts, and a new database takes a few minutes to start the first time.

Then open **Founder** in the sidebar to ask, or the ontology under **Ontologies** to see its schema and its Explorer. Review the draft anyway. A change you make in a version's Edit tab is previewed with **Preview edits** and saved with **Create version**; then **Make current** on the new version's page and load it.

## What it costs

Drafting, loading documents and asking spend AI: on Helix Cloud, Helix's Claude or your own key; on your computer, your own key, or nothing on a local model. On Helix Cloud a draft stops at $5 an attempt, a load at $10 and a question at $0.50, and a workspace's loads stop at $50 a month and its questions at $15. Each guide's README gives the times and costs of its own recorded run. [limits.md](limits.md) has every limit.

## Who can see it

On Helix Cloud, every member of a workspace reads everything in it by default. Owners and admins can restrict a member, a team or an agent's key to chosen connections, tables and document sets, and a restricted member reads only those. A local install has one owner, who can give an agent a [scoped credential](https://github.com/HelixDB/helix-foundry/blob/main/local/README.md#scoped-credentials-for-agents) that reads only chosen document sets.

## Clean up

Deleting an ontology deletes what its loads wrote, and leaves your documents and connections alone. To stop a guide's database, from the guide's folder:

```sh
docker compose -f data/db/compose.yaml down -v
```

That deletes only the guide's made-up database. **Never run `docker compose down -v` in `helix-foundry`** unless you mean to delete everything Foundry holds, including the key that seals your credentials.
