# Runbit

**New models. New creations.** Browse model releases, open real AI-built projects, copy public prompts and discuss experiments. The seed has **no sample projects, users, votes or comments**. It links 73 real public projects across eleven verified model releases (GPT-6.3, 6.2 and 6 Astra, Claude Fable 5.2 and 5, Claude Opus 5.5, Claude Sonnet 5.5, Gemini 4 Neon and Argon), each crediting its creator, showing where the model attribution comes from, the license GitHub reports, and the creator's own screenshot at a pinned commit. Runbit hosts or copies none of it (see `db/catalog.mjs`, `db/catalog-more.mjs`; re-check with `npm run verify:catalog`).

**Read-only preview:** https://shaychen817.github.io/runbit/ (accounts and posting need the full server below).

## Start

Install Node.js 24. From this folder, run `npm start` or `node server.mjs`, then open http://127.0.0.1:4173. On Windows double-click **Runbit.cmd** to start and open the site. Keep the console running. Stop with Ctrl+C. The application has zero runtime npm dependencies. Node may show an experimental SQLite notice. Use the exact loopback hostname. A managed terminal may isolate ports from other apps, in which case launch the batch file from Windows Explorer.

Use **Sign in → Create local account**. The first registered account administers this private instance. Do not expose this mode publicly. A project starts in **Submit → Share a creation → Save private draft & preview**. Select **Publish now** to release it within this local database. A second browser profile can see public creations. Files persist under `.local`. For optional GitHub OAuth use `node --env-file=.env server.mjs` after reading [deployment notes](docs/DEPLOYMENT.md).

The standalone **Runbit.html** is a read-only preview of the same catalog (cover images load from the creators' repositories). Accounts, sharing, the CLI, persistence and community writes use the full server. `node scripts/pages.mjs` turns it into a GitHub Pages site (`.github/workflows/pages.yml`).

## Development

- `npm run seed` initializes the SQLite schema and examples. Startup does the same.
- `npm run build` syntax-checks modules, parses the schema and builds the offline preview under artifacts.
- `npm test` exercises the real local API and CLI in disposable databases, the data-boundary suite with two accounts, the session adapters, and the candidate Supabase migrations on PGlite (PostgreSQL in WASM, no Docker).
- `npm run verify:catalog` re-checks the linked GitHub projects (network; optional `GITHUB_TOKEN`).
- `npm install --ignore-scripts` followed by `npx playwright install chromium` installs optional developer tools. Then run `npm run qa` and `node tests/offline.mjs`. Screenshots go to artifacts. The CI configuration targets Node 24.
- To switch databases use RUNBIT_DB. Keep local secrets outside the source archive.

## Session sharing

Run `node skills/runbit-share/run.mjs install` from the checkout. The installer skips existing project skills. For a different project, invoke the same script by absolute path from that project's root. Restart or reload the agent and say **Share this session to Runbit.** See [the report contract and review flow](docs/REPORTS.md). A working local server must be reachable for the draft workflow.

## Project map

[Progress](docs/PROGRESS.md) · [Architecture](docs/ARCHITECTURE.md) · [Decisions](docs/DECISIONS.md) · [Launch playbook](docs/LAUNCH_PLAYBOOK.md) · [Security](SECURITY.md)

Project source is AGPL-3.0-only. The standalone skill including its schema is Apache-2.0. See the respective LICENSE files. These licenses do not cover community submissions. The full brief in the working directory is owner planning material and excluded from the intended public repository.
