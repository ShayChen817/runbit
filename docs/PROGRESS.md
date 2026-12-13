# Status • 2026-12-13 (second session)

The runnable checkpoint is still a local MVP. There is **no public deployment, no hosted database, no remote repository and no real GitHub OAuth test**. Local Git now exists (`main`, three commits, no remote). Keep both the offline arcade and the local full-stack path working.

## Milestones in this session

| # | Milestone | Verified by |
|---|---|---|
| 1 | Data boundaries hardened: per-account login limits, per-secret device polling, three live grants per account, suspension ends sessions/grants/devices, field drops that cannot be restored | `tests/boundaries.test.mjs` (7 tests: anonymous, two accounts, image privacy across publish/remove, replay, grant cap, revoke, suspension, deletion, login limits) |
| 2 | Field-level preview: imported measurements listed with their origin, tick to delete; build details show every field with its source and "Unknown" instead of zero | `tests/browser.mjs` (drops usage before first upload, asserts "Input tokens Unknown") |
| 3 | Report schema 1.1.0 (1.0.0 still accepted): multiple models, agent version, reasoning effort, active seconds, cache writes, cost kind (billed / estimate / subscription / unknown), per-field sources | `tests/adapters.test.mjs` |
| 4 | Adapters for current Codex Desktop/CLI logs (`session_meta`, `turn_context.effort`, per-thread `token_usage_record`, `task_complete.duration_ms`, prompts from user response items with injected context filtered) and Claude Code (version, sidechains, cache writes) | Synthetic fixtures whose field names were checked against real local logs (keys only, no content copied) |
| 5 | CLI: `sessions` (current-session candidates by working directory), `select` (per-prompt), `omit` (per-field), field-level `review` | `tests/adapters.test.mjs` end-to-end in a temp folder; `sessions` found this very Claude Code session on the owner's machine |
| 6 | Supabase migration 0001 reviewed and 0002 added: server-only write functions, members/roles/suspension, durable rate limits, score views, keyset feed + full-text search, media slots, orphan cleanup, grant digests | `tests/postgres.test.mjs` (13 tests on PGlite with stub `auth`/`storage` schemas and anon/authenticated/service_role roles) |
| 7 | `db/pg-store.mjs`: dependency-free PostgreSQL data access for hosted routes | Same suite, through the service role |
| 8 | Seven real GPT-6.3 Astra public projects linked on the Astra page with creator credit, license, commit and claim source | `npm run verify:catalog` (all 7 OK on 2026-12-13) |
| 9 | 8bitcn `8-bit-pixel-art-patterns` installed via `npx skills add` (skills.sh audit: Safe / 0 alerts / Low risk), applied to new components (stepped corners, no radius, fixed pixel sizes) | `.claude/skills/`, `skills-lock.json` pinned to 39cb649 |
| 10 | Browser QA: 375/390/768/1024/1440 widths, linked pages at 375 and 1440, keyboard focus ring, touch context (tap nav and play), axe on home, a linked project and the Astra page | `npm run qa` PASS, `node tests/offline.mjs` PASS |

Test totals: `npm test` 34 passing (9 original + 7 boundary + 5 adapter + 13 Postgres). `npm run qa` PASS. Offline PASS.

## Still open

- Hosted routes: the browser still talks to `server.mjs` (SQLite). `pg-store` is not yet wired to HTTP handlers, so the hosted path is untested end to end.
- Migrations ran only on PGlite with stub Supabase schemas. They have not run on a real (even disposable) Supabase stack. Docker is installed on the owner's machine but the daemon was not running.
- Real GitHub OAuth, Supabase Auth, Storage uploads, image re-encoding with a trusted decoder, HTTPS, CDN caching, real callbacks and restore drills: not done.
- Real Codex/Claude log tests used synthetic fixtures only. Formats change; re-check field names after agent updates.
- Agent version pages, license verification for creator submissions (only the linked catalog is checked), share images served as Open Graph URLs, absolute canonical URLs and SEO for a real domain.
- Legal pages (privacy, terms, EU contact) need human review.
- The Runbit self-report remains an unsubmitted draft.

Cost so far: €0. No accounts, domains or paid services were created.
