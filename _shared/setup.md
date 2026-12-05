# Set up Foundry for a guide

Every guide starts here. You need about 10 minutes, and either Docker on your computer or an account on Helix Cloud.

## Choose where to run it

|                    | On your computer                                                   | Helix Cloud                                                        |
| ------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Sign-up            | None                                                               | An account at [foundry.helix-db.com](https://foundry.helix-db.com) |
| Needs              | Docker with Compose v2, ports 3000 and 8333 free, a few GB of disk | A browser                                                          |
| AI                 | Your own key, or a local model                                     | Helix's Claude, or your own key on Pro or Max                      |
| A guide's database | Runs next to Foundry, one command                                  | Use the guide's table files instead, or your own database          |
| API sources        | Not available                                                      | Available                                                          |
| Agents through MCP | Not available                                                      | Available                                                          |

Every guide works on both. Choose your computer to see Foundry connect to a real database. Choose Helix Cloud to give an agent the ontology through the Helix MCP.

### On your computer

```sh
git clone https://github.com/helixdb/helix-foundry.git
cd helix-foundry
export ANTHROPIC_API_KEY=...   # or OPENAI_API_KEY, or see local/README.md for local models
docker compose up -d --wait
```

Open **http://localhost:3000**. It opens in **My workspace**, with no sign-in. Run every later command in this guide from the repository's root.

A small local model may stop a draft early, so use a hosted model the first time you run a guide. **Settings › AI models** says which provider Foundry found, and can change it.

### Helix Cloud

Sign in at [foundry.helix-db.com](https://foundry.helix-db.com), and create a workspace. You can also get set up by your own coding agent: **Set up with your agent** copies a prompt for it. Your first new database comes with a free Helix plan.

## Bring in documents

Each folder under a guide's `data/documents/` is one **document set**.

1. Open **Data** in the sidebar.
2. Press **New set** in the Data explorer's documents section. Name it as the guide says.
3. Hover over the set, press **Describe**, and paste the guide's description. The ontology agent reads it.
4. Hover over the set, press **Upload**, and choose the folder's files. Upload them in the order the guide gives: the agent looks at the five newest documents of each set.
5. Wait for each PDF and table file to be read: its row in the tree shows a dot when it can't be, and its tooltip says its rows or pages.

Table files work the same way: each file becomes a table named after it.

## Connect a guide's database

Only on your computer. With Foundry running, start the guide's database. It joins Foundry's Docker network, and publishes no port.

```sh
docker compose -f data/db/compose.yaml up -d --wait   # from the guide's folder
```

Then in Foundry:

1. Open **Data**, press **Add data**, and choose the kind the guide says (PostgreSQL or MySQL).
2. Fill in the values the guide gives. Under **Connection options**, set **Encryption** to **No TLS**.
3. Press **Test connection**, choose the tables, then press **Connect and sync**.
4. Wait for the first sync to finish: the connection's dot in the tree turns green.

On Helix Cloud, upload the guide's `data/tables/` folders as table files instead. Helix Cloud can't reach a database on your computer. If you have a database on the internet, you can run the guide's `seed.sql` on it and connect it the same way.

## Make the ontology

Every guide then follows the same path:

1. **New ontology**: a name, and a new database. It takes a few minutes to start the first time.
2. **Connect your data or upload documents**: choose the guide's connections and sets.
3. **Goal**: paste the guide's `goal.txt`.
4. **Create and generate**: the agent drafts for 10 to 20 minutes once it starts, and you can leave the page. On a stamp, drafts may queue behind others.
5. **Review the draft**, then **Make current**.
6. **Load data**: writes the tables and reads the documents. About 4 to 7 minutes in these guides, longer on a database still starting.
7. Open **Analyst** or **Explorer**.

A workspace's first ontology skips steps 5 and 6: Foundry makes its draft current and loads it as soon as it's stored, and emails you when the load ends. Review the draft anyway. A change you make saves a new version, which you make current and load the same way.

## What it costs

Drafting and reading documents spend AI: on your key if you brought one, or against your workspace's monthly allowance on Helix Cloud. A draft's cap is $10, a load's $20 and a question's $0.50. Across these guides' final runs on Helix's dev stamp, a draft cost $2.48 to $4.60, a load $0.22 to $0.64, and a hero question $0.15 to $0.29. [limits.md](limits.md) has every limit.

## Clean up

Deleting an ontology deletes what its loads wrote, and leaves your documents and connections alone. To stop a guide's database:

```sh
docker compose -f data/db/compose.yaml down -v   # from the guide's folder
```

That deletes only the guide's made-up database. **Never run `docker compose down -v` for Foundry itself** unless you mean to delete everything it holds, including the key that seals your credentials.
