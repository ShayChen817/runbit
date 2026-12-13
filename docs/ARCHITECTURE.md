# Local architecture

A Node HTTP server owns sessions, mutations and SQLite. The front end is native ES modules. No network package, CDN, tracker, text generation or paid provider is necessary to play. The Node runtime is explicitly loopback only. No user JavaScript executes on this origin.

- server.mjs exposes JSON under /api/v1. Every write is transactional. The browser sends the same origin and JSON media type. Browser cookies are HttpOnly and SameSite Strict. The temporary GitHub flow cookie is Lax to handle the provider redirect.
- db/001.sql defines the working schema. db/seed.mjs installs official release references and visibly synthetic examples. Media uses a separate owner-checked endpoint. Browsers re-encode JPEG, PNG or WebP as lossy WebP. The server checks structure and limits, removes ancillary chunks and caps storage at five images of 1 MiB per post. Public hosting still needs a trusted image decoder and content review.
- public/app.js handles URL routing, display and controller actions. ui.js draws icons, bitmap letters, avatars and a restricted Markdown subset. art.js rasterizes original scenes. play.js only runs a selected bundled experience and cancels animation/audio on close. A submitted external demo opens in a separate tab with no referrer or opener. There is no server URL fetch or embed.
- The scoped API accepts a reviewed payload, checks the digest-bound review in the local CLI, and grants a browser-approved draft capability. The server never trusts a claimed metric as verified billing. See REPORTS.md.
- Public items and the current user's own drafts arrive in a single feed. Filtering and pages of twelve happen on the client. Hot = (net votes + 0.5 × comments + 1) / (age in hours + 2)^1.5. Top sorts by net votes. New sorts by creation time. No synthetic scores.
- SQLite transactions and in-process rate limits fit a private prototype. Split the feed by cursor and move ranking, FTS and persistent quotas to PostgreSQL before load testing. The proposed Supabase tables are a migration target, not a second live backend.

## Backup

With the server stopped, copy the complete private .local directory including any WAL files to an encrypted location. Restore to a new directory and set RUNBIT_DB to the restored file. Check a public and a draft image from separate accounts. Never include a backup in a release package. For production export Postgres with a restricted read role using pg_dump -Fc and restore with pg_restore --no-owner to a disposable database first. Export bucket objects separately with checksums. Compare object keys and counts to the media table, rotate credentials and test permissions again. Moving to a standard PostgreSQL host needs replacements for auth.uid(), auth.users and the managed bucket API.

