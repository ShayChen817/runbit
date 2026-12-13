# Status • 2026-12-13

The runnable checkpoint is a local MVP. No public deployment, hosted auth validation, remote repository or successful Git commit exists. Keep both the offline arcade and the local full-stack path working.

| Area | Verified locally | Remaining |
|---|---|---|
| Arcade | Five sourced releases, seven original canvas experiences, gallery and compact layouts, search, filters, sorting, release pages, model links and prompt copy | Additional model/agent pages, prompt lineage, project comparison and license verification |
| Community | Local registration, hashed passwords, sessions, profiles, voting, bookmarks, nested comments, replies, mention notifications, owner-only drafts, explicit publication, WebP images, reports and moderation | Production moderation roles, public legal review, durable anti-abuse limits, notification read state and larger data pagination |
| Sharing | Local install copies for both agent directories, JSON and Markdown, explicit preview, device authorization, private draft API, deduplication, revocation, CLI integration and downloadable PNG build cards | Real agent invocation and current-version log fixtures, automatic session selection, per-field provenance, separate prompts, provider pricing, active timing and shareable hosted cards |
| Identity & data | SQLite migrations, GitHub PKCE and state with a simulated provider, private media checks | GitHub credentials and real callback, Supabase PostgreSQL/Storage adapter, applying the candidate SQL migration and RLS verification |
| Delivery | Node syntax/build, Prettier, 9 tests, Chromium flows, standalone file smoke, anonymous desktop homepage axe scan | Deployed HTTPS, live CI, cross-engine/device testing, production SEO and restore drill |

Browser screenshots cover 375, 390, 768, 1024 and 1440 px homepages, light mode, compact feed, project, game, model, discussion, prompts, report import, draft, user and admin pages. Width was asserted on the homepages. Chromium is the tested engine. The device flow used an actual CLI subprocess and in-memory server, an automated browser-side authorization request and synthetic data.

An owner-only partial Runbit report was generated using collect without a session log. No cost, token count or time was inferred. The report remains unsubmitted. The preview has no write functions and uses only the development fixtures.

