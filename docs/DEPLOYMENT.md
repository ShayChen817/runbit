# Runbit deployment

The [production community](https://playrunbit.pages.dev/) runs on Cloudflare Pages and the dedicated Runbit Supabase project. The [catalog mirror](https://shaychen817.github.io/runbit/) has its own GitHub Issues discussions. Its automatic Pages workflow does not update Cloudflare.

## Releasing the community

1. Use Node 24, npm ci and Playwright Chromium. Run npm test and npm run qa:cloud. The hosted browser suite exercises sign-in with a fake provider, PostgreSQL, CRLF imports, bookmarks, drafts, uploads, publishing, replies and reloads.
2. Run npm run build, node scripts/pages.mjs --online and node scripts/cloud.mjs. If the build machine is offline, save the JSON from the RUNBIT_LINKS line of the matching Pages job to artifacts/links.json and use node scripts/cloud.mjs artifacts/links.json. This includes only the locally known links that returned HTML. The check cannot verify gameplay.
3. For an empty database apply only supabase/migrations/202612140003_community.sql, then supabase/catalog.sql. Existing deployments need just the generated catalog insert when IDs change. The insert is idempotent and preserves interactions. New release IDs also need an updated allowlist in the function via a forward migration.
4. Supabase Auth uses GitHub only. Set the exact production site URL including the trailing slash. Register GitHub's callback using the provider panel. Keep its secret in Supabase. The client includes the publishable key only. It exchanges a PKCE code in the original tab and retains a short-lived access token in session storage. Sign in again after expiry.
5. Upload artifacts/runbit-cloud.zip to the playrunbit Pages production project using Direct Upload. Keep the previous deployment available. Roll back via Pages deployment history if needed. No SQL rollback is implied by a frontend rollback.
6. Verify 2.5D, GitHub sign-in, a reversible bookmark and the signed-out catalog. Never leave fake public posts or votes. Monitor Supabase capacity, back up before schema changes and test restoration in isolation.

## Moderation and scaling

The rb_live schema is private. The public.runbit RPC validates membership, ownership and post visibility. Inspect reports as an operator with SELECT post,target,reason FROM rb_live.actions WHERE reason IS NOT NULL. Review privately. Use rb_live.members.suspended to block member writes and rb_live.posts.state set to removed to hide a community post. Recheck the public view after any change.

Media is limited to five WebP screenshots per post and 50 per member. The database stores these separately and the browser requests them when rendering covers. Before a large promotion, move image delivery to managed storage, add paginated community reads and rehearse a restore. The current feed returns all visible community posts and comments together. The catalog stays in the static build. Community posts appear on a new load or after a write. The RSS feed covers curated entries and model releases.

## Local authentication

Local password accounts require no provider. For optional GitHub login create a dedicated OAuth App with homepage http://127.0.0.1:4173 and callback http://127.0.0.1:4173/auth/callback. Copy .env.example to .env and supply GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET privately. Start with Runbit.cmd or node --env-file=.env server.mjs. The OAuth flow uses state, S256 PKCE and a public profile only. No GitHub token is stored. A new identity is keyed by GitHub numeric ID. Return to the authorization link after GitHub sign-in if you started in the CLI. This flow passed stub tests only.

## Separate server adapter

The first two SQL migrations and db/pg-store.mjs are a separate experimental service-role adapter tested locally by tests/postgres.test.mjs. The production client uses the standalone community RPC. Never put a server key in a browser build.

## Free-tier facts checked on 2026-12-13

- [Vercel Hobby](https://vercel.com/docs/plans/hobby): free, 1,000,000 function invocations, 4 active CPU-hours, 100 GB fast data transfer, 300 s max function duration, 100 deployments a day. Over a limit the team is paused (usually 30 days) rather than billed, per the [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines). Vercel's terms restrict Hobby to personal, non-commercial use: the owner must confirm Runbit qualifies before using it.
- [Supabase Free](https://supabase.com/pricing): 500 MB database, 1 GB file storage, 5 GB egress plus 5 GB cached egress, 50,000 monthly active users, 2 active projects, pause after one week of inactivity, no automatic backups.
- [Cloudflare Workers Free](https://developers.cloudflare.com/workers/platform/limits/): 100,000 requests a day, 10 ms CPU per request, 50 subrequests. Fine for static assets and light JSON routes, tight for server rendering. Keep it as the fallback if Hobby terms do not fit.
