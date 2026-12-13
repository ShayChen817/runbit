# Deployment status and zero-cost path

The [public beta](https://shaychen817.github.io/runbit/) runs on GitHub Pages with GitHub Issues for public interactions. See [PUBLIC_BETA.md](PUBLIC_BETA.md) for what is live. The following notes describe the separate private-account service. Its SQLite runtime is local only. Do not deploy it to ephemeral functions.

## Local authentication

Local password accounts require no provider. For optional GitHub login create a dedicated OAuth App with homepage http://127.0.0.1:4173 and callback http://127.0.0.1:4173/auth/callback. Copy .env.example to .env and supply GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET privately. Start with Runbit.cmd or node --env-file=.env server.mjs. The OAuth flow uses state, S256 PKCE and a public profile only. No GitHub token is stored. A new identity is keyed by GitHub numeric ID. Return to the authorization link after GitHub sign-in if you started in the CLI. This flow passed stub tests only.

## Public launch gates

1. Obtain the intended GitHub repository and authorized free hosting projects. Confirm the use is eligible for [Vercel Hobby](https://vercel.com/docs/plans/hobby), including personal and noncommercial conditions. For a different use check [Workers Free](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) runtime and quota compatibility. Keep paid upgrades disabled. No hosting platform was selected or billed.
2. Use a fresh free Supabase test project or a disposable local Supabase CLI stack with Docker. The proposed migration is supabase/migrations/202612130001_runbit.sql. Review it and run supabase start then supabase db reset only against the disposable stack. The tables target Supabase Auth UUIDs and the Storage schema. RLS initially grants read access only. Test anonymous, owner, other member and suspended member paths. Add server-owned write handlers, durable rate limits, roles, credential expiry, media re-encoding and cleanup. Prove draft URLs, media and metadata do not leak before connecting live data.
3. Implement an adapter for the existing API. Remove local bootstrap admin, demo seeding and local login from public builds. Deny writes until a trusted role is explicitly assigned. For Supabase Auth use the provider callback https://PROJECT_REF.supabase.co/auth/v1/callback in a separate GitHub OAuth app. Set the exact site URL and redirect allowlist for the new HTTPS deployment. Use secure cookies. Keep all service keys in protected server environments.
4. Use reviewed migrations and private preview builds first. Run the tests on the deployed preview including true GitHub login, revocation, untrusted links and cross-account media checks. Confirm backup restoration, legal contact and content policies. Only then enable public indexing, absolute canonical URLs, share image URLs, HTTPS redirects and production deployment from main. Do not send the owner report without separate approval.

[Supabase Free](https://supabase.com/pricing) has a 500 MB database and can pause after a week of low activity. Verify database connections, storage, egress, users and build limits at provisioning. Use pooled connections for serverless work. Don't rely on automatic free backups or generate artificial traffic. Stop accepting media at capacity. See [backup guidance](https://supabase.com/docs/guides/platform/backups), [GitHub Auth](https://supabase.com/docs/guides/auth/social-login/auth-github), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [storage policies](https://supabase.com/docs/guides/storage/security/access-control).



## Free-tier facts checked on 2026-12-13

- [Vercel Hobby](https://vercel.com/docs/plans/hobby): free, 1,000,000 function invocations, 4 active CPU-hours, 100 GB fast data transfer, 300 s max function duration, 100 deployments a day. Over a limit the team is paused (usually 30 days) rather than billed, per the [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines). Vercel's terms restrict Hobby to personal, non-commercial use: the owner must confirm Runbit qualifies before using it.
- [Supabase Free](https://supabase.com/pricing): 500 MB database, 1 GB file storage, 5 GB egress plus 5 GB cached egress, 50,000 monthly active users, 2 active projects, pause after one week of inactivity, no automatic backups.
- [Cloudflare Workers Free](https://developers.cloudflare.com/workers/platform/limits/): 100,000 requests a day, 10 ms CPU per request, 50 subrequests. Fine for static assets and light JSON routes, tight for server rendering. Keep it as the fallback if Hobby terms do not fit.

## Hosted path status

- `supabase/migrations/202612130001_runbit.sql` and `202612130002_runbit_server_writes.sql` pass `tests/postgres.test.mjs` on PGlite. Next: `npx supabase start` (Docker Desktop running) and `npx supabase db reset` on a disposable local stack, then repeat the RLS checks against PostgREST with real anon/authenticated JWTs.
- `db/pg-store.mjs` is the data access layer for hosted routes. Still missing: HTTP handlers on the chosen host, Supabase Auth session handling, Storage upload with server-side re-encoding, and a scheduled orphan cleanup calling `runbit_private.orphan_media()`.
- Minimum owner actions to go live: (1) create the GitHub repository and push `main`; (2) create a free Supabase project and a dedicated GitHub OAuth app for it (no repo scopes); (3) confirm Vercel Hobby eligibility or choose Cloudflare; (4) put secrets only in the host's encrypted environment settings. No payment method should be added anywhere.
