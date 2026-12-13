# Runbit

**New models. New creations.** [Browse Runbit](https://shaychen817.github.io/runbit/) · [Blind pick](https://shaychen817.github.io/runbit/#/compare) · [Founding 100](https://shaychen817.github.io/runbit/#/founders)

The launch catalog contains 132 linked projects outside the lab and 1,676 individual HTML studies from 17 [MiaAI-Lab](https://github.com/MiaAI-Lab) galleries. Each study has its own HTML file, prompt, screenshot and link. A study counts as one work. The entire lab has one publisher. See [build statistics](https://shaychen817.github.io/runbit/stats.json) for the deployed counts. Links and authorship evidence do not certify every demo or grant reuse rights.

### Publish a creation

Run `npx skills add ShayChen817/runbit --skill runbit-share` in your project and ask **Publish this project to Runbit.** The agent prepares a local draft and asks before sending the reviewed text to a public GitHub issue. You can also use Submit on the website. Catalog inclusion requires moderator review. Read [the public beta guide](docs/PUBLIC_BETA.md).

[![Runbit](https://shaychen817.github.io/runbit/badges/project.svg)](https://shaychen817.github.io/runbit/)

## Start

Install Node.js 24. From this folder, run `npm start` or `node server.mjs`, then open http://127.0.0.1:4173. On Windows double-click **Runbit.cmd** to start and open the site. Keep the console running. Stop with Ctrl+C. The application has zero runtime npm dependencies. Node may show an experimental SQLite notice. Use the exact loopback hostname. A managed terminal may isolate ports from other apps, in which case launch the batch file from Windows Explorer.

Use **Sign in → Create local account**. The first registered account administers this private instance. Do not expose this mode publicly. A project starts in **Submit → Share a creation → Save private draft & preview**. Select **Publish now** to release it within this local database. A second browser profile can see public creations. Files persist under `.local`. For optional GitHub OAuth use `node --env-file=.env server.mjs` after reading [deployment notes](docs/DEPLOYMENT.md).

The standalone **Runbit.html** is a read-only preview of the same catalog (cover images load from the creators' repositories). The public site uses GitHub Issues for public threads and submissions. Accounts, private drafts and voting are available in the local server. `node scripts/pages.mjs` turns it into a GitHub Pages site (`.github/workflows/pages.yml`).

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
